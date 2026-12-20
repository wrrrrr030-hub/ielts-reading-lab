# Reading Lab modular architecture candidate
- index.html: existing static document markup and ordered asset references.
- styles/: base, dashboard, archive, reader, annotation, notebook, evidence, translation, knowledge and training sheets in original cascade order.
- src/shared/application.js: classic-script shared state, existing shell, import/export/IndexedDB, archive and cross-feature orchestration.
- src/data/record-model.js: pure record validation, normalization and migration metadata; no storage or DOM.
- src/shared/components.js: common escaped text and Markdown renderer.
- src/features/: annotation, notebook, reader-preferences, evidence, translation, knowledge-index, glossary and training are separate owners.
- src/app/integration.js: cross-feature DOM bindings. src/app/bootstrap.js: database startup.

The original classic-script global scope and effective declarations remain where required for compatibility. This is staged isolation, not removal of every global. The startup metadata normalization now reads latest rows and updates the same fields inside a single readwrite transaction to avoid writing a stale snapshot over unrelated changes. Store name/key/version, practice session storage, import/backup and user-facing UI remain unchanged. No real data is used for tests.

Run node tests/feature-contract.test.cjs and node tests/training-v18.test.mjs. The independent model/component tests check historical fixture fields and escaping. Training regression uses VM/storage stubs and checks ten groups including unrelated record preservation, progress and duplicate submission. CI also runs an isolated Chromium browser smoke test with synthetic historical IndexedDB data at desktop/mobile widths. Real-device and all feature-path acceptance must precede release.

Release regression also loads the pinned pre-refactor production HTML from Git history and the candidate on the same isolated browser origin. It checks that historic and newly completed rows remain exact across startup, including a later write from the previous runtime. The previous runtime did not implement stale same-record edit rejection; do not simultaneously edit the same article in old and new tabs during rollout. Complete and save the active edit, export a backup and refresh once.

## Repository layout
The root contains the static entry point and maintenance files. Source, styles, documentation and tests live in `src/`, `styles/`, `docs/` and `tests/`. The GitHub Pages runtime paths are intentionally unchanged.
