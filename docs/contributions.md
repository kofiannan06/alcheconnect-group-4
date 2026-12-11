# Contribution statements

The walkthrough still has to be recorded by the group. Each member explains a feature they built. Monique and Yash still need to replace the notes below with their own 150–250 word statements.

## Emmanuel Adeyemi

I am Emmanuel Adeyemi. My work on ALCHEConnect covered the Explore, My activities, and Register interest pages, and the search and validation those pages use.

I built the Explore layout in [pull request 17](https://github.com/kofiannan06/alcheconnect-group-4/pull/17) (`12ce70b`), including the footer and a tablet fix so the header no longer overlaps the content. I built the My activities page in [pull request 18](https://github.com/kofiannan06/alcheconnect-group-4/pull/18) (`4869e0c`) and the Register interest layout in [pull request 21](https://github.com/kofiannan06/alcheconnect-group-4/pull/21) (`9f8e618`). Those pages share the header, footer, and form patterns used on the rest of the site.

I then rendered Explore from the shared catalogue. [Pull request 23](https://github.com/kofiannan06/alcheconnect-group-4/pull/23) (`9693baf`) adds keyword search, category filtering, and sorting. [Pull request 31](https://github.com/kofiannan06/alcheconnect-group-4/pull/31) (`8e36812`, `ddbaf2a`) makes that search case-insensitive, escapes characters such as `.*` before the expression is built, highlights matches with `mark` elements instead of injecting HTML, and collapses repeated spaces. A category link from Home opens Explore with that filter already set. [Pull request 33](https://github.com/kofiannan06/alcheconnect-group-4/pull/33) (`e8da74f`) connects the Home counts, featured activity, and category cards to the same catalogue. [Pull request 34](https://github.com/kofiannan06/alcheconnect-group-4/pull/34) (`99ceb62`) checks the register form with regular expressions for a full name, an `@alustudent.com` email, and an 8-digit student id. The confirmation stays on the page. Personal details are not sent or stored.

I also merged feature pull requests into `develop` so the pages could be reviewed together. In the walkthrough I can explain the search, the highlighting, and the register validation.

## Yash Bhav Jharee

I am Yash Bhav Jharee. My work on ALCHEConnect covered the about us and contact us content which were both put in one page. I had created a simple design initially which due to a technical error was removed. The I worked on the new about.html and about.css as well as the about.js. [Pull request 22](https://github.com/kofiannan06/alcheconnect-group-4/pull/22) is the initial design. [Pull request 35](https://github.com/kofiannan06/alcheconnect-group-4/pull/35) is the second request for the html and css after the technical issue. [Pull request 37](https://github.com/kofiannan06/alcheconnect-group-4/pull/37) and [Pull request 38](https://github.com/kofiannan06/alcheconnect-group-4/pull/38) are the finishing upto which I can do. The regex is not the same as Adeyemi's as I did that by myself.

## Kofi Annan

My contribution to ALCHEConnect focused on the Activity Details interface, shared activity data, saved activities, and calendar downloads, covering issues #3, #7, #10, #11, and #15.

I built the responsive Activity Details page using HTML and CSS, following the team's Figma styling. I included activity information, preparation notes, related activity suggestions, and the footer. This work was submitted through [PR #19](https://github.com/kofiannan06/alcheconnect-group-4/pull/19).

I created a shared JavaScript catalogue containing seven fictional activities, with consistent fields, stable IDs, and a lookup helper. This provided a common data source for teammates building other pages and features. See [PR #20](https://github.com/kofiannan06/alcheconnect-group-4/pull/20).

I connected the Details page to the activity ID in the URL, including a clear not-found state for missing or invalid IDs. I implemented saving and removing activities across Explore, Details, and My Activities, with updated counts, an empty state, and localStorage persistence of activity IDs only.

I also added ICS calendar downloads from Details and My Activities, including schedule validation and error feedback. These features were submitted together in [PR #24](https://github.com/kofiannan06/alcheconnect-group-4/pull/24).

I checked desktop and mobile layouts, keyboard navigation, persistence, and error handling. Throughout development, I used feature branches and pull requests to integrate my contributions into `develop` while coordinating with the team.

## Evidence for the other statements

| Person | Git authors | Work visible in history |
| --- | --- | --- |
| Emmanuel Adeyemi | Adekojo Emmanuel Adeyemi | Register validation, Home data and category links, Explore search, highlighting, and text normalisation. Also merged feature pull requests into `develop`. |
| Kofi Annan | kofiannan06, Ebenezer Kofi Annan | Shared activity catalogue, activity details, shortlist persistence, calendar downloads, and repository maintenance commits. |
| Monique Saingwea | Monique-Esther Saingwea, Monique237 | Home page layout, responsive mobile navigation, interest-based recommendations, and merges of the page pull requests. |
| Yash Jharee | yjharee-maker | About page markup and the first contact-form script on the About behaviour branch. |

Later fixes on About spacing, the contact confirmation, the shared favicon, page descriptions, and the Group 2 naming are on `main` after those feature branches. Use `git log` and the pull requests for the exact links in each statement.
