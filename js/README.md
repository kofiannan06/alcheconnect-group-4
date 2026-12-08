# JavaScript

Page behaviour is added through the relevant JavaScript issues. `data.js` is the shared fictional activity catalogue; it does not render pages or save form values.

## Using the shared data

Import it from a page-specific module in this folder. The HTML page must load that page script with `type="module"`.

```js
import { activities, categories, getActivityById } from "./data.js";

const browseActivities = activities.filter((activity) => !activity.featured);
const featuredActivity = activities.find((activity) => activity.featured);
const selectedActivity = getActivityById("pottery");
```

The catalogue contains six browse activities and the featured Campus After Hours event. Keep the featured event out of the regular grid to preserve the six-card Explore design. Its ID is `campus-after-hours`, so the banner can link to `activity.html?id=campus-after-hours` when issue #10 is connected.

## Fields for filters and cards

| Field | Meaning |
| --- | --- |
| `commitment` | `"one-off"` or `"weekly"`, matching the Explore filter values. |
| `beginnerFriendly` | Boolean for the Open to beginners filter. When true, Details can display Open to all experience levels. |
| `badge` | Non-deadline card label, or `null`. |
| `recommended` | Editorial recommendation flag for sorting. Personalised matching belongs to the recommendations issue. |
| `featured` | Boolean identifying the event displayed in the Explore banner. |
| `registrationDeadline` | Date string or `null` when unspecified. Derive closing-date labels from this field. |
| `expectations`, `preparation` | Lists of plain-text notes. An empty preparation list means its subsection can be hidden. |

Sort a copy of an activity array so the shared catalogue keeps its original order. Derive deadline badges from `registrationDeadline`; otherwise display `badge` when present. Card text and sorting use separate fields so changing a label does not change its recommendation status.

Dates use `YYYY-MM-DD`; times use `HH:mm` in campus local time. For weekly activities, `date` is the next advertised occurrence, not a recurrence rule. The dates and expanded descriptions are fictional content for team review.

## Stable IDs and images

Keep `pottery` as its existing ID so links remain compatible. The other published IDs also stay unchanged. `getActivityById` returns `undefined` for missing or unknown IDs; the Details page must handle that state.

Images use `assets/images/explore/` paths relative to the root HTML pages. These assets come from the Explore work in PR #17 and must be available when page integration is tested.

## Details and shortlist (#10 and #11)

- `activity.js` reads the URL's `id` and fills the details page from the catalogue. A missing or unknown ID shows a not-found message on that page.
- `cards.js` fills the existing suggestion and saved-card templates using `textContent`.
- `utils.js` formats campus-local dates, schedules, prices, and ID-based page links.
- `shortlist.js` exports `getSavedActivityIds`, `setActivitySaved(id, saved)`, and `subscribeToShortlist`. The localStorage key is `alcheconnect.savedActivityIds.v1` and its value is a JSON array of valid IDs only.
- `saved.js` renders the actual shortlist, updates its count, and shows the empty state after the last removal.
- `explore-shortlist.js` connects the existing listing links and bookmark buttons. It also observes replaced grid children so the search controller in PR #23 can redraw cards without losing shortlist behaviour.

New visitors start with an empty shortlist. Refresh, page navigation, and other open tabs retain/synchronise saved IDs. Malformed data is handled without crashing; unknown IDs and duplicates are ignored. Failed storage writes show a message and leave the saved state unchanged.

Serve the project using Live Server; ES modules need an HTTP URL. Try `activity.html?id=pottery`, `activity.html?id=good-neighbour-project`, and `activity.html?id=unknown`. The bare `activity.html` URL also shows not-found rather than silently choosing an activity.

Run storage regression checks with `node --test tests/shortlist.test.mjs` (Node 20+). For a browser check, save from Explore, open the matching Details page, reload, visit My Activities, remove each item, and confirm the count and final empty state. Also test a missing/unknown ID, a narrow viewport, keyboard removal, and blocked or malformed storage.

## Calendar download (#15)

`calendar.js` exports `createCalendarEvent(activity, now)` for file generation and `downloadActivityCalendar(id)` for a browser download. Both Details and saved-card controls use the same catalogue lookup and serializer.

Each .ics file contains one event with the activity title, description, venue, advertised start/end time, a UTC creation timestamp, and a stable UID for that activity/date. Text is escaped, lines use CRLF, and long lines are folded at UTF-8 character boundaries. The format follows [RFC 5545](https://www.rfc-editor.org/rfc/rfc5545).

The catalogue specifies campus-local times without a named time zone. Event start/end values are therefore floating local times, with no guessed UTC conversion; users must select the campus time zone in their calendar. A weekly activity exports only its next advertised date, without a recurrence rule.

Missing activities, impossible dates, invalid times, and incomplete event details give a clear message and do not start a download. Invalid schedule values display a fallback rather than crashing the page.

Run `npm test` for storage and calendar regression checks; no dependencies need installing. In a browser, download from Details and My Activities and confirm the filename, title, date, time, and venue after import. Also check an invalid/missing ID and malformed schedule data.
