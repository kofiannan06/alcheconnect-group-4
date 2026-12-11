# Test checklist

Checked on 11 December 2026. The search and validation rows were run from the functions in `js/explore.js` and `js/register.js`. The browser rows were confirmed by the team on the same date.

| Case | Input | Expected | Result |
| --- | --- | --- | --- |
| Mixed-case search | `pOtTeRy` against “Pottery, Pause & Play” | Match | Pass |
| Unrelated search | `quantum` | No match | Pass |
| Escaped metacharacters | `clay.*` | Pattern is `clay\.\*`, the call does not throw, and it does not behave as a wildcard | Pass |
| Collapsed spaces | `  hello \t\n  world  ,  there  ` | `hello world, there` | Pass |
| Description spaces | `Take a break   from your screen.` | `Take a break from your screen.` | Pass |
| Highlight pattern | `Play clay` | Case-insensitive pattern containing both words | Pass |
| Safe highlight | Highlighter source | Builds a `mark` with `textContent`. Does not use `innerHTML`. | Pass |
| Valid student email | `e.adekojo@alustudent.com` | Accepted | Pass |
| Wrong domain | `ada@example.com` | Rejected with the `@alustudent.com` message | Pass |
| Malformed email | `not-an-email` | Rejected as an invalid email | Pass |
| Consecutive dots | `a..b@alustudent.com` | Rejected by `validateInstitutionalEmail` before the domain check | Pass. The domain pattern alone would allow this shape. The validator adds the extra check. |
| Valid student id | `20261234` | Accepted | Pass |
| Short student id | `2026` | Rejected as not 8 digits | Pass |
| Student id with letters | `2026abcd` | Rejected as digits only | Pass |
| Valid name | `Ada Mensah` | Accepted | Pass |
| Single name | `Ada` | Rejected. First and last name are required. | Pass |

## Confirmed in the browser

| Case | Expected | Result |
| --- | --- | --- |
| Search highlight | Matching words are visibly marked on Explore | Pass |
| Shortlist | Empty state, save, reload, and remove all update the list | Pass |
| Local confirmation | Register and About stay on the same URL and do not send the form | Pass |
| Layout and keyboard | Desktop and a narrow width, visible focus, and Escape closes the menu | Pass |
