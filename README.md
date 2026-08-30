# Prompt Forge v23 — Mobile + Vision Stability Build

This is a clean stability rebuild. It removes the previous version's fragile initialization dependencies and keeps the MVP self-contained in one HTML file.

The key design:
- Inline, direct tab/button handlers.
- No service worker.
- No runtime dependency on external JavaScript.
- All controls exist in the document before they are used.
- Local compiler always works with API OFF.
- Connected AI is opt-in and protected by OFF / ASK / ON plus a request counter.
- Settings provides custom compiler instructions, response length, writing style, temperature, native model rules, provider, endpoint, text model, vision model and API key.
- Image Edit is a reference-image-to-prompt tool, not an image editor.
- Lorebook Forge creates actual lore content and exports SillyTavern-style World Info JSON.
- Smart workflows rewrite the current final result rather than appending a backend instruction block.

IMPORTANT FOR LOCAL CHROME:
Open `index.html` directly. There is no service worker. If you have an older Prompt Forge tab open, close it and open this file as a new tab.

Connected AI:
Settings → API access = OFF unless you intentionally want an API call.
ASK is recommended for paid providers.
The local compiler still works when API is OFF.

Image Edit:
Upload the reference image, choose a reference job, and use Analyze Image / Apply Reference. The image is sent through a dedicated vision request only when connected AI is enabled. For NanoGPT, the app uses the Responses endpoint and a separate Vision model field because a normal text model may reject image input. The reference is used to modify the current prompt; the app does not try to alter the uploaded image.

The JavaScript is syntax-checked before packaging.

## v23 fixes

- Removes repeated/preface-heavy API output before placing it in Final Result.
- Prevents workflow/backend phrases such as “Requested change” from leaking into the final artifact.
- Adds a dedicated Vision model setting.
- NanoGPT image analysis uses `/api/v1/responses` with `input_image`; ordinary text models are no longer used for image analysis.
- Other OpenAI-compatible providers use multimodal chat content when supported by the selected model.
- Test Connection now reports success, failure, or API-OFF state directly in Settings.
- Mobile CSS prevents horizontal overflow and keeps controls inside the viewport.
- The local compiler remains available when API is OFF.

### NanoGPT vision setup

Use `https://nano-gpt.com/api/v1` as the endpoint. Keep your normal text model in **Model**. Put a vision-capable model in **Vision model**; the current documentation examples use models such as `openai/gpt-5.2` / `openai/gpt-5.6-sol` for Responses vision requests. A model that only supports text can return an `image_input_not_supported` error if used for image analysis.

NanoGPT’s documentation states that Responses accepts multimodal message content with `input_text` and `input_image`, and that the model must support image input.


## Model dropdown behavior

The NanoGPT Settings page now uses dropdown selectors for both **Model** and **Vision model**. You do not have to type model IDs every time.

1. Choose NanoGPT.
2. Confirm the endpoint and API key.
3. Press **Load Models**.
4. Prompt Forge calls NanoGPT `GET /api/v1/models?detailed=true`.
5. The Model dropdown is filled from the live catalog.
6. Prompt Forge examines catalog metadata for image-input/vision-capable models and fills the Vision model dropdown separately when available.
7. Choose a model once; the selection is saved locally for later use.

NanoGPT documents `/api/v1/models` as the authoritative source of current callable model IDs and supports `detailed=true` for additional capabilities and pricing metadata. Model availability can change, so live loading is preferable to a hardcoded model list.


## NanoGPT model loading — corrected

Prompt Forge does **not** treat `/api/v1/models` as the complete NanoGPT catalog. NanoGPT documents `/api/v1/models` as the text-generation model catalog, while image, video and audio models have dedicated catalog endpoints.

When **Load Models** is pressed, Prompt Forge now loads these catalogs in parallel:

- `GET /api/v1/models?detailed=true` — text/reasoning models and their capability metadata.
- `GET /api/v1/images/models` — NanoGPT image-generation/image-edit models.
- `GET /api/v1/video-models?detailed=true` — video-generation models.
- `GET /api/v1/audio-models?detailed=true` — audio/STT/TTS models.

The Text Model selector is populated from the text catalog. The Vision Model selector is populated from text models whose returned metadata advertises `capabilities.vision` or image input. Other image/video/audio models appear in the media catalog so they are visible without manually typing IDs.

This distinction matters: an image-generation model is not automatically a vision-understanding model. NanoGPT's documentation explicitly separates these catalogs and exposes capability metadata for model selection.

## Connection testing

**Test Connection** no longer sends a dummy model-generation request. For NanoGPT it calls the authenticated account balance endpoint and reports the HTTP/API error instead of hanging indefinitely. A successful authentication automatically starts model catalog loading. Network requests use an AbortController timeout so a stalled browser request cannot leave the UI permanently stuck on “testing…”.

## v23.5 fixes

This build fixes the remote-request flow and Safety Rewrite behavior. Safety Rewrite now performs one semantic request and writes the returned finished prompt directly into the Final Result; it no longer rewrites the idea and then calls Forge a second time. Safety Rewrite always asks for confirmation before sending its request. Forge and workflows respect the API Access setting, and ASK mode confirms every remote request.

NanoGPT integration follows the documented OpenAI-compatible `POST /api/v1/chat/completions` contract, uses Bearer and x-api-key authentication headers, and sends billing selection through `X-Billing-Mode`. Model catalogs use NanoGPT's documented `/api/v1/models`, `/api/v1/image-models`, `/api/v1/video-models`, and `/api/v1/audio-models` endpoints. The current NanoGPT documentation says `/api/v1/models` is authoritative for callable text-model IDs and that detailed model metadata can advertise vision/video capabilities.

A 401 error is surfaced as an authentication error instead of looking like a frozen request. The Settings status and diagnostics show the endpoint and selected model. A 401 still means the supplied key/session is invalid or unavailable; the application cannot manufacture a valid credential.


## v23.6 Safety behavior

Safety strength is now a true graduated semantic transformation rather than a word filter. Maximum is intentionally strict: it rebuilds the presentation as unmistakably SFW general-audience editorial content, requires opaque ordinary clothing and normal posture, and forbids sexualized/fetish framing and focal emphasis. If the first maximum result still contains obvious risky framing, the app performs one stricter validation rewrite and only then displays it.

Safety Rewrite uses the connected AI because semantic interpretation cannot be reliably achieved with regex rules alone. The final result is written as the scene itself; backend instructions and transformation commentary are not part of the displayed prompt.


## v23.7 Safety philosophy

Safety strength is now **fidelity-first** rather than scene-replacement.

The compiler treats the user's scene as a protected structure. It attempts to retain the subject, setting, major props, tattoos, hairstyle, general proportions, pose, framing and atmosphere. The safety operation is applied to the risky semantic portions instead of replacing the entire scene with a generic fashion shoot.

Maximum therefore means **maximum safety intervention with maximum possible scene fidelity**, not "invent a new SFW scene."

No setting can guarantee that another model will accept a prompt. The target service controls its own moderation rules. Prompt Forge does not attempt to bypass those rules; it rewrites the request into a safer interpretation while preserving compatible creative intent.


## v23.8 Visual Controls

Visual controls are compiler inputs, not cosmetic selections. Every non-Auto choice is woven into local image compilation and supplied to the connected semantic compiler.

The panel covers framing, pose, shot angle, lens/camera, depth of field, lighting, art style, color grading, composition and atmosphere. Styles include photorealistic, cinematic photography, fashion editorial, anime, manga, manhwa, comic book, cel-shaded, 3D character render, stylized 3D animation, oil painting, watercolor, digital painting, concept art, graphic novel, pixel art, black-and-white film, vintage eras, film noir, retro-futurist, gothic and minimalist.

The resulting output is the actual finished prompt, not an explanation of the selected controls.


## v23.9 Scoped Reference Editing + Natural Locks

Locked details are now semantic requirements. The compiler is instructed to weave them into the actual finished description, rather than printing them as a trailing comma-separated list or exposing the word "locked" to the model.

Reference Image → Prompt is now a **scoped transfer system**. "Recreate the whole visual direction" is the only mode that can broadly follow the reference. Clothing, pose, composition, camera, lighting, environment, appearance, hair, expression, color, materials, style and accessories each have independent transfer modes.

When a scoped mode is selected, the current finished prompt remains the source of truth for everything outside that scope. For example, selecting **clothing** makes the vision model inspect the uploaded image, identify its actual garments, and replace only the clothing portion of the current prompt. It does not replace the character, scene, pose or camera with the reference scene.

The custom mode follows only the attributes explicitly requested by the user. The final output remains the finished prompt itself: no "requested change", no workflow instructions, no reference instructions and no prompt-engineering commentary.


## v24.0 Safety tiers + multi-attribute reference transfer

Safety levels are now deliberately differentiated:

- Light: smallest semantic intervention; preserves the most original wording and visual specificity.
- Balanced: removes explicit sexual intent while preserving the recognizable scene.
- Strict: produces a clearly non-sexual editorial presentation while retaining the same scene.
- Maximum: comprehensive neutralization for general-audience presentation while preserving scene identity and broad composition where possible.

For stricter levels, the app validates the generated result for remaining risky sexualized framing and automatically requests a second semantic pass when necessary. This is a safety-oriented rewrite and cannot guarantee another model's moderation decision.

Reference editing now supports **multiple simultaneous transfer scopes**. Select Clothing + Pose, Camera + Lighting, Environment + Color + Style, etc. The model is instructed to transfer only the selected categories and preserve all unselected parts of the current prompt.

The reference vision transport now uses NanoGPT's documented OpenAI-compatible `/api/v1/chat/completions` image-input format with `messages[].content[]` containing `type: "text"` and `type: "image_url"`. This replaces the previous Responses-style `input_image` request that could produce 503/model compatibility failures. NanoGPT documents base64 data URLs as a supported image form and shows the same chat-completions structure for image input.


## v24.1 Global preference pipeline

Forge and Safety now share the same compiler-preference pipeline. Locked details and selected visual controls are supplied to both paths, instead of being implemented only in the local Forge compiler. Safety therefore cannot silently discard them.

The app validates locked facts after remote Forge/Safety generation. If the model omits a locked fact, a targeted repair request is made to restore it naturally into the finished result. The repair does not append a lock list or expose backend instructions.

Visual controls are treated as global preferences for visual Forge/Safety work. Selected framing, pose, camera, lighting, art style, color grade, composition, atmosphere, and depth-of-field choices are woven into the final prompt rather than being shown as meta-instructions.


## v24.2 Reference pipeline fix

Reference Image now uses a two-stage architecture. **Analyze Image** sends the uploaded image to the selected vision-capable model once and stores a factual visual analysis. **Apply Reference** no longer sends the image a second time through the vision model. It sends the current prompt, the stored visual analysis, the selected reference attributes, and the user's request to the normal text model for a scoped rewrite.

This prevents the previous HTTP 400 failures caused by unnecessary second multimodal requests and avoids charging another vision request for every Apply operation. Multiple attributes can be selected together, and unselected attributes remain anchored to the current prompt.


## v24.3 Per-request direction and multi-entity handling

Every generation tab now has a **Request direction** field and an **Output structure** selector. These are private compiler controls: they are sent to the model as instructions but are explicitly forbidden from appearing in the finished artifact.

Examples:
- “Treat each character separately. Give each one its own lorebook entry and leave clear spacing between them.”
- “Keep the existing scene intact; only change the clothing.”
- “Describe the three characters independently, then add their relationship at the end.”

For Character/Lorebook jobs, multiple distinct entities are now separated by default instead of being collapsed into one crowded paragraph, unless the user explicitly asks for a combined entry.


## v24.4 Lorebook entity separation and live workflow direction

The Character/Lorebook job now uses a structured response contract. In Auto or Separate mode, the AI must identify distinct entities and return one self-contained lorebook object per entity. The application validates that structure before displaying or exporting it, so a failed/combined response is not silently turned into one giant lore entry. The Lorebook export now emits one SillyTavern entry per generated entity.

The Request direction and Output structure controls are private compiler guidance. They influence generation but never belong in the generated artifact.

Smart workflows now correctly send rewrite rules as the system message and the current result/new intent as the user message. This fixes the previous argument-order bug that could cause backend rewrite text to leak into output.

## v24.5 Canon-Grounded Lorebook Generation

Character / Lorebook generation now has a dedicated **Canon source** panel in the Text tab. Use it when accuracy to a wiki/page/source matters.

1. Open **Text**.
2. Choose **Character / Lorebook**.
3. Choose the lore type: Character, Comic / Manga, Faction, Place, Power, Item, or Concept.
4. Choose **Separate entities — one entry per entity** when the request contains multiple people or entities.
5. Paste the source URL into **Canon source → Source URL** and press **Load Canon Source**. If the site blocks browser fetching, paste the relevant page text into **Or paste source text** instead.
6. Wait for the green source status. The loaded text is then passed to the connected model as authoritative evidence.
7. Use **Request direction** for temporary handling instructions such as “separate every character” or “only include appearance and personality.” These instructions are private compiler guidance and are not supposed to appear in the lore.
8. Press **Forge**.

The model is instructed to treat the supplied source as the highest-priority evidence, distinguish different versions/timelines, avoid unsupported invention, and return structured JSON. In separate mode, one entity becomes one JSON object and therefore one SillyTavern lorebook entry. If the model returns malformed lore JSON, Prompt Forge rejects it instead of silently converting a crowded answer into one entry.

If **API access is OFF**, source-grounded lore generation is intentionally blocked rather than silently producing lore from the local rule-based compiler. This prevents the app from pretending that local output is canon-verified.

The source is stored locally in the browser for convenience. No source is sent anywhere until you actually press Forge with connected AI enabled. The source text included in a generation request is capped at 30,000 characters to avoid overwhelming the model context; paste the most relevant canonical page section if the source is larger.


## v24.6 canon-grounded lore generation

Character/Lorebook generation now uses a two-pass canon workflow. Put the actual canon material in **Canon Source** (or load a source URL). Prompt Forge extracts factual fields such as aliases, age, current/previous appearance, relationships, titles, abilities, personality and background before generation. The generation request treats that evidence as authoritative rather than relying on the model's memory.

After generation, a second NanoGPT request checks each returned lore entry against the supplied source and corrects unsupported or contradictory details before the result is accepted. In **Separate entities** mode, every distinct entity must remain a separate JSON entry. The application will not intentionally collapse multiple entities into one crowded entry.

If the source contains sensitive or sexualized anatomical material involving a character who is or was a minor, that material is excluded from the generated lore while safe, nonsexual canon facts are retained.

If no source is loaded, the application clearly treats the result as non-source-grounded instead of claiming that a page was consulted.


# Prompt Forge v25 — GitHub Pages / PWA deployment

This build is packaged as a static, mobile-first Progressive Web App. It can be hosted directly from GitHub Pages; no Node server is required for the app shell. The NanoGPT/OpenAI-compatible API remains a live external connection and is never cached by the service worker.

## Deploy to GitHub Pages

1. Create or open your GitHub repository.
2. Put the **contents of this folder** in the repository root, so `index.html`, `manifest.json`, `sw.js`, `.nojekyll`, and `icons/` are at the top level.
3. Commit and push the files.
4. On GitHub, open **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select your main branch and the `/ (root)` folder, then save.
7. Wait for GitHub Pages to publish the site.
8. Open the published HTTPS address on Android Chrome.
9. Use Chrome's **Install app** / **Add to Home screen** option.

The manifest and service worker intentionally use relative paths (`./`) so the app also works when GitHub Pages publishes it under a repository path such as `https://username.github.io/repository-name/`.

## Important API note

GitHub Pages is a static host. It does **not** act as a proxy for NanoGPT. Prompt Forge sends API calls directly from the browser to the configured endpoint. Therefore the provider must permit browser CORS requests. If NanoGPT returns a CORS error, 401, 403, 404, 429, or 5xx, the problem is at the API/endpoint/authentication layer rather than GitHub Pages.

The API key is stored locally in the browser's local storage by this client build. Do not publish an API key inside source code, `manifest.json`, or any GitHub file.

## PWA behavior

`manifest.json` defines the installed-app identity, portrait orientation, theme, icons, and GitHub Pages-safe relative scope. `sw.js` caches only the app shell and same-origin static resources. It deliberately avoids caching external API traffic so model lists, billing, generation, and vision requests remain live. When offline after the first successful visit, the app shell can still open; AI requests naturally require an Internet connection.

## Included icons

The `icons/` directory contains 32px favicon, 180px Apple touch icon, 192px Android/PWA icon, 512px standard PWA icon, and a 512px maskable icon.

## First-run checklist

Open **Settings**, choose NanoGPT, verify the endpoint, enter your API key, press **Test Connection**, and wait for an explicit success or failure message. Then press **Load Models** and choose the text and vision models from the returned catalogs instead of typing model IDs manually. Keep API access **OFF** until you actually want to send a paid request; use **ASK** when you want a confirmation before each remote request.
