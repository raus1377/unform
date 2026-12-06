# Unform — Feedback, minus the form

A focused, contextual feedback prototype: point at a non-sensitive DOM element, provide text, voice or an annotated capture, and review open feedback on the actual page.

## Run

Static demo: `python -m http.server 8000` and visit `http://localhost:8000/`. For a shared local database, install `pip install -r requirements.txt`, run `uvicorn server:app --host 127.0.0.1 --port 8000`, and visit `http://localhost:8000/?storage=server`. Review via `?storage=server&unform=review` or the Review pins button. Static mode uses IndexedDB, not cross-device sharing. Existing v2 localStorage entries migrate once per origin after a successful transaction. Browser quotas and private-browsing restrictions still apply. Use HTTPS or localhost for microphone access. The screenshot feature loads html2canvas 1.4.1 from jsDelivr; network access is needed unless you vendor the library and change the script URLs.

## Try the workflow

1. Click Point at a problem and select any ordinary DOM element (no required tags). The widget derives a unique CSS selector. Text, Quick Picks, optional screenshot drawing and a voice recording up to 30 seconds are supported. Review and explicitly consent before submitting.
2. Click Review pins. Open submissions are grouped by page and selector; toggle the count-based heatmap. Click a pin to inspect text, screenshot and voice. The dashboard includes total/open/fixed metrics, top three elements by open feedback, CSV export (metadata and text, not media), and fixed feedback. Mark fixed or reopen.
3. Enter a GitHub owner/repo and create a prefilled issue draft. Download the screenshot and attach it manually in GitHub. This does not automatically post issues or upload attachments.
4. In normal mode, click Export report three times quickly to see a rage-click prompt. Click Save changes to see a peak-moment prompt. Neither submits automatically.

## Embed

Host widget.js and include `<script src="widget.js" data-unform-detect="true"></script>` after the document body. For shared storage, configure `data-unform-api` to a same-origin backend base URL. Optional `data-unform-repo="owner/repo"`. Call `Unform.celebrate('Task completed', element)` after an actual success. Append `?unform=review` to review the page. Use `data-unform-private` on sensitive regions. The widget excludes input controls, editable elements, iframes and private regions from targeting and capture. Inspect all screenshots before sending: other sensitive content may still be visible. Selectors prefer unique data-uf-target, data-testid, id or data-unform-label attributes before positional paths; selectors may still become stale if identifiers change; shadow DOM, cross-origin iframes and canvas internals are not supported.

## Scope, limitations and disclosure

This is an AI-assisted reconstruction and revision of the original October 30, 2026 HTML prototype. The original ZIP was listed in the library but could not be retrieved as raw bytes; its original backend and SDK were not available for inspection. The revised SDK, backend and documentation were generated with substantial AI assistance on December 6, 2026. Do not represent these changes as work performed during an event unless the actual timing and rules allow it. No Meta Muse Spark integration or AI classification is claimed; Quick Picks are fixed suggestions. No real user testing or deployment has been performed. Screenshot rendering depends on html2canvas and can omit cross-origin images or unsupported styles. The local API has no authentication and is intentionally for local testing only; before public deployment add access control, per-project isolation, consent, retention/deletion controls, request size limits and abuse protection. Static hosting exposes no shared database, but do not collect sensitive data in a public demo. GitHub issue creation requires the user to submit the draft and attach media manually.

## Verification

JavaScript syntax checks and local FastAPI create/list/update and static file access tests passed. Automated Chromium navigation to localhost was blocked by the execution environment; end-to-end browser interactions, actual microphone recording, screenshot rendering, and GitHub submission were not verified. Test these in your browser before presenting.

## Version 3 — December 6, 2026

AI-assisted changes: dashboard metrics, grouped top-three open-feedback elements, spreadsheet-safe CSV export, IndexedDB migration, cross-tab review refresh and stable selector preference. JavaScript formatted with the TypeScript printer because npm registry access was unavailable; Prettier can be run separately using `npx prettier --write widget.js demo.js`. JavaScript syntax checked; new IndexedDB and browser interactions require manual verification. No deployment or real user testing has occurred.

## GitHub Pages (static, browser-local demo)

Create a repository, push the source files (not the database or Git bundle), then open Settings → Pages → Build and deployment → Deploy from a branch → main → / (root). Open the published URL without `storage=server`. Feedback remains on the same browser/origin; for judges trying the full workflow, collect and review in the same browser. The server is local-only and must not be exposed publicly without authentication and security controls. Do not publish screenshots or recordings containing private information.

## Git history

The separate Git bundle contains a baseline import and the real revision commit(s), with actual commit timestamps and an explicitly AI-assisted workspace author. To restore it: `git clone unform-v3.bundle unform-history`. No event eligibility or human authorship is implied. Continue with your own Git identity and commit actual changes; do not backdate commits.

## User testing

See TESTING.md. Record actual observations, changes and retest results; do not fabricate participant feedback.
