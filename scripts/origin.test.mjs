import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sameOrigin } from '../src/lib/origin.ts';
test('local and configured public origin validation', () => {
  const previous = process.env.SITE_URL;
  try {
    delete process.env.SITE_URL;
    const request = (url, origin) => new Request(url, {headers: origin ? {origin} : {}});
    assert.equal(sameOrigin(request('http://localhost:3000/api/orders','http://localhost:3000')),true);
    assert.equal(sameOrigin(request('http://localhost:3000/api/orders','https://evil.example')),false);
    assert.equal(sameOrigin(request('http://localhost:3000/api/orders')),false);
    process.env.SITE_URL='https://shop.example';
    assert.equal(sameOrigin(request('http://internal:3000/api/orders','https://shop.example')),true);
    assert.equal(sameOrigin(request('http://internal:3000/api/orders','http://internal:3000')),false);
    process.env.SITE_URL='invalid';
    assert.equal(sameOrigin(request('http://internal:3000/api/orders','https://shop.example')),false);
  } finally { if(previous===undefined) delete process.env.SITE_URL; else process.env.SITE_URL=previous; }
});
