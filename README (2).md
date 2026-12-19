# HORUS VISION — on-device video analytics demo

A static page that takes a video from your device, runs a person detector **inside the browser**,
and turns the detections into timestamped events: person inside a danger zone, fall-like posture,
and crowding.

Nothing is uploaded. There is no backend, no API key, and no request to any third-party host at
runtime — the model and the WebAssembly runtime ship with the site.

> **This is a demo, not a safety product.** No accuracy figures are claimed anywhere in this repo.
> See [Accuracy limits](#accuracy-limits).

---

## What it does

1. You drop an MP4/WebM/MOV (or press *run the sample clip*).
2. The page samples frames (every N frames, configurable), letterboxes them to 640×640 and runs
   **YOLOv8n** through `onnxruntime-web` (WASM, single thread).
3. Person boxes are tracked between detections (IoU + centre-distance matching) so events can be
   time-based instead of per-frame.
4. Rules turn tracks into events:
   * **Zone intrusion** — the bottom-centre point of a person box sits inside a polygon you drew,
     for longer than the dwell threshold.
   * **Fall-like posture** — a person box is wider than it is tall (ratio threshold) near the lower
     part of the frame, held for the configured duration.
   * **Crowd** — the number of tracked people stays above the threshold for the configured duration.
5. Events land in a table with video timestamps, per-type counters, and CSV / JSON export. The JSON
   export includes the model, the full threshold set and a disclaimer.

Everything is tunable from the page: confidence, NMS IoU, frame stride, dwell/hold durations,
crowd size, fall ratio, and per-rule on/off switches.

## Run it locally

```bash
cd horus-vision-demo
python3 -m http.server 8099
# open http://127.0.0.1:8099/
```

A plain `file://` open will not work — the WASM runtime and the model are fetched with `fetch()`,
which browsers block on `file://`.

## Models and runtime

| File | What it is | Size | SHA-256 | Where it came from |
| --- | --- | --- | --- | --- |
| `yolov8n.onnx` | YOLOv8n, COCO 80 classes, fp32, input 1×3×640×640, output 1×84×8400 (opset 20) | 12.9 MB (12,851,049 B) | `b2bc52f4…589cbd` | ONNX export of Ultralytics YOLOv8n, downloaded from `huggingface.co/habeebc12/yolov8n-onnx` (a third-party re-upload; weights are the standard yolov8n COCO checkpoint) |
| `yolov8n-int8.onnx` | Same network, INT8 quantised | 3.6 MB (3,598,301 B) | `24ed1070…65c7a5` | `huggingface.co/Evintkoo/yolov8n-int8-onnx` |
| `ort.min.js` | onnxruntime-web 1.19.2 | 434 KB (443,678 B) | npm `onnxruntime-web@1.19.2` |
| `ort-wasm-simd-threaded.wasm` | ORT WASM backend | 10.5 MB (11,018,731 B) | same package |
| `ort-wasm-simd-threaded.mjs` | ORT WASM loader glue | 24 KB | same package |
| `sample.mp4` | sample clip, 1280×720, 14 s, H.264 | 3.0 MB (3,058,444 B) | Wikimedia Commons, *DiagonalCrosswalkYongeDundas* by Raysonho (CC0) |

Only **class 0 (person)** is used; the other 79 COCO classes are ignored.

### Measured behaviour (not accuracy)

On the sample clip, in headless Chrome on this build machine, with the FP32 model, one thread:
**≈280–290 ms per processed frame (≈3.5 detections/s)** at 1280×720 input video. The INT8 model is
noticeably faster. Your machine will differ; the page shows the live number.

No precision/recall/mAP figures are reported, because none were measured against labelled footage.

## Accuracy limits

* YOLOv8n is a **general COCO model**. It was not trained on industrial sites, PPE, night-time
  CCTV, thermal cameras, or overhead angles. Expect misses on small/distant people and false
  positives on mannequins, reflections, posters and partial bodies.
* **PPE detection is not included.** No helmet or vest model ships with this build.
* **Fall detection is a box-geometry heuristic**, not an action-recognition model. Crouching,
  kneeling, bending over, or lying down on purpose all look the same to it.
* Zone events depend entirely on where you draw the polygon — the page does not know your site.
* Before anyone relies on output like this, the model needs to be fine-tuned on frames from the
  actual camera, and the thresholds re-tuned against labelled clips.

## Files

```
index.html                     page structure (bilingual EN/AR, data-i18n keys)
styles.css                     dark HORUS theme, responsive
app.js                         preprocessing, ORT session, tracker, rules, UI, exports
yolov8n.onnx            person detector (fp32)
yolov8n-int8.onnx       person detector (int8)
ort.min.js              onnxruntime-web
vendor/ort-wasm-simd-threaded.*  WASM backend
sample.mp4              sample clip (CC0)
```

## Deploying

Static, no build step. GitHub Pages serves it from the repo root:
**Settings → Pages → Source: Deploy from a branch → `main` / `/ (root)`**.

## Licences

* **YOLOv8 / Ultralytics** — AGPL-3.0. Any commercial or closed deployment needs an Ultralytics
  licence. Check this before shipping.
* **onnxruntime-web** — MIT.
* **Sample clip** — CC0 (public domain), Wikimedia Commons, *DiagonalCrosswalkYongeDundas* by
  Raysonho. Swappable: replace `sample.mp4` or just drop your own video in the page.

## Console hook

`window.__hv` exposes `{ state, tracks(), buildCsv(), buildJson(), loadModel() }` for calibration
from the browser console.
