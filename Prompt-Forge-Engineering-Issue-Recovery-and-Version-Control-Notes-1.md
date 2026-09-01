# Prompt Forge — Engineering Issue & Recovery Log

## Purpose

This document records the important failures encountered during the Prompt Forge development cycle, the underlying causes that were identified, and the fixes that were applied. It is intended as an engineering recovery record for future maintenance.

The main rule for future changes is:

> **Do not patch symptoms in the UI before checking whether JavaScript initialization, function exports, state ownership, or event binding has failed.**

Prompt Forge is a single-file/mobile-first PWA with a local Library, IndexedDB/localStorage fallback, prompt compilation, Safety Rewrite, templates, instructions, locks, visual controls, and multiple AI workflows. Because much of the application is interconnected, apparently unrelated UI failures can originate from one JavaScript exception.

---

# 1. Library became completely unresponsive

## User-visible symptom

The Library opened visually, but almost every interactive element stopped responding:

- Saved prompts workspace could not be selected.
- Templates workspace could not be selected.
- Folders could not be selected.
- Favorites could not be selected.
- Instructions could not be selected.
- Close could stop responding.
- Search/filter controls could appear but behave incorrectly.
- The page itself could look perfectly normal while behaving as if all touch input was disabled.

This was repeatedly mistaken for an Android/mobile touch problem.

## Actual root cause

The real failure was a JavaScript initialization/export problem.

The application used inline HTML handlers such as:

```html
onclick="setLibraryView('template')"
```

and:

```html
onclick="closeLibrary()"
```

The functions had to be successfully defined and exposed on `window`.

A stale export referenced:

```js
window.editTemplate = editTemplate;
```

while the corresponding function was missing in the affected build.

That produced a `ReferenceError` during initialization.

Because the initialization code was inside the application's large IIFE, the exception interrupted execution of the remaining initialization/export work. The result was especially confusing: the HTML was rendered, but the JavaScript functions required by the HTML buttons were not reliably available.

## Why previous fixes were ineffective

Several earlier attempts concentrated on:

- touch handling,
- pointer handling,
- scroll behavior,
- native click workarounds,
- extra event listeners,
- moving buttons around.

Those approaches treated the symptom rather than the failure.

Adding more touch/event code to a page whose application initialization has already crashed can make the application less stable and can introduce new scrolling or pointer bugs.

## Fix

The missing compatibility function was restored:

```js
function editTemplate(existing) {
    return openTemplateEditor(existing);
}
```

The application's critical UI entry points were also exposed before optional Library initialization.

The important architectural principle is that a Library/storage failure must not prevent the core UI from becoming interactive.

Initialization was isolated with guarded calls such as:

```js
try { loadSettings(); } catch (e) {}
try { setMode("image"); } catch (e) {}
try { bindLibraryInputs(); } catch (e) {}
try { refreshLibrary(); } catch (e) {}
```

This prevents an optional subsystem from taking down the entire application.

## Verification

The affected build was checked for:

- JavaScript syntax errors.
- Missing exported functions.
- Library workspace switching.
- Close behavior.
- Browser-level execution of the Library navigation.

---

# 2. Library Add buttons appeared clickable but did nothing

## User-visible symptom

Inside the Library:

- `+ Prompt` did nothing.
- `+ Template` did nothing.
- Other Library creation controls could appear visually correct.
- Existing Library entries could still be displayed.

This was initially treated as another general click problem.

## Actual root cause

The Add button was routed through:

```js
libraryAddAction()
```

but the original behavior depended on the current Forge result.

The old path effectively did:

```js
saveCurrentPrompt()
saveCurrentTemplate()
```

Those functions intentionally stop when there is no current Forge result:

```js
if (!state.prompt) {
    st("Forge a result first...", "warn");
    return;
}
```

That is valid behavior for the main Forge screen, but it is the wrong behavior for a Library creation button.

A user opening Library and choosing `+ Prompt` should be able to create a new Library record independently of whatever is currently in Forge.

## Fix

Library creation was separated from Forge-result saving.

The Library now uses dedicated creation flows:

```text
+ Prompt
    → New saved prompt editor
    → name
    → prompt text
    → optional description
    → folder
    → save directly to Library

+ Template
    → New template editor
    → name
    → template pattern
    → extract variables
    → save directly to Library

+ Instruction
    → instruction editor

+ Folder
    → folder editor

+ Favorites
    → favorite picker
```

This makes Library creation independent from the current Forge state.

## Important architectural lesson

A Library is a persistent workspace. It should not require the transient Forge state to be populated merely to create a record.

---

# 3. Library navigation and Library creation were made independent

The final Library architecture separates:

### Navigation

```text
setLibraryView()
closeLibrary()
setLibraryFolder()
```

### Filtering

```text
search
filter
sort
folder
favorites
```

### Creation

```text
openLibraryNewPromptEditor()
openLibraryNewTemplateEditor()
openInstructionEditor()
createLibraryFolder()
openLibraryFavoritePicker()
```

### Persistence

```text
pfDbPut()
IndexedDB
localStorage fallback
```

This separation is important because a failure in one layer should not make every other layer unusable.

---

# 4. IndexedDB was allowed to block too much work

## Risk

The Library uses IndexedDB for durable storage but also needs to work when:

- IndexedDB is unavailable.
- IndexedDB is blocked.
- The browser takes too long to answer.
- A private browsing environment behaves differently.
- The PWA is running from an unusual origin.

If the UI waits synchronously for IndexedDB, the Library can feel frozen.

## Fix

The application now establishes an immediate local fallback path.

The general flow is:

```text
open Library
    ↓
read local fallback immediately
    ↓
render usable Library
    ↓
hydrate IndexedDB in background
    ↓
merge newer records
    ↓
render again
```

IndexedDB is therefore treated as durable storage rather than as a prerequisite for displaying the Library.

The code also uses bounded timeouts so an unresponsive storage operation does not wait indefinitely.

---

# 5. Mobile scrolling was accidentally broken during earlier patches

## User-visible symptom

At various stages:

- The main page could not scroll vertically.
- Library scrolling could stop.
- Android pull-to-refresh could interfere with normal scrolling.
- Adding touch/pointer interception caused more navigation problems.

## Lesson

The application should not globally capture `touchmove`, `pointermove`, or similar events unless there is a very specific interaction that requires it.

A mobile PWA needs normal browser scrolling to remain the default behavior.

The stable scroll implementation should therefore be treated as protected infrastructure.

Future feature work must avoid adding global touch interception merely to make a button clickable.

---

# 6. Service-worker caching created misleading test results

## User-visible symptom

A new ZIP could be deployed while the phone continued showing an older application shell.

This made it appear that a source-code fix had not worked.

## Cause

The PWA service worker caches the application shell.

If the cache key is unchanged, a browser may continue serving an older version even after GitHub Pages has received newer files.

## Fix

The service-worker cache version was incremented with each critical recovery build.

The application also registers the service worker with a version query and requests an update.

The current recovery build uses:

```text
prompt-forge-v25-38-13
```

and:

```text
./sw.js?v=25.38.13
```

## Future rule

When deploying a structural JavaScript fix:

1. increment the service-worker cache version;
2. deploy the complete package;
3. verify the new worker activates;
4. test in a fresh PWA session;
5. only then conclude that the code change failed.

---

# 7. Incomplete ZIP packages were another source of confusion

Some development packages did not contain the complete application set.

The complete PWA package should contain the application shell, manifest, service worker, JavaScript assets, and all icon assets required by the manifest.

Do not construct a production ZIP by manually copying only the file that was changed.

A production package must be treated as one atomic deployment.

---

# 8. Current Library persistence architecture

The current application already has a useful persistence foundation.

A saved prompt contains information such as:

```text
id
type
name
description
createdAt
updatedAt
folderId
favorite
mode
idea
prompt
negative
snapshot
attachments
```

The `snapshot` is especially important.

The current application captures:

```text
mode
enhancement level
lore
locks
idea
prompt
negative
target
content
safety mode
request direction
request structure
response style
response length
visual controls
audio controls
```

This means the application is already storing considerably more than just the final prompt text.

That is the foundation required for real prompt versioning.

---

# 9. Important distinction: recipe vs version history

The current `snapshot`/`recipe` system is **not yet a complete version-history system**.

It records the recipe associated with a saved prompt.

A true version system would additionally preserve multiple immutable states:

```text
Version 1
    original prompt
    recipe at that time

Version 2
    Forge result
    recipe at that time

Version 3
    Safety Rewrite result
    recipe at that time

Version 4
    Reference transformation
    recipe at that time

Version 5
    final edited result
    recipe at that time
```

The distinction is:

```text
Current system:
one saved record → one snapshot/recipe

Desired system:
one saved record → ordered immutable revisions[]
```

---

# 10. Recommended future Version Control design

This should be implemented as an additive Library feature, not by rewriting the Forge compiler.

A saved prompt could eventually contain:

```js
{
    id: "prompt_xxx",
    type: "prompt",
    name: "My Prompt",

    prompt: "current final prompt",

    snapshot: {
        ...
    },

    revisions: [
        {
            id: "rev_1",
            number: 1,
            createdAt: "...",
            operation: "Original",
            prompt: "...",
            negative: "...",
            snapshot: {...}
        },
        {
            id: "rev_2",
            number: 2,
            createdAt: "...",
            operation: "Professional Forge",
            prompt: "...",
            negative: "...",
            snapshot: {...}
        }
    ]
}
```

The critical safety property is:

> Existing prompt fields and existing Library records must continue working even if `revisions` is absent.

That allows old records to remain compatible.

---

# 11. What Version Control would let the user see

A saved prompt could have:

```text
Version History

v5  Final
    Current result

v4  Safety Rewrite
    Changed: wording
    Preserved: subject, clothing, setting

v3  Reference Apply
    Changed: lighting, composition
    Preserved: identity

v2  Professional Forge
    Added: visual specificity

v1  Original
    User input
```

Selecting a revision could show:

```text
PROMPT
[exact prompt text]

RECIPE
[exact settings used]

CHANGES
[semantic difference from previous revision]
```

This is directly useful for reproducing a prompt.

---

# 12. The most important feature: Recreate This Version

Version control should not merely be a history viewer.

Each revision should have an action:

```text
Use this version
```

That should restore:

- prompt;
- negative prompt;
- idea;
- mode;
- target;
- content/safety settings;
- enhancement;
- request direction;
- response behavior;
- locks;
- visual controls;
- audio controls;
- relevant recipe data.

This would allow the user to reproduce the conditions that created a successful prompt.

---

# 13. Why this is safe to add

The safest implementation is additive.

Do NOT change:

```text
Forge generation
Safety Rewrite
template compiler
AI request format
current Library record format
scroll handling
main navigation
```

Instead add:

```text
revision capture
revision viewer
revision restore
revision comparison
```

The existing prompt-generation pipeline remains untouched.

The existing `snapshot` function can become the source of the revision recipe.

This minimizes regression risk.

---

# 14. Recommended implementation order

Do not implement all version-control features simultaneously.

Use this order:

### Phase 1 — Revision capture

Whenever a saved prompt is created or explicitly updated, capture an immutable revision.

No UI redesign.

### Phase 2 — Revision viewer

Add a small `Version History` button to a saved prompt.

Show revisions in reverse chronological order.

### Phase 3 — Restore

Allow:

```text
Use this version
```

to restore the stored prompt and recipe.

### Phase 4 — Diff

Show what changed between two revisions.

### Phase 5 — Operation labels

Automatically record:

```text
Original
Forge
Safety Rewrite
Reference Apply
Template Apply
Manual Edit
```

### Phase 6 — Branch/duplicate

Allow:

```text
Use as new prompt
```

without destroying the current version.

This is safer than making version history destructive.

---

# 15. Do not confuse GitHub version control with Prompt Forge version control

GitHub tracks the application source.

Prompt Forge version history should track the user's creative work.

They solve different problems.

GitHub:

```text
v25.38.13
v25.38.14
v25.39.0
```

Prompt Forge:

```text
My Mei Mei prompt
    v1 original
    v2 professional
    v3 reference
    v4 safety
    v5 final
```

The second is what helps the user reproduce a successful prompt.

---

# 16. Safe maintenance rules for future development

Before changing code:

1. Preserve the last known working ZIP.
2. Make one logical change at a time.
3. Do not modify scrolling unless the requested feature specifically requires it.
4. Do not globally intercept touch events to solve button problems.
5. Do not make Library creation depend on Forge state.
6. Expose inline-handler functions before optional initialization.
7. Wrap optional initialization so one subsystem cannot kill the application.
8. Keep IndexedDB asynchronous and non-blocking for UI startup.
9. Increment the service-worker cache version after deployment changes.
10. Validate every JavaScript block after editing.
11. Check for stale `window.function = functionName` exports.
12. Test the actual browser behavior, not just source text.
13. Package the complete PWA every time.
14. Never delete or reset existing Library data as part of a UI fix.
15. Prefer additive schema changes over destructive migrations.

---

# 17. Current conclusion

The major Library failures were not caused by Android itself.

The most important root causes were:

```text
JavaScript initialization failure
        +
missing/stale function export
        +
Library Add functions coupled to transient Forge state
        +
overly aggressive touch/scroll fixes
        +
service-worker caching confusion
        +
incomplete deployment packages
```

The stable architecture now separates Library navigation, Library creation, persistence, and optional initialization more effectively.

The next major feature should therefore be implemented conservatively on top of this stable base rather than refactoring the working Forge/Safety pipeline again.

The current application is already technically prepared for version control because its saved prompts retain a compiler snapshot/recipe. What is missing is an immutable sequence of revisions and a UI for inspecting/restoring them.

That feature is applicable to the current app and can be added without changing the actual Forge/Safety generation logic if implemented as an additive Library layer.

---

## Deployment baseline

The known recovery baseline associated with this document is:

```text
Prompt Forge v25.38.13
Library Add Fix
```

Before future changes, preserve this baseline as the rollback build.

