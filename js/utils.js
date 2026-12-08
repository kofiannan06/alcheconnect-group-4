/** Display helpers for catalogue dates and times, which use campus local time. */
export function parseActivityDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (year < 1 || month < 1 || month > 12 || day < 1) return null;
  const check = new Date(0);
  check.setUTCFullYear(year, month - 1, day);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 ||
      check.getUTCDate() !== day) return null;
  return { year, month, day };
}

export function parseClockTime(value) {
  if (typeof value !== "string" || !/^\d{2}:\d{2}$/.test(value)) return null;
  const [hour, minute] = value.split(":").map(Number);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute, totalMinutes: hour * 60 + minute };
}

export function formatDate(isoDate, long = false) {
  const parsed = parseActivityDate(isoDate);
  if (!parsed) return long ? "Date to be confirmed" : "Date TBC";
  const date = new Date(0);
  date.setFullYear(parsed.year, parsed.month - 1, parsed.day);
  date.setHours(12, 0, 0, 0);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: long ? "long" : "short",
    ...(long ? { year: "numeric" } : {})
  }).format(date);
}

export function formatTimeRange(startTime, endTime) {
  const startValue = parseClockTime(startTime);
  const endValue = parseClockTime(endTime);
  if (!startValue || !endValue || endValue.totalMinutes <= startValue.totalMinutes) {
    return "Time to be confirmed";
  }
  const clock = ({ hour, minute }) => {
    return {
      time: String(hour % 12 || 12) + (minute ? ":" + String(minute).padStart(2, "0") : ""),
      period: hour >= 12 ? "PM" : "AM"
    };
  };
  const start = clock(startValue);
  const end = clock(endValue);
  return start.time + (start.period === end.period ? "" : " " + start.period) +
    "–" + end.time + " " + end.period;
}

export function formatDuration(startTime, endTime) {
  const start = parseClockTime(startTime);
  const end = parseClockTime(endTime);
  if (!start || !end) return "";
  const duration = end.totalMinutes - start.totalMinutes;
  if (duration <= 0) return "";
  const hours = Math.floor(duration / 60);
  const remainder = duration % 60;
  return [
    hours ? hours + (hours === 1 ? " hour" : " hours") : "",
    remainder ? remainder + " min" : ""
  ].filter(Boolean).join(" ");
}

export function formatPrice(price) {
  return price === 0 ? "Free" : "$" + price;
}

export function activityUrl(id) {
  return "activity.html?id=" + encodeURIComponent(id);
}

export function registrationUrl(id) {
  return "register.html?id=" + encodeURIComponent(id);
}
