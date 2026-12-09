import { expect } from 'chai';
import { readFileSync } from 'node:fs';
import path from 'node:path';

describe('security.txt', () => {
  it('has a contact and expires more than 30 days from now, so it gets renewed before it lapses', () => {
    const text = readFileSync(path.resolve(import.meta.dirname, '../../app/public/.well-known/security.txt'), 'utf8');
    expect(text).to.match(/^Contact: https:\/\//m);
    const expires = new Date(text.match(/^Expires: (.+)$/m)[1]);
    expect(expires - Date.now(), `security.txt expires ${expires.toISOString()}; move it a year out`).to.be.above(30 * 86_400_000);
  });
});
