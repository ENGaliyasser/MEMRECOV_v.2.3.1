# MEMRECOV v2.3.1

A fictional memory-recovery experience about loss and the things that remain.
Open `index.html` in a browser; no server or internet connection is required.

- Use **skip boot and scan** to go straight to the recovered files.
- Open files in any order. The restricted file opens a separate reveal page after
  the story password is entered. This static-site password is a story mechanic, not
  real security; the page and its content can be inspected in the source files.
- The counter and check marks track the six original files as soon as they are opened.
  An optional hidden memory does not change the six-file counter.
- After opening the six original files, choose **continue to ending** when ready.
  Choose the ending using the buttons or the Y/N keys. After the final message,
  use **restart** or press R to replay.
- The command prompt offers an optional discovery. Its hint is on the file screen.
- Reduced-motion preferences reduce visual animations and smooth scrolling. The
  story's timed reveals remain in place.
- The site checks `site-version.json` on each hosted page load. If the deployed
  HTML is stale, it quietly attempts one cache-busted reload and removes the
  temporary URL parameters after the current version loads. This cannot update a
  tab that was already open before a deployment, and GitHub Pages does not let
  this repo set HTTP cache headers.
- When deploying changed files, bump the version in `site-version.json`, the
  `build` value on each `js/update-check.js` tag, the asset URLs in both HTML pages,
  and `ASSET_CACHE_VERSION` in `js/viewer.js`.