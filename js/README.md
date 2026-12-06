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
