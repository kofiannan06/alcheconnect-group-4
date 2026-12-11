/**
 * Issue #15: a single advertised activity as an RFC 5545 calendar file.
 * The catalogue has no named time zone: DTSTART/DTEND keep its local clock
 * times. Weekly activities export only their next listed occurrence.
 */
import { getActivityById } from "./data.js";
import { parseActivityDate, parseClockTime } from "./utils.js";

const encoder = new TextEncoder();

function escapeText(value) {
  return value.replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function foldLine(value) {
  let line = "";
  let octets = 0;
  // Count UTF-8 bytes without cutting through a Unicode code point.
  for (const character of value) {
    const size = encoder.encode(character).length;
    if (octets + size > 75) {
      line += "\r\n ";
      octets = 1;
    }
    line += character;
    octets += size;
  }
  return line;
}

export function createCalendarEvent(activity, now = new Date()) {
  if (!activity || typeof activity.id !== "string" ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(activity.id)) {
    throw new Error("This activity is no longer available. Choose another activity from Explore.");
  }
  if (typeof activity.title !== "string" || !activity.title.trim() ||
      typeof activity.location !== "string" || !activity.location.trim()) {
    throw new Error("The calendar details are incomplete. Please check with the organiser.");
  }
  if (!parseActivityDate(activity.date)) {
    throw new Error("This activity's date is invalid. Please check with the organiser.");
  }
  const start = parseClockTime(activity.startTime);
  const end = parseClockTime(activity.endTime);
  if (!start || !end || end.totalMinutes <= start.totalMinutes) {
    throw new Error("This activity's time is invalid. Please check with the organiser.");
  }
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) {
    throw new Error("The calendar file could not be created. Please try again.");
  }

  const date = activity.date.replace(/-/g, "");
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const description = [
    typeof activity.description === "string" ? activity.description : "",
    typeof activity.organiser === "string" ? "Organised by " + activity.organiser : "",
    "Times use the advertised campus-local schedule. Check your calendar's time zone when importing."
  ].filter(Boolean).join("\n\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ALCHEConnect Group 4//Campus Activities//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:" + activity.id + "-" + date + "@alcheconnect-group-4.example",
    "DTSTAMP:" + stamp,
    "DTSTART:" + date + "T" + activity.startTime.replace(":", "") + "00",
    "DTEND:" + date + "T" + activity.endTime.replace(":", "") + "00",
    "SUMMARY:" + escapeText(activity.title),
    "DESCRIPTION:" + escapeText(description),
    "LOCATION:" + escapeText(activity.location),
    "END:VEVENT",
    "END:VCALENDAR"
  ].map(foldLine).join("\r\n") + "\r\n";
}

export function downloadActivityCalendar(id) {
  const activity = getActivityById(id);
  const contents = createCalendarEvent(activity);
  let url;
  let link;
  try {
    const file = new Blob([contents], { type: "text/calendar;charset=utf-8" });
    url = URL.createObjectURL(file);
    link = document.createElement("a");
    link.href = url;
    link.download = activity.id + ".ics";
    link.hidden = true;
    document.body.append(link);
    link.click();
  } catch {
    throw new Error("Your browser could not start the calendar download. Please try again.");
  } finally {
    link?.remove();
    if (url) window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return activity.title;
}
