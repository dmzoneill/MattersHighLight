const test = require("node:test");
const assert = require("node:assert/strict");
const { safeExternalUrl } = require("../inject.js");

test("returns the normalized href for an http URL", () => {
  assert.equal(
    safeExternalUrl("http://example.com/path"),
    "http://example.com/path",
  );
});

test("returns the normalized href for an https URL", () => {
  assert.equal(
    safeExternalUrl("https://example.com/a?x=1&y=2#z"),
    "https://example.com/a?x=1&y=2#z",
  );
});

test("normalizes a scheme-only http URL and still returns it", () => {
  assert.equal(safeExternalUrl("HTTP://example.com"), "http://example.com/");
});

test("rejects a javascript URL", () => {
  assert.equal(safeExternalUrl("javascript:alert(1)"), null);
  assert.equal(safeExternalUrl("JAVASCRIPT:alert(1)"), null);
});

test("rejects a data URL", () => {
  assert.equal(safeExternalUrl("data:text/html,hi"), null);
});

test("rejects URLs that embed a username or password", () => {
  assert.equal(safeExternalUrl("https://user:pass@example.com/a"), null);
  assert.equal(safeExternalUrl("https://user@example.com/a"), null);
  assert.equal(safeExternalUrl("https://:pass@example.com/a"), null);
});

test("rejects garbage that is not a URL", () => {
  assert.equal(safeExternalUrl("not a url"), null);
  assert.equal(safeExternalUrl(""), null);
  assert.equal(safeExternalUrl("http://"), null);
  assert.equal(safeExternalUrl(null), null);
  assert.equal(safeExternalUrl(undefined), null);
});
