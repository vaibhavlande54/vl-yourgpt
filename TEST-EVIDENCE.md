# Test evidence — VL YourGPT v1.0.4
Test date: 30 December 2026. Project creator/owner: Vaibhav Lande.

| Verification | Result |
|---|---|
| 11 automated unit checks | Passed: prompt/context validation, reset, history sanitization, calculator arithmetic and rejection, export, pinned model, chunk-cache roundtrip/missing chunk. |
| Lightweight model actual CPU inference | Loaded 137,147,981-byte q8 ONNX; returned a description of a Python list. |
| Lightweight model browser WebAssembly | Downloaded and executed actual inference (one-token readiness test and user prompts). |
| Larger model actual CPU inference | Loaded 363,115,149-byte q8 ONNX and generated replies. |
| Larger model browser WebAssembly | Loaded and generated user replies, including contextual recall of fictional turtle named Zumi. |
| Stop | Real generation canceled; fallback terminated the worker and preserved partial output. |
| Local history | Explicit opt-in persisted across reload; disabling persistence removed saved chats. New chat displayed empty history. |
| Export | JSON download inspected; includes creator, model ID and conversation. |
| Calculator | (100 + 200) / 3 = 100; unit tests check precedence, invalid input, zero division, bounds. |
| Cache-only offline reload | Failed on test browser because a required model-weight cache entry was missing. App did not silently use remote inference. |
| Physical Android device, broad model quality, offline browser generation, network capture | Not independently verified. |

## Honest model quality checks
The small model explained the Python list concept, but gave a wrong explanation for Python slicing and answered a request for two fruits with only one. The larger model also gave only one fruit, but recalled a fictional detail across multiple turns. These results demonstrate actual generation and limitations; they are not a real-world accuracy benchmark. Model output can be incorrect, and neither is equivalent to ChatGPT.

## Provenance
The application integrates open-weight third-party models; the user owns the original application project and its project branding, subject to applicable third-party terms. It was developed with AI assistance. No claim of authorship of the model architecture, original weights or runtime software. File digests document exact release bytes, not proof of legal authorship or registration.

## v1.0.1 UI revision
All 11 underlying automated tests were rerun successfully. Original on-device inference results above are from the v1.0.0 engine, which is unchanged.

## v1.0.2 appearance revision
All 14 automated checks passed (11 existing, 3 appearance tests). Browser-verified all eight radio selections, corresponding rendered background colors, System matching the current device light setting, and Ocean Blue persisting across reload. Model engine unchanged; physical phone not independently tested.

## Android v1.0.2 beta
Compiled, signed, Android package metadata and all 20 embedded web assets verified. RSA 3072-bit signer CN=Vaibhav Lande; signature v2/v3 valid. 12 native model-store route, host and cache checks passed on JVM. Physical-device installation/model inference not verified.

## v1.0.3 rebranding
VL YourGPT name and package version 1.0.3 updated; same Android package and signer retained. Rebuilt and asset-verified.

## v1.0.4 logo and device compatibility
All 21 automated tests passed; 7 device-recommendation checks cover high/low/unknown specs, unsupported runtime, native bridge parsing and browser quota. Browser test reported 8 GB approximate RAM, 8 logical cores, 10 GB quota and recommended Larger 360M; status remained Model not loaded. Logo and favicon loaded correctly. Device RAM estimates are not performance benchmarks; Android physical-device inference remains unverified.

Final v1.0.4 APK rebuilt with logo and device checker: all 22 embedded web assets match the prepared source exactly; signed v2/v3.
