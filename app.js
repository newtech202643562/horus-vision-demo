/* HORUS VISION — on-device video analytics demo
 * Runs YOLOv8n (COCO person class) with onnxruntime-web (WASM) inside the browser.
 * Everything here is local: no network calls at runtime beyond loading the
 * model + wasm files that ship with this site.
 */
(() => {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* i18n                                                                */
  /* ------------------------------------------------------------------ */
  const I18N = {
    en: {
      brandSub: 'on-device video analytics · demo build',
      pillLocal: '100% on your device',
      pillDemo: 'demo · not a certified system',
      panelVideo: 'video input',
      dzTitle: 'Drop a video here, or click to choose a file',
      dzSub: 'MP4 / WebM / MOV from your device. The file stays in this tab — nothing is uploaded to any server.',
      btnSample: 'Or run the sample clip',
      hudPeople: 'people', hudFps: 'inference', hudFrames: 'frames',
      statusIdle: 'idle — load a video',
      statusLoading: 'loading model…',
      statusReady: 'model ready — drop a video',
      statusRunning: 'analysing',
      statusPaused: 'paused',
      statusNoModel: 'model failed to load',
      btnPick: 'Choose video',
      btnZone: 'Draw danger zone', btnFinish: 'Close zone', btnClearZones: 'Clear zones', btnReset: 'Reset session',
      panelSettings: 'detection & event thresholds',
      pillTune: 'tune to your footage',
      lblConf: 'Detection confidence', lblIou: 'NMS overlap (IoU)', lblSkip: 'Process every N frames',
      lblDwell: 'Zone dwell before alert (s)', lblFallMs: 'Fall posture held (s)', lblFallRatio: 'Fall width / height',
      lblCrowdN: 'Crowd = people in frame', lblCrowdMs: 'Crowd held (s)', lblModel: 'Model', lblRules: 'Event rules',
      ruleZone: 'Zone intrusion', ruleFall: 'Fall-like posture', ruleCrowd: 'Crowd / gathering',
      kPeople: 'people in frame', kPeopleSub: 'peak —', kAlerts: 'alerts', kLatency: 'inference',
      kLatencySub: 'per processed frame', kRate: 'detection rate', kRateSub: 'frames analysed / s',
      panelAlerts: 'event log', thTime: 'time', thType: 'event', thDetail: 'detail', thConf: 'conf',
      alertsEmpty: 'No events yet. Play the video and they will appear here with video timestamps.',
      btnCsv: 'Export CSV', btnJson: 'Export JSON report',
      panelModel: 'model & runtime', kvModel: 'model', kvSize: 'size', kvInput: 'input',
      kvClasses: 'classes used', kvClassesVal: 'person (COCO class 0 of 80)',
      kvRuntime: 'runtime', kvWhere: 'where it runs', kvWhereVal: 'your browser tab, offline after load',
      panelLimits: 'accuracy limits — read before judging the output',
      limTitle1: 'This is a demo, not a safety product.',
      limBody1: 'No accuracy, precision, recall or false-alarm rate is claimed anywhere in this page. None were measured. A general-purpose detector run on an unfamiliar site will produce both misses and false positives.',
      limTitle2: 'The model is general, not industrial.',
      limBody2: 'YOLOv8n was trained on COCO — everyday photos of people and objects. It has never seen your cameras, your lighting, your uniforms, your camera height or your angle. Treat the boxes as a starting point for calibration, not as ground truth.',
      limTitle3: 'PPE detection is not included.',
      limBody3: 'This build ships no helmet or vest model, because we did not have one whose accuracy we could stand behind. There is no PPE tile in this demo. Person, zone, fall-posture and crowding only.',
      limTitle4: 'Fall detection is geometry, not action recognition.',
      limBody4: '"Fall-like posture" fires when a person box gets wider than it is tall for longer than the threshold you set, near the lower part of the frame. Someone crouching, kneeling, lying down deliberately or bending over will trigger it. It is a heuristic you can tune, not a trained fall model.',
      limTitle5: 'Nothing leaves this tab.',
      limBody5: 'The video you pick is read locally, the model files are served from this site, and inference runs in WebAssembly inside your browser. No upload, no API key, no external request while it runs.',
      footLeft: 'HORUS VISION demo — built as a static page. Model: Ultralytics YOLOv8n (COCO), ONNX export, run with onnxruntime-web. YOLOv8 is licensed AGPL-3.0 by Ultralytics; check that licence before any commercial deployment.',
      footRight: 'No analytics, no tracking, no cookies. Every counter on this page is computed from the video you loaded.',
      zoneHintDraw: 'click on the video to place corners · {n} placed',
      zoneHintReady: 'zone closed — {n} zone(s) active',
      zoneHintNone: '',
      tagZone: 'zone', tagFall: 'fall', tagCrowd: 'crowd',
      aZone: 'person #{id} inside zone for {d}s',
      aFall: 'person #{id} horizontal for {d}s',
      aCrowd: '{n} people in frame for {d}s',
      kAlertsSubFmt: 'zone {z} · fall {f} · crowd {c}',
      kPeakFmt: 'peak {p}',
      sampleName: 'sample clip',
      errVideo: 'could not play this file — try MP4 (H.264) or WebM',
      errModel: 'model failed to load — check the console',
    },
    ar: {
      brandSub: 'تحليلات فيديو داخل المتصفح · نسخة تجريبية',
      pillLocal: '١٠٠٪ على جهازك',
      pillDemo: 'ديمو · ليس نظامًا معتمدًا',
      panelVideo: 'الفيديو',
      dzTitle: 'اسحب فيديو هنا، أو اضغط لاختيار ملف',
      dzSub: 'MP4 / WebM / MOV من جهازك. الملف يفضل جوه التاب — مفيش رفع لأي سيرفر.',
      btnSample: 'أو شغّل مقطع تجريبي',
      hudPeople: 'أشخاص', hudFps: 'استدلال', hudFrames: 'فريمات',
      statusIdle: 'جاهز — حمّل فيديو',
      statusLoading: 'جاري تحميل الموديل…',
      statusReady: 'الموديل جاهز — اسحب فيديو',
      statusRunning: 'جاري التحليل',
      statusPaused: 'متوقف مؤقتًا',
      statusNoModel: 'فشل تحميل الموديل',
      btnPick: 'اختار فيديو',
      btnZone: 'ارسم منطقة خطر', btnFinish: 'اقفل المنطقة', btnClearZones: 'امسح المناطق', btnReset: 'ابدأ من جديد',
      panelSettings: 'إعدادات الكشف والأحداث',
      pillTune: 'اضبطها على الفيديو بتاعك',
      lblConf: 'حساسية الكشف', lblIou: 'تداخل NMS (IoU)', lblSkip: 'عالج كل N فريم',
      lblDwell: 'مدة البقاء في المنطقة (ث)', lblFallMs: 'مدة وضعية السقوط (ث)', lblFallRatio: 'نسبة العرض/الطول للسقوط',
      lblCrowdN: 'ازدحام = عدد الأشخاص', lblCrowdMs: 'مدة الازدحام (ث)', lblModel: 'الموديل', lblRules: 'قواعد الأحداث',
      ruleZone: 'دخول منطقة الخطر', ruleFall: 'وضعية سقوط', ruleCrowd: 'ازدحام / تجمع',
      kPeople: 'أشخاص في الكادر', kPeopleSub: 'الأعلى —', kAlerts: 'التنبيهات', kLatency: 'الاستدلال',
      kLatencySub: 'لكل فريم معالج', kRate: 'معدل الكشف', kRateSub: 'فريمات محللة / ث',
      panelAlerts: 'سجل الأحداث', thTime: 'الوقت', thType: 'الحدث', thDetail: 'التفاصيل', thConf: 'الثقة',
      alertsEmpty: 'مفيش أحداث لسه. شغّل الفيديو وهتظهر هنا بطوابع زمنية.',
      btnCsv: 'تصدير CSV', btnJson: 'تصدير تقرير JSON',
      panelModel: 'الموديل والتشغيل', kvModel: 'الموديل', kvSize: 'الحجم', kvInput: 'المدخل',
      kvClasses: 'الفئات المستخدمة', kvClassesVal: 'شخص (فئة ٠ من ٨٠ في COCO)',
      kvRuntime: 'المحرك', kvWhere: 'مكان التشغيل', kvWhereVal: 'جوه التاب بتاعك، أوفلاين بعد التحميل',
      panelLimits: 'حدود الدقة — اقرأها قبل ما تحكم على النتيجة',
      limTitle1: 'ده ديمو، مش منتج سلامة.',
      limBody1: 'مفيش أي رقم دقة أو precision أو recall أو نسبة إنذارات كاذبة مذكور في الصفحة دي. ولا واحد منهم اتقاس. موديل عام على موقع غريب هيفوّت ناس ويعمل إنذارات كاذبة.',
      limTitle2: 'الموديل عام، مش صناعي.',
      limBody2: 'YOLOv8n اتدرب على COCO — صور يومية لناس وأشياء. عمره ما شاف كاميراتك ولا إضاءتك ولا يونيفورم الشغل ولا ارتفاع الكاميرا ولا الزاوية. اعتبر البوكسات نقطة بداية للمعايرة، مش حقيقة.',
      limTitle3: 'كشف PPE مش موجود.',
      limBody3: 'النسخة دي مش فيها موديل خوذة أو سترة، لأننا ملقيناش واحد نقدر نضمن دقته. مفيش أي تبويب PPE هنا. الأشخاص + المنطقة + وضعية السقوط + الازدحام بس.',
      limTitle4: 'السقوط هنا هندسة، مش تعرّف على الحركة.',
      limBody4: '«وضعية سقوط» بتشتغل لما بوكس الشخص يبقى أعرض من طوله لمدة أطول من العتبة اللي انت ظابطها، وفي الجزء السفلي من الكادر. اللي بيقعد أو يركع أو ينام بقصد أو ينحني هيفعّلها. دي قاعدة قابلة للضبط، مش موديل سقوط مدرّب.',
      limTitle5: 'مفيش حاجة بتطلع من التاب.',
      limBody5: 'الفيديو بيتقرأ محليًا، ملفات الموديل متخزنة على نفس الموقع، والاستدلال بيشتغل بـ WebAssembly جوه المتصفح. مفيش رفع، مفيش API، مفيش طلبات خارجية وقت التشغيل.',
      footLeft: 'ديمو HORUS VISION — صفحة ستاتيك. الموديل: Ultralytics YOLOv8n (COCO) بصيغة ONNX، بيشتغل بـ onnxruntime-web. YOLOv8 مرخّص AGPL-3.0 من Ultralytics — راجع الترخيص قبل أي استخدام تجاري.',
      footRight: 'مفيش تحليلات ولا تتبع ولا كوكيز. كل عدّاد في الصفحة محسوب من الفيديو اللي حمّلته.',
      zoneHintDraw: 'اضغط على الفيديو تحط زوايا · {n} نقطة',
      zoneHintReady: 'المنطقة اتقفلت — {n} منطقة',
      zoneHintNone: '',
      tagZone: 'منطقة', tagFall: 'سقوط', tagCrowd: 'ازدحام',
      aZone: 'شخص #{id} جوه المنطقة لمدة {d} ث',
      aFall: 'شخص #{id} أفقي لمدة {d} ث',
      aCrowd: '{n} أشخاص في الكادر لمدة {d} ث',
      kAlertsSubFmt: 'منطقة {z} · سقوط {f} · ازدحام {c}',
      kPeakFmt: 'الأعلى {p}',
      sampleName: 'مقطع تجريبي',
      errVideo: 'الملف مش قادر يتشغل — جرّب MP4 (H.264) أو WebM',
      errModel: 'فشل تحميل الموديل — شوف الـ console',
    }
  };

  const MODELS = {
    fp32: { url: './yolov8n.onnx', label: 'yolov8n.onnx', size: '12.9 MB' },
    int8: { url: './yolov8n-int8.onnx', label: 'yolov8n-int8.onnx', size: '3.6 MB' }
  };

  const COOLDOWN = { zone: 8, fall: 6, crowd: 12 };

  /* ------------------------------------------------------------------ */
  /* state                                                               */
  /* ------------------------------------------------------------------ */
  const S = {
    lang: 'en',
    conf: 0.35, iou: 0.45, skip: 2,
    dwell: 2.0, fallHold: 0.8, fallRatio: 1.30, crowdN: 4, crowdHold: 2.0,
    rules: { zone: true, fall: true, crowd: true },
    filter: { zone: true, fall: true, crowd: true },
    zones: [], drawing: null,
    alerts: [], counts: { zone: 0, fall: 0, crowd: 0 },
    persons: 0, peak: 0, frames: 0, latency: 0, rate: 0,
    busy: false, tick: 0, lastVt: 0, crowdSince: null,
    modelKind: 'fp32', ready: false,
    videoName: '', videoDuration: 0, videoSize: '',
    procTimes: []
  };

  let session = null;
  let tracks = [];
  let nextTrackId = 1;
  const lastAlert = Object.create(null);

  const t = (k) => (I18N[S.lang] && I18N[S.lang][k]) || I18N.en[k] || k;
  const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] !== undefined ? o[k] : ''));

  /* ------------------------------------------------------------------ */
  /* dom                                                                 */
  /* ------------------------------------------------------------------ */
  const $ = (id) => document.getElementById(id);
  const els = {
    stage: $('stage'), video: $('video'), overlay: $('overlay'), dropzone: $('dropzone'),
    fileInput: $('fileInput'), sampleBtn: $('sampleBtn'), btnPick: $('btnPick'),
    btnPlay: $('btnPlay'), playIcon: $('playIcon'), seek: $('seek'), tcur: $('tcur'), ttot: $('ttot'),
    btnZone: $('btnZone'), btnFinish: $('btnFinish'), btnClearZones: $('btnClearZones'), btnReset: $('btnReset'),
    zoneHint: $('zoneHint'), statusText: $('statusText'),
    hudPeople: $('hudPeople'), hudFps: $('hudFps'), hudFrames: $('hudFrames'),
    kPeople: $('kPeople'), kPeopleSub: $('kPeopleSub'), kAlerts: $('kAlerts'), kAlertsSub: $('kAlertsSub'),
    kLatency: $('kLatency'), kRate: $('kRate'),
    alertBody: $('alertBody'), btnCsv: $('btnCsv'), btnJson: $('btnJson'),
    modelSelect: $('modelSelect'), modelPill: $('modelPill'),
    kvModel: $('kvModel'), kvSize: $('kvSize'), kvRuntime: $('kvRuntime'),
    langBtn: $('langBtn')
  };

  /* ------------------------------------------------------------------ */
  /* work canvas for preprocessing                                       */
  /* ------------------------------------------------------------------ */
  const SIZE = 640;
  const work = document.createElement('canvas');
  work.width = SIZE; work.height = SIZE;
  const wctx = work.getContext('2d', { willReadFrequently: true });

  /* ------------------------------------------------------------------ */
  /* helpers                                                             */
  /* ------------------------------------------------------------------ */
  function tc(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    const m = Math.floor(sec / 60);
    const s = sec - m * 60;
    return `${String(m).padStart(2, '0')}:${s.toFixed(1).padStart(4, '0')}`;
  }

  function setStatus(text, cls) {
    els.statusText.textContent = text;
    els.statusText.className = 'stage-status' + (cls ? ' ' + cls : '');
  }

  function iou(a, b) {
    const x1 = Math.max(a.x1, b.x1), y1 = Math.max(a.y1, b.y1);
    const x2 = Math.min(a.x2, b.x2), y2 = Math.min(a.y2, b.y2);
    const iw = x2 - x1, ih = y2 - y1;
    if (iw <= 0 || ih <= 0) return 0;
    const inter = iw * ih;
    const ua = (a.x2 - a.x1) * (a.y2 - a.y1) + (b.x2 - b.x1) * (b.y2 - b.y1) - inter;
    return ua > 0 ? inter / ua : 0;
  }

  function pointInPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  /* ------------------------------------------------------------------ */
  /* model                                                               */
  /* ------------------------------------------------------------------ */
  async function loadModel(kind) {
    const cfg = MODELS[kind] || MODELS.fp32;
    S.modelKind = kind;
    els.modelPill.textContent = kind === 'int8' ? 'YOLOv8n INT8' : 'YOLOv8n FP32';
    els.kvModel.textContent = cfg.label;
    els.kvSize.textContent = cfg.size;
    setStatus(t('statusLoading'), '');
    S.ready = false;
    try {
      if (typeof ort === 'undefined') throw new Error('onnxruntime-web not loaded');
      ort.env.wasm.wasmPaths = new URL('.', document.baseURI).href;
      ort.env.wasm.numThreads = 1;
      ort.env.wasm.proxy = false;
      ort.env.logLevel = 'error';
      session = await ort.InferenceSession.create(cfg.url, {
        executionProviders: ['wasm'],
        graphOptimizationLevel: 'all'
      });
      S.ready = true;
      setStatus(els.video.src ? t('statusPaused') : t('statusReady'), 'ok');
    } catch (err) {
      console.error('model load failed', err);
      session = null;
      setStatus(t('statusNoModel'), 'err');
    }
  }

  /* ------------------------------------------------------------------ */
  /* inference                                                           */
  /* ------------------------------------------------------------------ */
  async function detect() {
    const v = els.video;
    const vw = v.videoWidth, vh = v.videoHeight;
    if (!vw || !vh || !session) return;

    const scale = Math.min(SIZE / vw, SIZE / vh);
    const dw = Math.round(vw * scale), dh = Math.round(vh * scale);
    const dx = Math.floor((SIZE - dw) / 2), dy = Math.floor((SIZE - dh) / 2);

    wctx.fillStyle = '#000';
    wctx.fillRect(0, 0, SIZE, SIZE);
    wctx.drawImage(v, dx, dy, dw, dh);

    const px = wctx.getImageData(0, 0, SIZE, SIZE).data;
    const area = SIZE * SIZE;
    const f32 = new Float32Array(3 * area);
    for (let i = 0, p = 0; i < area; i++, p += 4) {
      f32[i] = px[p] / 255;
      f32[area + i] = px[p + 1] / 255;
      f32[2 * area + i] = px[p + 2] / 255;
    }

    const t0 = performance.now();
    const feeds = {};
    feeds[session.inputNames[0]] = new ort.Tensor('float32', f32, [1, 3, SIZE, SIZE]);
    const out = await session.run(feeds);
    const data = out[session.outputNames[0]].data;
    const latency = performance.now() - t0;

    // YOLOv8 export: [1, 84, 8400] -> 4 box values + 80 class scores per anchor
    const anchors = 8400;
    const dets = [];
    for (let i = 0; i < anchors; i++) {
      const score = data[4 * anchors + i];           // class 0 = person
      if (score < S.conf) continue;
      const cx = data[i], cy = data[anchors + i];
      const w = data[2 * anchors + i], h = data[3 * anchors + i];
      const x1 = (cx - w / 2 - dx) / scale;
      const y1 = (cy - h / 2 - dy) / scale;
      const x2 = (cx + w / 2 - dx) / scale;
      const y2 = (cy + h / 2 - dy) / scale;
      if (x2 - x1 < 10 || y2 - y1 < 20) continue;
      dets.push({
        x1: Math.max(0, x1), y1: Math.max(0, y1),
        x2: Math.min(vw, x2), y2: Math.min(vh, y2),
        score
      });
    }

    const kept = nms(dets, S.iou);
    S.latency = S.latency ? S.latency * 0.7 + latency * 0.3 : latency;
    S.frames++;
    S.procTimes.push(performance.now());
    const cutoff = performance.now() - 2000;
    while (S.procTimes.length && S.procTimes[0] < cutoff) S.procTimes.shift();
    S.rate = S.procTimes.length / 2;

    return kept;
  }

  function nms(dets, thr) {
    dets.sort((a, b) => b.score - a.score);
    const out = [];
    for (const d of dets) {
      let keep = true;
      for (const k of out) { if (iou(d, k) > thr) { keep = false; break; } }
      if (keep) out.push(d);
    }
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* tracking + events                                                   */
  /* ------------------------------------------------------------------ */
  function updateTracks(dets, vt) {
    const pairs = [];
    for (const tr of tracks) {
      const tw = tr.box.x2 - tr.box.x1, th = tr.box.y2 - tr.box.y1;
      const tcx = (tr.box.x1 + tr.box.x2) / 2, tcy = (tr.box.y1 + tr.box.y2) / 2;
      for (let j = 0; j < dets.length; j++) {
        const d = dets[j];
        const dw = d.x2 - d.x1, dh = d.y2 - d.y1;
        const dist = Math.hypot((d.x1 + d.x2) / 2 - tcx, (d.y1 + d.y2) / 2 - tcy);
        const reach = 0.7 * Math.max(tw, th, dw, dh);
        const prox = dist < reach ? 1 - dist / reach : 0;
        const score = iou(tr.box, d) + 0.45 * prox;
        if (score > 0.3) pairs.push([score, tr, j]);
      }
    }
    pairs.sort((a, b) => b[0] - a[0]);

    const usedT = new Set(), usedD = new Set();
    for (const [, tr, j] of pairs) {
      if (usedT.has(tr.id) || usedD.has(j)) continue;
      usedT.add(tr.id); usedD.add(j);
      tr.box = dets[j];
      tr.lastVt = vt;
      tr.hits++;
      tr.score = dets[j].score;
    }

    for (let j = 0; j < dets.length; j++) {
      if (usedD.has(j)) continue;
      tracks.push({
        id: nextTrackId++, box: dets[j], firstVt: vt, lastVt: vt, hits: 1,
        score: dets[j].score, inZone: Object.create(null), fallSince: null
      });
    }

    tracks = tracks.filter((tr) => vt - tr.lastVt < 2.0);
  }

  function pushAlert(type, trackId, extra, vt, conf) {
    const key = type + ':' + (trackId || 0);
    const prev = lastAlert[key];
    if (prev !== undefined && vt - prev < COOLDOWN[type]) return;
    if (prev !== undefined && vt < prev) lastAlert[key] = vt;
    lastAlert[key] = vt;

    S.counts[type]++;
    S.alerts.unshift({
      vt,
      wall: new Date().toISOString(),
      type,
      trackId: trackId || 0,
      conf: conf || 0,
      ...extra
    });
    if (S.alerts.length > 500) S.alerts.pop();
    renderAlerts();
  }

  function runEvents(vt, vh) {
    const now = vt;

    // zone intrusion
    if (S.rules.zone && S.zones.length) {
      for (const tr of tracks) {
        const fx = (tr.box.x1 + tr.box.x2) / 2;
        const fy = tr.box.y2;                    // feet
        let insideAny = false;
        for (const z of S.zones) {
          if (!pointInPoly(fx, fy, z.pts)) continue;
          insideAny = true;
          if (tr.inZone[z.id] === undefined) tr.inZone[z.id] = now;
          const held = now - tr.inZone[z.id];
          if (held >= S.dwell) {
            pushAlert('zone', tr.id, { dur: +held.toFixed(1), zone: z.name }, now, tr.score);
          }
        }
        for (const k of Object.keys(tr.inZone)) {
          const zid = Number(k);
          if (!S.zones.some((z) => z.id === zid) || !insideAny) delete tr.inZone[k];
        }
      }
    } else {
      for (const tr of tracks) tr.inZone = Object.create(null);
    }

    // fall-like posture: box wider than tall, held
    if (S.rules.fall) {
      for (const tr of tracks) {
        const w = tr.box.x2 - tr.box.x1, h = tr.box.y2 - tr.box.y1;
        const ratio = w / h;
        const lowEnough = tr.box.y2 > vh * 0.45;
        const ok = ratio >= S.fallRatio && lowEnough && now - tr.firstVt > 0.4;
        if (ok) {
          if (tr.fallSince === null) tr.fallSince = now;
          const held = now - tr.fallSince;
          if (held >= S.fallHold) {
            pushAlert('fall', tr.id, { dur: +held.toFixed(1), ratio: +ratio.toFixed(2) }, now, tr.score);
          }
        } else {
          tr.fallSince = null;
        }
      }
    }

    // crowding
    if (S.rules.crowd) {
      if (tracks.length >= S.crowdN) {
        if (S.crowdSince === null) S.crowdSince = now;
        const held = now - S.crowdSince;
        if (held >= S.crowdHold) {
          pushAlert('crowd', 0, { dur: +held.toFixed(1), persons: tracks.length }, now, 0);
        }
      } else {
        S.crowdSince = null;
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* overlay drawing                                                     */
  /* ------------------------------------------------------------------ */
  function layoutOverlay() {
    const v = els.video, c = els.overlay;
    if (!v.videoWidth || !v.clientWidth) return;
    const ar = v.videoWidth / v.videoHeight;
    let w = v.clientWidth, h = v.clientWidth / ar;
    if (h > v.clientHeight) { h = v.clientHeight; w = v.clientHeight * ar; }
    c.style.left = ((v.clientWidth - w) / 2) + 'px';
    c.style.top = ((v.clientHeight - h) / 2) + 'px';
    c.style.width = w + 'px';
    c.style.height = h + 'px';
    if (c.width !== v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight; }
  }

  function drawOverlay() {
    const c = els.overlay;
    if (!c.width) return;
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    ctx.clearRect(0, 0, W, H);
    const unit = Math.max(2, W / 640);
    const fs = Math.max(11, W / 52);

    // zones
    for (const z of S.zones) {
      ctx.beginPath();
      z.pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.closePath();
      ctx.fillStyle = 'rgba(243, 181, 68, 0.10)';
      ctx.fill();
      ctx.setLineDash([8 * unit, 5 * unit]);
      ctx.lineWidth = 1.6 * unit;
      ctx.strokeStyle = 'rgba(243, 181, 68, 0.85)';
      ctx.stroke();
      ctx.setLineDash([]);

    }

    // zone being drawn
    if (S.drawing && S.drawing.pts.length) {
      const pts = S.drawing.pts;
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.lineWidth = 1.6 * unit;
      ctx.strokeStyle = 'rgba(243, 181, 68, 0.9)';
      ctx.setLineDash([6 * unit, 4 * unit]);
      ctx.stroke();
      ctx.setLineDash([]);
      for (const p of pts) {
        ctx.beginPath();
        ctx.arc(p[0], p[1], 3.4 * unit, 0, Math.PI * 2);
        ctx.fillStyle = '#f3b544';
        ctx.fill();
      }
    }

    // person boxes (labels only on the biggest boxes so dense scenes stay readable)
    const labelled = new Set(
      tracks.slice().sort((a, b) => (b.box.x2 - b.box.x1) * (b.box.y2 - b.box.y1) - (a.box.x2 - a.box.x1) * (a.box.y2 - a.box.y1))
        .slice(0, 12)
        .filter((tr) => tr.box.y2 - tr.box.y1 > H * 0.045)
        .map((tr) => tr.id)
    );
    const placed = [];
    for (const tr of tracks) {
      const b = tr.box;
      const w = b.x2 - b.x1, h = b.y2 - b.y1;
      const inZone = Object.keys(tr.inZone).length > 0;
      const falling = tr.fallSince !== null && (S.lastVt - tr.fallSince) >= S.fallHold * 0.6;
      const color = falling ? '#ff4d5e' : inZone ? '#f3b544' : '#22d3ee';

      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8 * unit;
      const L = Math.min(w, h) * 0.28;
      // corner brackets
      const corners = [
        [b.x1, b.y1, 1, 1], [b.x2, b.y1, -1, 1],
        [b.x1, b.y2, 1, -1], [b.x2, b.y2, -1, -1]
      ];
      for (const [x, y, sx, sy] of corners) {
        ctx.beginPath();
        ctx.moveTo(x + sx * L, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + sy * L);
        ctx.stroke();
      }
      // faint full rect
      ctx.globalAlpha = 0.16;
      ctx.strokeRect(b.x1, b.y1, w, h);
      ctx.globalAlpha = 1;

      // label chip
      if (!labelled.has(tr.id)) {
        if (falling) {
          ctx.font = `700 ${fs * 0.95}px ui-monospace, monospace`;
          ctx.fillStyle = '#ff4d5e';
          ctx.fillText('FALL?', b.x1, Math.min(b.y2 + fs * 1.3, H - 4));
        }
        continue;
      }
      const label = `#${tr.id} ${(b.score * 100).toFixed(0)}%`;
      ctx.font = `600 ${fs}px ui-monospace, monospace`;
      const tw = ctx.measureText(label).width;
      const pad = 4 * unit;
      const ly = Math.max(b.y1 - fs - pad * 2, 0);
      const lw = tw + pad * 2, lh = fs + pad * 2;
      const lx = Math.min(b.x1, W - lw - unit);
      const clash = placed.some((r) => !(lx + lw < r.x || lx > r.x + r.w || ly + lh < r.y || ly > r.y + r.h));
      if (!clash) {
        placed.push({ x: lx, y: ly, w: lw, h: lh });
        ctx.fillStyle = color;
        ctx.fillRect(lx, ly, lw, lh);
        ctx.fillStyle = '#04121a';
        ctx.fillText(label, lx + pad, ly + fs + pad * 0.6);
      }

      if (falling) {
        ctx.font = `700 ${fs * 0.95}px ui-monospace, monospace`;
        ctx.fillStyle = '#ff4d5e';
        ctx.fillText('FALL?', b.x1, Math.min(b.y2 + fs * 1.3, H - 4));
      }
    }

    // zone captions on top so they stay readable in a crowd
    ctx.font = `600 ${fs * 0.85}px ui-monospace, monospace`;
    for (const z of S.zones) {
      const top = z.pts.reduce((m, p) => Math.min(m, p[1]), Infinity);
      const left = z.pts.reduce((m, p) => Math.min(m, p[0]), Infinity);
      const txt = 'DANGER ZONE';
      const tw = ctx.measureText(txt).width;
      const bh = fs * 0.85 + 8 * unit;
      const bx = Math.min(left + 6 * unit, W - tw - 14 * unit);
      const by = Math.max(top + 6 * unit, bh);
      ctx.fillStyle = 'rgba(12, 8, 2, 0.78)';
      ctx.fillRect(bx, by - bh + 4 * unit, tw + 12 * unit, bh);
      ctx.fillStyle = '#f3b544';
      ctx.fillText(txt, bx + 6 * unit, by);
    }
  }

  /* ------------------------------------------------------------------ */
  /* render                                                              */
  /* ------------------------------------------------------------------ */
  function renderKpis() {
    els.kPeople.textContent = S.persons;
    els.kPeopleSub.textContent = fmt(t('kPeakFmt'), { p: S.peak });
    els.kAlerts.textContent = S.counts.zone + S.counts.fall + S.counts.crowd;
    els.kAlertsSub.textContent = fmt(t('kAlertsSubFmt'), { z: S.counts.zone, f: S.counts.fall, c: S.counts.crowd });
    els.kLatency.innerHTML = (S.latency ? S.latency.toFixed(0) : '—') + '<small>ms</small>';
    els.kRate.innerHTML = (S.rate ? S.rate.toFixed(1) : '0') + '<small>fps</small>';
    els.hudPeople.textContent = S.persons;
    els.hudFps.textContent = S.latency ? S.latency.toFixed(0) + 'ms' : '—';
    els.hudFrames.textContent = S.frames;
  }

  function alertDetail(a) {
    if (a.type === 'zone') return fmt(t('aZone'), { id: a.trackId, d: a.dur });
    if (a.type === 'fall') return fmt(t('aFall'), { id: a.trackId, d: a.dur });
    return fmt(t('aCrowd'), { n: a.persons, d: a.dur });
  }

  function renderAlerts() {
    const rows = S.alerts.filter((a) => S.filter[a.type]).slice(0, 200);
    if (!rows.length) {
      els.alertBody.innerHTML = `<tr><td colspan="4" class="alert-empty">${t('alertsEmpty')}</td></tr>`;
      return;
    }
    const html = rows.map((a) => `
      <tr>
        <td class="t-mon">${tc(a.vt)}</td>
        <td><span class="tag ${a.type}">${t('tag' + a.type[0].toUpperCase() + a.type.slice(1))}</span></td>
        <td class="alert-detail">${alertDetail(a)}</td>
        <td class="t-mon">${a.conf ? (a.conf * 100).toFixed(0) + '%' : '—'}</td>
      </tr>`).join('');
    els.alertBody.innerHTML = html;
  }

  /* ------------------------------------------------------------------ */
  /* main loop                                                           */
  /* ------------------------------------------------------------------ */
  async function loop() {
    requestAnimationFrame(loop);
    const v = els.video;

    if (v.videoWidth) {
      layoutOverlay();
      const vt = v.currentTime;
      if (Math.abs(vt - S.lastVt) > 0.6) {          // seek / jump
        for (const tr of tracks) { tr.inZone = Object.create(null); tr.fallSince = null; }
        S.crowdSince = null;
      }
      S.lastVt = vt;

      S.tick++;
      if (!S.busy && !v.paused && S.ready && S.tick % S.skip === 0) {
        S.busy = true;
        try {
          const dets = await detect();
          if (dets) {
            updateTracks(dets, vt);
            S.persons = tracks.length;
            S.peak = Math.max(S.peak, S.persons);
            runEvents(vt, v.videoHeight);
            renderKpis();
          }
        } catch (err) {
          console.error('inference error', err);
        } finally {
          S.busy = false;
        }
      }
      drawOverlay();
      els.tcur.textContent = tc(vt);
      if (document.activeElement !== els.seek) {
        els.seek.value = String(Math.round((vt / (v.duration || 1)) * 1000));
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* video handling                                                      */
  /* ------------------------------------------------------------------ */
  function resetSession() {
    tracks = []; nextTrackId = 1;
    for (const k of Object.keys(lastAlert)) delete lastAlert[k];
    S.alerts = []; S.counts = { zone: 0, fall: 0, crowd: 0 };
    S.persons = 0; S.peak = 0; S.frames = 0; S.latency = 0; S.rate = 0;
    S.crowdSince = null; S.procTimes = []; S.lastVt = 0;
    renderAlerts(); renderKpis();
    const ctx = els.overlay.getContext('2d');
    ctx.clearRect(0, 0, els.overlay.width, els.overlay.height);
  }

  function attachVideo(src, name) {
    const v = els.video;
    v.src = src;
    v.load();
    S.videoName = name || '';
    els.dropzone.classList.add('hidden');
    els.stage.classList.add('has-video');
    resetSession();
    v.play().catch(() => {});
  }

  function loadFile(file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    attachVideo(url, file.name);
  }

  /* ------------------------------------------------------------------ */
  /* export                                                              */
  /* ------------------------------------------------------------------ */
  function download(name, text, mime) {
    const blob = new Blob([text], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function stamp() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
  }

  function buildCsv() {
    const head = 'video_time_s,video_timecode,event,detail,confidence,track_id';
    const rows = S.alerts.slice().reverse().map((a) => {
      const detail = alertDetail(a).replace(/"/g, '""');
      return [a.vt.toFixed(2), tc(a.vt), a.type, `"${detail}"`, a.conf ? a.conf.toFixed(3) : '', a.trackId].join(',');
    });
    return head + '\n' + rows.join('\n');
  }

  function exportCsv() {
    download(`horus-vision-alerts-${stamp()}.csv`, buildCsv(), 'text/csv;charset=utf-8');
  }

  function buildJson() {
    const v = els.video;
    const report = {
      app: 'HORUS VISION — on-device video analytics demo',
      generated_at: new Date().toISOString(),
      video: {
        name: S.videoName || '(sample clip)',
        duration_s: +(v.duration || 0).toFixed(2),
        width: v.videoWidth, height: v.videoHeight
      },
      model: {
        file: MODELS[S.modelKind].label,
        size: MODELS[S.modelKind].size,
        input: '1x3x640x640',
        class_used: 'person (COCO class 0)',
        runtime: 'onnxruntime-web, wasm, 1 thread'
      },
      config: {
        confidence: S.conf, nms_iou: S.iou, process_every_n_frames: S.skip,
        zone_dwell_s: S.dwell, fall_hold_s: S.fallHold, fall_aspect_ratio: S.fallRatio,
        crowd_people: S.crowdN, crowd_hold_s: S.crowdHold,
        rules: { ...S.rules }, zones: S.zones.length
      },
      summary: {
        alerts_total: S.alerts.length,
        by_type: { ...S.counts },
        peak_people: S.peak,
        frames_analysed: S.frames,
        avg_inference_ms: +S.latency.toFixed(1)
      },
      alerts: S.alerts.slice().reverse().map((a) => ({
        video_time_s: +a.vt.toFixed(2),
        video_timecode: tc(a.vt),
        wall_clock: a.wall,
        type: a.type,
        track_id: a.trackId,
        duration_s: a.dur,
        confidence: a.conf ? +a.conf.toFixed(3) : null,
        text: alertDetail(a)
      })),
      disclaimer:
        'Demo output from a general-purpose COCO person detector. No accuracy figures are claimed; ' +
        'these detections were not validated against ground truth. Fall-like posture is a box-geometry ' +
        'heuristic and PPE detection is not included in this build.'
    };
    return JSON.stringify(report, null, 2);
  }

  function exportJson() {
    download(`horus-vision-report-${stamp()}.json`, buildJson(), 'application/json');
  }

  /* ------------------------------------------------------------------ */
  /* i18n apply                                                          */
  /* ------------------------------------------------------------------ */
  function applyLang() {
    const dict = I18N[S.lang];
    document.documentElement.lang = S.lang;
    document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
    els.langBtn.textContent = S.lang === 'ar' ? 'English' : 'العربية';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const str = dict[key];
      if (!str) return;
      if (el.children.length === 0) {
        el.textContent = str;
      } else {
        const tn = Array.from(el.childNodes).filter((n) => n.nodeType === 3);
        if (tn.length) tn[tn.length - 1].nodeValue = str;
      }
    });
    renderAlerts();
    renderKpis();
    updateZoneHint();
  }

  function updateZoneHint() {
    if (S.drawing) {
      els.zoneHint.textContent = fmt(t('zoneHintDraw'), { n: S.drawing.pts.length });
    } else if (S.zones.length) {
      els.zoneHint.textContent = fmt(t('zoneHintReady'), { n: S.zones.length });
    } else {
      els.zoneHint.textContent = '';
    }
    els.btnFinish.disabled = !(S.drawing && S.drawing.pts.length >= 3);
    els.btnClearZones.disabled = !S.zones.length;
  }

  /* ------------------------------------------------------------------ */
  /* events                                                              */
  /* ------------------------------------------------------------------ */
  els.btnPick.addEventListener('click', () => els.fileInput.click());
  els.dropzone.addEventListener('click', (e) => {
    if (e.target === els.sampleBtn) return;
    els.fileInput.click();
  });
  els.sampleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    attachVideo('./sample.mp4', 'sample.mp4');
  });
  els.fileInput.addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) loadFile(f);
  });

  ['dragenter', 'dragover'].forEach((ev) =>
    els.stage.addEventListener(ev, (e) => { e.preventDefault(); els.dropzone.classList.add('hot'); }));
  ['dragleave', 'drop'].forEach((ev) =>
    els.stage.addEventListener(ev, (e) => { e.preventDefault(); els.dropzone.classList.remove('hot'); }));
  els.stage.addEventListener('drop', (e) => {
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) loadFile(f);
  });

  els.btnPlay.addEventListener('click', () => {
    const v = els.video;
    if (!v.src) { els.fileInput.click(); return; }
    if (v.paused) v.play().catch(() => {}); else v.pause();
  });

  els.video.addEventListener('play', () => {
    els.playIcon.innerHTML = '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>';
    setStatus(t('statusRunning'), 'ok');
  });
  els.video.addEventListener('pause', () => {
    els.playIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
    if (els.video.currentTime > 0) setStatus(t('statusPaused'), '');
  });
  els.video.addEventListener('error', () => setStatus(t('errVideo'), 'err'));
  els.video.addEventListener('loadedmetadata', () => {
    els.ttot.textContent = tc(els.video.duration);
    els.stage.classList.add('has-video');
    els.dropzone.classList.add('hidden');
    S.videoDuration = els.video.duration;
    layoutOverlay();
    renderKpis();
  });

  els.seek.addEventListener('input', () => {
    const v = els.video;
    if (v.duration) v.currentTime = (Number(els.seek.value) / 1000) * v.duration;
  });

  window.addEventListener('resize', layoutOverlay);
  document.addEventListener('fullscreenchange', () => setTimeout(layoutOverlay, 60));

  // zone drawing
  els.btnZone.addEventListener('click', () => {
    if (!els.video.videoWidth) return;
    S.drawing = { pts: [] };
    els.stage.classList.add('drawing');
    els.btnZone.textContent = t('btnZone');
    updateZoneHint();
  });
  els.btnFinish.addEventListener('click', () => {
    if (!S.drawing || S.drawing.pts.length < 3) return;
    S.zones.push({ id: Date.now(), name: 'zone-' + (S.zones.length + 1), pts: S.drawing.pts });
    S.drawing = null;
    els.stage.classList.remove('drawing');
    updateZoneHint();
  });
  els.btnClearZones.addEventListener('click', () => {
    S.zones = []; S.drawing = null;
    els.stage.classList.remove('drawing');
    for (const tr of tracks) tr.inZone = Object.create(null);
    updateZoneHint();
  });
  els.overlay.addEventListener('click', (e) => {
    if (!S.drawing) return;
    const r = els.overlay.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * els.video.videoWidth;
    const y = ((e.clientY - r.top) / r.height) * els.video.videoHeight;
    S.drawing.pts.push([x, y]);
    updateZoneHint();
  });

  els.btnReset.addEventListener('click', () => {
    resetSession();
    if (els.video.src) { els.video.currentTime = 0; }
    updateZoneHint();
  });

  // settings
  const bindRange = (id, key, fmtFn, after) => {
    const el = $(id), out = $(id + 'Val');
    const upd = () => {
      const v = Number(el.value);
      S[key] = v;
      if (out) out.textContent = fmtFn ? fmtFn(v) : v;
      if (after) after(v);
    };
    el.addEventListener('input', upd);
    upd();
  };
  bindRange('conf', 'conf', (v) => v.toFixed(2));
  bindRange('iou', 'iou', (v) => v.toFixed(2));
  bindRange('skip', 'skip', (v) => String(v));
  bindRange('dwell', 'dwell', (v) => v.toFixed(1));
  bindRange('fallMs', 'fallHold', (v) => v.toFixed(1));
  bindRange('fallRatio', 'fallRatio', (v) => v.toFixed(2));
  bindRange('crowdN', 'crowdN', (v) => String(v));
  bindRange('crowdMs', 'crowdHold', (v) => v.toFixed(1));

  $('ruleZone').addEventListener('change', (e) => { S.rules.zone = e.target.checked; });
  $('ruleFall').addEventListener('change', (e) => { S.rules.fall = e.target.checked; });
  $('ruleCrowd').addEventListener('change', (e) => { S.rules.crowd = e.target.checked; });

  els.modelSelect.addEventListener('change', (e) => loadModel(e.target.value));

  document.querySelectorAll('.chip[data-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const type = chip.dataset.filter;
      S.filter[type] = !S.filter[type];
      chip.setAttribute('aria-pressed', String(S.filter[type]));
      renderAlerts();
    });
  });

  els.btnCsv.addEventListener('click', exportCsv);
  els.btnJson.addEventListener('click', exportJson);
  els.langBtn.addEventListener('click', () => { S.lang = S.lang === 'en' ? 'ar' : 'en'; applyLang(); });

  /* ------------------------------------------------------------------ */
  /* boot                                                                */
  /* ------------------------------------------------------------------ */
  applyLang();
  updateZoneHint();
  renderKpis();
  loadModel('fp32');
  requestAnimationFrame(loop);

  // small hook so the page can be inspected from the console during calibration
  window.__hv = { state: S, tracks: () => tracks, buildCsv, buildJson, loadModel };
})();
