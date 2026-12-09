/* global require */
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  isPagerDutyIncidentId,
  extractPagerDutyIncidentIds,
  PAGERDUTY_HIGHLIGHT_PATTERN,
} = require("../inject.js");

const LEGACY_ID = "PT4KHLK";
const CURRENT_ID = "Q02JTSNZWHSEKV";

test("accepts a legacy 7-character incident id", () => {
  assert.equal(LEGACY_ID.length, 7);
  assert.equal(isPagerDutyIncidentId(LEGACY_ID), true);
});

test("accepts a current 14-character incident id", () => {
  assert.equal(CURRENT_ID.length, 14);
  assert.equal(isPagerDutyIncidentId(CURRENT_ID), true);
});

test("rejects a token that is too long or not an incident id", () => {
  const tooLong = "A".repeat(21);
  assert.equal(tooLong.length, 21);
  assert.equal(isPagerDutyIncidentId(tooLong), false);
  assert.equal(isPagerDutyIncidentId("PT4KHL"), false);
  assert.equal(isPagerDutyIncidentId("PT4KHLK/snooze"), false);
  assert.equal(isPagerDutyIncidentId("not-an-id"), false);
  assert.equal(isPagerDutyIncidentId("pt4khlk"), false);
});

test("extracts full ids from a TRIGGERED message", () => {
  const message =
    CURRENT_ID +
    " **[web TRIGGERED]** and " +
    LEGACY_ID +
    " **[db TRIGGERED]**";
  assert.deepEqual(extractPagerDutyIncidentIds(message), [
    CURRENT_ID,
    LEGACY_ID,
  ]);
});

test("does not truncate a longer id to seven characters", () => {
  const message = CURRENT_ID + " **[web TRIGGERED]**";
  const ids = extractPagerDutyIncidentIds(message);
  assert.deepEqual(ids, [CURRENT_ID]);
  assert.notEqual(ids[0], CURRENT_ID.slice(-7));
});

test("does not extract a too-long token from a TRIGGERED message", () => {
  const tooLong = "A".repeat(21);
  const message = tooLong + " **[web TRIGGERED]**";
  assert.deepEqual(extractPagerDutyIncidentIds(message), []);
});

test("highlight pattern matches the whole incident id", () => {
  const source = PAGERDUTY_HIGHLIGHT_PATTERN.replace(/\*\*/g, "\\*\\*");
  const matches = (CURRENT_ID + " **TRIGGERED**").match(
    new RegExp(source, "gi"),
  );
  assert.ok(matches);
  assert.equal(matches[0].split(/\s+/)[0], CURRENT_ID);
});
