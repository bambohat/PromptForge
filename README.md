Prompt Forge v25.37.1 — stability release.

This release deliberately preserves the v25.36 single-file runtime because Android content:// viewers may not load sibling JavaScript files reliably. The complete application logic remains embedded in index.html, so buttons and navigation work when the HTML is opened locally as well as when deployed to GitHub Pages. The standalone script0.js and script1.js files are included as source/reference copies and are not required by index.html.

The service worker cache is versioned independently so GitHub Pages can replace an older cached application shell. No compiler-generation architecture was changed in this stability release.


## v25.38.2 artifact cleanup
Compiler enhancement and safety profiles remain private model guidance and are no longer appended to user-facing final artifacts. Accidental echoes of known compiler labels are narrowly removed during final cleanup.
