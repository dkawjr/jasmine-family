# Jasmine’s Family Archive

[Open the archive](https://dkawjr.github.io/jasmine-family/) · [Share a memory](https://jasmine-family-notes.dkawjr.chatgpt.site/)

The site directory is the entire Pages artifact. The iPhone app reads the same public people.json snapshot. Open ios/JasmineFamily.xcodeproj with Xcode and choose the JasmineFamily scheme for the iOS 16+ simulator. The CI build is unsigned. The Home Screen version needs no developer account.

## Release process

Keep the inbox, original files, working tree, sensitive details, research log and family approval records outside this public repository. Review evidence and obtain permission for the exact text and redacted images before adding anything. Never commit a private entry even temporarily. Review image contents and remove metadata before release.

Use opaque new IDs. Entries require approved set to true, an evidence label, and a citation or source IDs. Use Family recollection, Verified record or Conflicting evidence. A directory entry has name, role, bio, branch (maternal, paternal or both), numerical generation (older first), kin (reciprocal ID list) and parents (subset of kin). Optional fields include aliases, photo, alt and sources. Archive collections contain title and text, optional people and sources, and optional HTTPS url. Events include numeric year and display date. Store approved images under media using image or photo with alt text.

Run `node scripts/check.mjs` before staging. Increment the archive.js query version in index.html and sw.js and the service worker cache suffix with each release. Review the staged paths and diff. Main pushes publish the site directory only. Verify Pages and simulator jobs. Check the live archive at phone width, install guide, branch filters, profile links, search, corrections and offline refresh. The separate form accepts new items without exposing the private inbox.
