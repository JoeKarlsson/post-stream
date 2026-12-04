'use strict';

const { execFileSync } = require('child_process');
const path = require('path');
const { expect } = require('chai');

// The limits only apply in production, and server.js reads NODE_ENV once when it loads,
// so this runs the production app in its own process.
const remainingAfterPageView = `
  const request = require('supertest');
  const app = require(${JSON.stringify(path.join(__dirname, '../../server/server.js'))});
  (async () => {
    const first = await request(app).get('/about');
    const page = await request(app).get('/user/janedoe343');
    console.log(JSON.stringify({ before: first.headers['ratelimit-remaining'], after: page.headers['ratelimit-remaining'] }));
  })();
`;

describe('Rate limits in production', () => {
  it('counts a /user/<name> page view once, not once per matching route', () => {
    const out = execFileSync(process.execPath, ['-e', remainingAfterPageView], {
      env: { ...process.env, NODE_ENV: 'production', DATABASE_URL: 'postgres://unused@localhost:1/none', JWT_SECRET: 'test' },
      encoding: 'utf8'
    });
    // the limiter counts before the page is read, so this holds without a built dist/ (CI tests before building)
    const { before, after } = JSON.parse(out.trim().split('\n').pop());
    expect(Number(before) - Number(after)).to.equal(1);
  });
});
