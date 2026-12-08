import { test, expect } from "@playwright/test";

// The static demo build (npm run build:demo), served with no API at all
test("the static demo signs you in and works with no server", async ({ page }) => {
  const apiCalls: string[] = [];
  page.on("request", (req) => {
    if (/\/(post|auth)\//.test(new URL(req.url()).pathname)) apiCalls.push(req.url());
  });

  await page.goto("/");
  await expect(page.getByText("archived demo: there's no server")).toBeVisible();
  await expect(page.getByRole("button", { name: "logout" })).toBeVisible();
  await expect(page.locator("article").first()).toBeVisible();

  // Posting works, and nothing goes over the network
  await page.getByLabel("create a new post").fill("posting from the demo test");
  await page.getByRole("button", { name: "post", exact: true }).click();
  await expect(page.locator("article").first()).toContainText("posting from the demo test");
  expect(apiCalls).toEqual([]);

  // Deep links load the app (Pages serves 404.html for them)
  await page.goto("/people");
  await expect(page.getByRole("link", { name: "tamsinreads" })).toBeVisible();

  await page.getByRole("button", { name: "reset demo" }).click();
  await expect(page.locator("article", { hasText: "posting from the demo test" })).toHaveCount(0);
});

// Joe posts from his phone: on touch screens every control's hit area is at
// least 44x44 px, measured by tapping points out from its center, so a
// neighbour's hit area that covers it counts against it.
test("controls have 44px tap targets on a touch screen", async ({ page }) => {
  const hitBox = (selector: string) =>
    page.locator(selector).evaluateAll((els) =>
      els.map((el) => {
        el.scrollIntoView({ block: "center" });
        const r = el.getBoundingClientRect();
        const [cx, cy] = [r.left + r.width / 2, r.top + r.height / 2];
        const hits = (x: number, y: number) => {
          const target = document.elementFromPoint(x, y);
          return !!target && el.contains(target);
        };
        const reach = (dx: number, dy: number) => {
          let n = 0;
          while (n < 100 && hits(cx + dx * (n + 1), cy + dy * (n + 1))) n++;
          return n;
        };
        return {
          label: el.textContent?.trim(),
          width: reach(-1, 0) + reach(1, 0) + 1,
          height: reach(0, -1) + reach(0, 1) + 1,
        };
      })
    );
  const expectAll44 = async (selector: string) => {
    const boxes = await hitBox(selector);
    expect(boxes.length, selector).toBeGreaterThan(0);
    for (const box of boxes) {
      expect.soft(box.width, `${box.label} width`).toBeGreaterThanOrEqual(44);
      expect.soft(box.height, `${box.label} height`).toBeGreaterThanOrEqual(44);
    }
  };

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("article").first()).toBeVisible();
  await expectAll44("header a, header button"); // logo, nav, logout
  await expectAll44("main form button"); // compose: post
  await expectAll44("article a:not(p a), article button"); // log line and post actions

  await page.locator("article a[href^='/p/']").first().click();
  await page.getByRole("button", { name: "reply", exact: true }).first().click();
  await expectAll44("main fieldset label"); // reply choices
  await expectAll44("main form button"); // send reply, cancel

  await page.goto("/people");
  await expect(page.getByRole("link", { name: "tamsinreads" })).toBeVisible();
  await expectAll44("main li a");
});

test("the demo's plain-text profiles are real files",async ({ request }) => {
  const res = await request.get("/user/tamsinreads.txt");
  expect(res.status()).toBe(200);
  expect(await res.text()).toContain("# tamsinreads on PostStream");
});
