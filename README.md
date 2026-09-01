# Prompt Forge v25.38.20 — Version Control Phase 2 — latest-result source fix

This build starts from the stable Prompt Forge v25.38.15 Version Control Phase 1 package and adds an explicit, non-destructive revision workflow for saved prompts.

## Version Control

A saved prompt remains a single Library item. Multiple immutable revisions live inside that item.

Each revision stores:
- exact prompt text
- negative prompt
- idea/context
- timestamp
- operation/source note
- compiler snapshot/recipe

### Add Version

### Add Version from the Final Result screen

A dedicated **＋ Add Version to Saved Prompt** button now appears directly below **Save to Library** on the main Forge result screen. It uses the current Forge result as the new revision source, so the user does not need to remember which Library entry is currently selected.

If saved prompts exist, the button opens a picker showing the saved prompts and their latest revision. Tapping one opens the normal revision editor with the **current Forge result** prefilled.

If there are no saved prompts yet, the button offers **Create Version 1**, which opens the normal new-prompt editor using the current result. This keeps the first save as V1 and avoids inventing a revision without a Library parent.

The existing Library → Add Version action remains available and was not removed.

Inside **Library → Saved prompts**, each prompt now has:

**Add Version**

This does not create another Library entry. It creates the next revision inside the same saved prompt. The editor is prefilled with the saved prompt. When the prompt was previously opened into the main Forge screen, the current Forge result and current recipe are used automatically so a newly forged result can be captured into the same history.

### Version History

**Versions** opens a read-only history view. The newest revision is shown as Current. Older revisions remain immutable.

### Use this version

Loads the chosen revision and its saved recipe back into the main Forge interface. It does not delete, overwrite, or reorder history.

### Compare versions

Two revisions can be compared side-by-side. The comparison also exposes the saved recipe for each revision so changes in target, enhancement, safety, request direction, locks, visual controls, audio controls and other saved settings can be understood.

## Safety of the change

No Forge generation code, Safety Rewrite code, template compiler, Library storage schema, scrolling behavior, mobile touch handling, navigation, or PWA interaction architecture was rewritten for this release. The feature is additive and operates on the existing saved-prompt revision/snapshot layer.

Existing prompts without persisted revision arrays remain compatible. Their current saved state is treated as Revision 1 when version history is first extended.

## Deployment

This is a complete PWA package. Replace the previous GitHub Pages deployment with the whole package, including `sw.js`. Do not mix files from older releases.


## Version Control Phase 2 fix

The Add Version flow now lets the user explicitly choose between the current Forge result and the saved Library revision. Saving a prompt also marks that Library item as the active Forge prompt, so a newly generated result can be captured as the next revision instead of reopening an older saved revision. Existing revision history remains immutable; adding a revision updates only the parent prompt's current pointer and snapshot.


## v25.38.20 — Version Control UX
The main Forge result now has an explicit Version Control workflow. “＋ Add Version to Saved Prompt” lets the user choose an existing saved prompt or create a new prompt as Version 1. Existing prompts receive the current Forge result as the next immutable revision, with the current compiler snapshot/recipe captured.


## v25.38.20 — visual control enforcement

Visual control selections are now enforced deterministically in the final model-ready result after compilation. This prevents a remote compiler from silently dropping choices such as Manhwa, framing, camera, lighting, composition, or depth of field. The selected visual controls are expressed as normal prompt content rather than compiler instructions. Changing a visual control also updates the current result immediately without making an extra AI request. Existing Forge, Safety, Library, version control, scrolling, persistence, and navigation paths are left unchanged.
