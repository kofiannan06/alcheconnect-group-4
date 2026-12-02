# JavaScript

This folder starts empty on purpose.

We build HTML and CSS first. Scripts come later, and only where an issue actually needs them.

Not every page needs JavaScript. If a page stays static, leave it without a script tag.

When a JS issue is claimed, follow that issue. Depending on how the work is split, we might end up with:

- one script for that page only, or
- a single `main.js` shared across pages if that fits the task better

Do not create script files early just in case. Add a file when the issue you claimed asks for it, then link it from the HTML that needs it in the same PR.

This folder exists so everyone knows where scripts will live, without forcing a setup before we know how the JS issues will be picked up.
