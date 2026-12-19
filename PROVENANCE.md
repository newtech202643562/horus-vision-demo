# Model and asset provenance

Everything this page needs is served from this repository. No third-party host is contacted at
runtime.

| File | Bytes | SHA-256 | Origin |
| --- | --- | --- | --- |
| `yolov8n.onnx` | 12,851,049 | `b2bc52f40e8e1c532427d5bde3575a5d5b571b739fab2c6df443733ed1589cbd` | ONNX export of Ultralytics YOLOv8n (COCO), downloaded from `https://huggingface.co/habeebc12/yolov8n-onnx/resolve/main/yolov8n.onnx`. That repo is a third-party re-upload; the weights are the standard yolov8n COCO checkpoint (3.2M params, opset 20, output `1x84x8400`). |
| `yolov8n-int8.onnx` | 3,598,301 | `24ed10702df7a27742dfea0e335568f1d91cf4d1ee9b842e1b11315eeb65c7a5` | INT8 quantised export, downloaded from `https://huggingface.co/Evintkoo/yolov8n-int8-onnx/resolve/main/yolov8n-int8.onnx`. |
| `ort.min.js` | 443,678 | `6c5e8696a7993c8af6bbf7666a8acf7f3179165939d9dba459506a59c178061a` | `onnxruntime-web@1.19.2` (npm), MIT. |
| `ort-wasm-simd-threaded.wasm` | 11,018,731 | `1bf0b9ed7ad025cf9ca88ce6da29e54df3f128a169f8241d71823e81f078d578` | same package. |
| `ort-wasm-simd-threaded.mjs` | 24,503 | — | same package. |
| `sample.mp4` | 3,058,444 | `fa4267b81862dd26fd6ab4bba15315e68585bec57c7e88073eabcc97f4d84aeb` | Wikimedia Commons, *DiagonalCrosswalkYongeDundas* by Raysonho, **CC0**. Re-encoded: 14 s from 00:14, 1280x720, H.264 CRF 27, 25 fps, no audio. |

## Licences

* **YOLOv8 / Ultralytics weights and code** — AGPL-3.0. Commercial or closed-source use needs a
  licence from Ultralytics. Confirm before shipping anything built on this.
* **onnxruntime-web** — MIT.
* **Sample clip** — CC0 (public domain dedication); attribution not required, credited anyway.

## What is *not* in here

No PPE (helmet / hi-vis vest) model. No face recognition. No pose model. The only network in the
repo detects the 80 COCO classes and this page uses class 0 (person) alone.
