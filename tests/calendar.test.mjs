import test from "node:test";
import assert from "node:assert/strict";
import { activities } from "../js/data.js";
import { createCalendarEvent, downloadActivityCalendar } from "../js/calendar.js";
import { formatDate, formatDuration, formatTimeRange, parseActivityDate } from "../js/utils.js";

const pottery = activities.find((activity) => activity.id === "pottery");
const now = new Date("2026-12-08T09:15:00.000Z");
const unfold = (value) => value.replace(/\r\n[ \t]/g, "");
const property = (value, name) => unfold(value).split("\r\n")
  .find((line) => line.startsWith(name + ":"))?.slice(name.length + 1);

test("calendar exports have one event with the advertised local schedule and UTC timestamp", () => {
  const result = createCalendarEvent(pottery, now);
  assert.ok(result.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n"));
  assert.ok(result.endsWith("END:VEVENT\r\nEND:VCALENDAR\r\n"));
  assert.equal(property(result, "DTSTART"), "20270310T160000");
  assert.equal(property(result, "DTEND"), "20270310T180000");
  assert.equal(property(result, "DTSTAMP"), "20261208T091500Z");
  assert.equal(property(result, "SUMMARY"), "Pottery\\, Pause & Play");
  assert.equal(property(result, "LOCATION"), "Arts Studio 2");
  assert.equal(property(result, "UID"), "pottery-20270310@alcheconnect-group-4.example");
  assert.equal((result.match(/BEGIN:VEVENT/g) || []).length, 1);
  assert.equal(result.includes("RRULE"), false);
  assert.equal(result.replace(/\r\n/g, "").includes("\n"), false);
});

test("all seven catalogue activities export a single correct occurrence", () => {
  const uids = new Set();
  for (const activity of activities) {
    const result = createCalendarEvent(activity, now);
    const date = activity.date.replace(/-/g, "");
    assert.equal(property(result, "DTSTART"), date + "T" + activity.startTime.replace(":", "") + "00");
    assert.equal(property(result, "DTEND"), date + "T" + activity.endTime.replace(":", "") + "00");
    assert.equal(result.includes("RRULE"), false);
    uids.add(property(result, "UID"));
  }
  assert.equal(uids.size, activities.length);
});

test("the event UID is stable per activity and date, independent of download time", () => {
  assert.equal(property(createCalendarEvent(pottery, now), "UID"),
    property(createCalendarEvent(pottery, new Date("2026-12-09T12:00:00Z")), "UID"));
  assert.notEqual(property(createCalendarEvent(pottery, now), "UID"),
    property(createCalendarEvent({ ...pottery, date: "2027-03-17" }, now), "UID"));
});

test("text escapes commas, semicolons, backslashes and newlines without adding properties", () => {
  const result = createCalendarEvent({
    ...pottery,
    title: "Clay, craft; friends\\fun",
    description: "First line\r\nBEGIN:VEVENT\nSecond line",
    location: "Hall; room, A\\B"
  }, now);
  assert.equal(property(result, "SUMMARY"), "Clay\\, craft\\; friends\\\\fun");
  assert.equal(property(result, "LOCATION"), "Hall\\; room\\, A\\\\B");
  assert.match(property(result, "DESCRIPTION"), /First line\\nBEGIN:VEVENT\\nSecond line/);
  assert.equal((result.match(/\r\nBEGIN:VEVENT\r\n/g) || []).length, 1);
});

test("long Unicode text folds within 75 UTF-8 bytes and unfolds without corruption", () => {
  const title = "Campus 🎨 café 学生 ".repeat(20);
  const result = createCalendarEvent({ ...pottery, title }, now);
  for (const line of result.split("\r\n")) assert.ok(Buffer.byteLength(line, "utf8") <= 75);
  assert.equal(property(result, "SUMMARY"), title);
  assert.equal(result.includes("\uFFFD"), false);
});

test("missing activities and unsafe IDs give a clear error before any browser work", () => {
  for (const value of [undefined, null, {}, { ...pottery, id: "bad\r\nUID:injected" }]) {
    assert.throws(() => createCalendarEvent(value, now), /no longer available/);
  }
  assert.throws(() => downloadActivityCalendar("unknown"), /no longer available/);
});

test("missing, malformed and impossible dates cannot produce a calendar file", () => {
  for (const date of [undefined, "", "tomorrow", "2027-2-03", "2027-02-29", "2027-02-30",
    "2027-13-01", "2027-00-01", "2027-01-00", "0000-01-01"]) {
    assert.throws(() => createCalendarEvent({ ...pottery, date }, now), /date is invalid/);
  }
  assert.equal(property(createCalendarEvent({ ...pottery, date: "2028-02-29" }, now), "DTSTART"),
    "20280229T160000");
});

test("invalid, missing, equal or reversed times cannot produce a calendar file", () => {
  for (const startTime of [undefined, "", "4 PM", "9:00", "24:00", "12:60", "18:00", "19:00"]) {
    assert.throws(() => createCalendarEvent({ ...pottery, startTime }, now), /time is invalid/);
  }
  assert.throws(() => createCalendarEvent({ ...pottery, endTime: null }, now), /time is invalid/);
});

test("missing titles or venues and an invalid creation timestamp are rejected", () => {
  assert.throws(() => createCalendarEvent({ ...pottery, title: " " }, now), /incomplete/);
  assert.throws(() => createCalendarEvent({ ...pottery, location: null }, now), /incomplete/);
  assert.throws(() => createCalendarEvent(pottery, new Date(NaN)), /could not be created/);
});

test("bad schedules display a fallback so their calendar error can still be reached", () => {
  assert.equal(parseActivityDate("2027-02-30"), null);
  assert.equal(formatDate("2027-02-30"), "Date TBC");
  assert.equal(formatDate(undefined, true), "Date to be confirmed");
  assert.equal(formatTimeRange("bad", "18:00"), "Time to be confirmed");
  assert.equal(formatTimeRange("18:00", "16:00"), "Time to be confirmed");
  assert.equal(formatDuration("bad", "18:00"), "");
});

test("normal campus dates and morning/afternoon schedules retain their displayed values", () => {
  assert.equal(formatDate("2027-03-10", true), "10 March 2027");
  assert.equal(formatTimeRange("16:00", "18:00"), "4–6 PM");
  assert.equal(formatTimeRange("09:00", "12:00"), "9 AM–12 PM");
  assert.equal(formatTimeRange("00:00", "01:30"), "12–1:30 AM");
  assert.equal(formatDuration("09:00", "12:00"), "3 hours");
});
