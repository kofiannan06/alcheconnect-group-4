/** Display helpers for catalogue dates and times, which use campus local time. */
export function formatDate(isoDate, long = false) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: long ? "long" : "short",
    ...(long ? { year: "numeric" } : {})
  }).format(new Date(year, month - 1, day));
}

export function formatTimeRange(startTime, endTime) {
  const clock = (time) => {
    const [hour, minute] = time.split(":").map(Number);
    return {
      time: String(hour % 12 || 12) + (minute ? ":" + String(minute).padStart(2, "0") : ""),
      period: hour >= 12 ? "PM" : "AM"
    };
  };
  const start = clock(startTime);
  const end = clock(endTime);
  return start.time + (start.period === end.period ? "" : " " + start.period) +
    "–" + end.time + " " + end.period;
}

export function formatDuration(startTime, endTime) {
  const minutes = (time) => {
    const [hour, minute] = time.split(":").map(Number);
    return hour * 60 + minute;
  };
  const duration = minutes(endTime) - minutes(startTime);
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
