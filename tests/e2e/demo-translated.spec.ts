import { test, expect, type Page } from "@playwright/test";

// Chrome's page translation swaps every bare text node for <font><font>…</font></font>.
// React then updates a text node that's no longer on the page, or crashes removing one
// ("removeChild: not a child of this node"), so changing text sits in its own element.
async function translatePage(page: Page) {
  await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      if (node.nodeValue!.trim() && !node.parentElement!.closest("script, style, font")) nodes.push(node);
    }
    for (const node of nodes) {
      const outer = document.createElement("font");
      const inner = document.createElement("font");
      inner.textContent = node.nodeValue!.toUpperCase();
      outer.append(inner);
      node.replaceWith(outer);
    }
  });
}

test("editing and replying work on a translated page", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const body = "posting from the translated-page test";
  await page.getByLabel("create a new post").fill(body);
  await page.getByRole("button", { name: "post", exact: true }).click();
  const post = page.locator("article", { hasText: body }).first();
  await expect(post).toBeVisible();

  await translatePage(page);

  await post.getByRole("button", { name: /edit/i }).click();
  await post.getByLabel(/edit your post/i).fill(`${body} again`);
  await post.getByRole("button", { name: /save/i }).click();
  await expect(post.locator("[class*=logLine]").first()).toContainText("(edited)");
  // Saving swaps the edit form back for a freshly rendered post, so translate it again
  await translatePage(page);

  for (const count of ["1 comment", "2 comments"]) {
    await post.getByRole("button", { name: /^reply$/i }).click();
    await post.getByRole("radio").first().check();
    const detail = post.getByRole("textbox");
    if (await detail.count()) await detail.fill("translated");
    await post.getByRole("button", { name: /send reply/i }).click();
    // The count shows the new number, not the stale translated "NO COMMENTS"
    await expect(post.getByRole("button", { name: count, exact: true })).toBeVisible();
  }
  expect(errors).toEqual([]);
});
