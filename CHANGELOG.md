# Changelog — VL YourGPT
Maintainer / project creator: Vaibhav Lande.

## v1.0.4 — 30 December 2026
Original blue-violet VL chat monogram, favicon, Android icon and updated brand styling. Added local device-specification checker and model recommendations for RAM, CPU, storage and WASM support; no automatic model downloads.

## v1.0.3 — 30 December 2026
Renamed to VL YourGPT. Updated the creator-branded interface and Android app label; existing model and theme behavior preserved.

## v1.0.2 — 30 December 2026
Eight appearance choices: Classic Light, Midnight Dark, Aurora, Ocean Blue, Forest Green, Sunset, Graphite, and System. Live preview in a keyboard-accessible picker, saved locally. Signed Android beta included, with pinned native model disk cache.

## v1.0.1 — 30 December 2026
Simplified chat-first interface, light theme default, compact model choice, rounded composer, and mobile layout. Existing model runtime and privacy controls preserved.

## v1.0.0 — 30 December 2026
Initial private review release.
- Real lightweight and larger open-weight model inference using Transformers.js / ONNX Runtime.
- Streaming, Stop with worker termination fallback, bounded conversation context, prompt modes, conversation reset/search/delete and copy.
- Optional local chat storage, Markdown/JSON export and three themes.
- Deterministic arithmetic parser, no code evaluation.
- Browser runtime and model cache support, explicit cache-only request with honest missing-cache message.
- SHA-256 file fingerprints, creator attribution, source release and documented model/runtime dependencies.
