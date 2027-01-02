# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Security

- `redirectTo` on the login page only accepts paths of the app itself; `//other-site.com` is ignored.

### Fixed

- An expired access token is renewed once and the request is repeated, instead of failing until the page is reloaded.
- Two refreshes that start together share one request, so React StrictMode no longer signs the user out on reload.
- The notes page shows an error when the list fails to load, instead of saying there are no notes.
- The button that edits a note says "Edit note" instead of "Save".
- Failing to delete the account now shows an error.
- A 500, 503 or 429 from the API while renewing the session no longer signs the user out; only 401 and 403 end it.
- Tabs renew with the refresh token saved in localStorage, so a tab with an old token no longer signs the other tabs out.
- When the API cannot be reached at start, the app shows an error with a "Try again" button instead of a blank page.
- The table no longer goes blank when the last row of the last page is deleted; it shows the previous page instead.
- Sortable table headers announce their sort order to screen readers through `aria-sort`.
