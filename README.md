# Prompt Forge v25.18.0 — Semantic Safety Reframe

This build restores a simple, reliable Safety Rewrite workflow: the original request is the source of truth, the selected safety tier controls the degree of language normalization, and the model is instructed to preserve concrete visual facts without inventing new ones.

Safety Rewrite uses one text-model request rather than a fragile two-pass chain. It does not attempt to bypass a target model's safeguards. It is designed to turn potentially problematic wording into genuinely neutral, model-ready language while preserving legitimate visual information whenever possible.

Replace the files in the repository root, especially `index.html` and `sw.js`, and allow the new service-worker cache to install.
