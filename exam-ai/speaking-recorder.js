const MAX_BYTES = 2_000_000;
const MAX_SECONDS = 300;
const FORMATS = {
  webm: 'audio/webm', m4a: 'audio/mp4', mp4: 'audio/mp4', ogg: 'audio/ogg',
  oga: 'audio/ogg', mp3: 'audio/mp3', wav: 'audio/wav'
};
const ALIASES = {
  'audio/mpeg': 'audio/mp3', 'audio/x-m4a': 'audio/mp4', 'audio/m4a': 'audio/mp4',
  'audio/x-wav': 'audio/wav', 'application/ogg': 'audio/ogg'
};
const MIME_TYPES = ['audio/webm;codecs=opus', 'audio/mp4;codecs=mp4a.40.2',
  'audio/ogg;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg'];

function mimeOf(file) {
  const type = file.type.toLowerCase().split(';')[0];
  return ALIASES[type] || (Object.values(FORMATS).includes(type) ? type :
    FORMATS[(file.name || '').split('.').pop().toLowerCase()]);
}

function micError(error) {
  return {
    NotAllowedError: 'Mikrofon ruxsati berilmadi. Brauzerda ushbu saytga mikrofon ruxsatini bering.',
    NotFoundError: 'Mikrofon topilmadi. Mikrofonni ulang yoki audio fayl tanlang.',
    NotReadableError: 'Mikrofonni ochib bo‘lmadi. Uni ishlatayotgan boshqa dasturni yoping va qayta urining.',
    SecurityError: 'Brauzer mikrofonni blokladi. Saytni HTTPS orqali brauzerda oching.'
  }[error.name] || 'Mikrofon ochilmadi. Audio fayl tanlashingiz mumkin.';
}

export const recorderMarkup = `
<div class="recorder-heading"><strong>Diktofon</strong><time id="mic-clock" aria-label="Yozuv davomiyligi">0:00</time></div>
<div class="recorder-meter" aria-hidden="true">${'<i></i>'.repeat(24)}</div>
<div class="actions recorder-actions">
  <button type="button" id="mic-start">Yozishni boshlash</button>
  <button type="button" id="mic-pause" class="secondary" hidden>Pauza</button>
  <button type="button" id="mic-stop" class="secondary" hidden>To‘xtatish</button>
  <button type="button" id="mic-clear" class="secondary" hidden>O‘chirish</button>
  <a id="mic-download" hidden>Audioni yuklab olish</a>
</div>
<p id="mic-status" role="status">Javobingizni yozing yoki audio fayl tanlang.</p>
<audio id="mic-preview" aria-label="Javobni qayta tinglash" preload="metadata" controls hidden></audio>
<label for="mic-upload">Audio fayl · 2 MB gacha</label>
<input type="file" id="mic-upload" accept="audio/webm,audio/mp4,audio/ogg,audio/mpeg,audio/wav,.m4a,.mp3,.wav,.ogg,.webm,.mp4">
<label class="recorder-consent"><input id="mic-consent" type="checkbox"> Ovozimni baholash uchun AI xizmatiga yuborishga roziman</label>`;

export function speakingRecorder(panel, onChange) {
  const el = id => panel.querySelector('#mic-' + id);
  const start = el('start'), pause = el('pause'), stop = el('stop'), clear = el('clear');
  const status = el('status'), clock = el('clock'), preview = el('preview'), download = el('download');
  const upload = el('upload'), consent = el('consent'), bars = [...panel.querySelectorAll('.recorder-meter i')];
  const idleMessage = status.textContent;
  let state = 'idle', current, draft, url, locked = false, disposed = false;
  let elapsed = 0, startedAt = 0, tickId, message = '';
  let context, analyser, samples, meterValues = bars.map(() => 0);

  const release = stream => stream?.getTracks().forEach(track => track.stop());
  const busy = () => state !== 'idle';
  const seconds = () => (elapsed + (startedAt ? performance.now() - startedAt : 0)) / 1000;
  const showClock = value => {
    const total = Math.floor(value);
    clock.textContent = Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
  };
  const drawMeter = () => {
    let level = 0;
    if (analyser && state === 'recording') {
      analyser.getByteTimeDomainData(samples);
      level = Math.min(1, Math.sqrt(samples.reduce((sum, sample) => sum + ((sample - 128) / 128) ** 2, 0) / samples.length) * 6);
    }
    meterValues = [...meterValues.slice(1), level];
    bars.forEach((bar, i) => bar.style.setProperty('--level', 0.12 + meterValues[i] * 0.88));
  };
  function sync() {
    panel.dataset.state = state;
    start.disabled = locked || busy();
    start.textContent = draft ? 'Qayta yozish' : 'Yozishni boshlash';
    stop.hidden = !busy() || state === 'finishing';
    stop.textContent = state === 'requesting' ? 'Bekor qilish' : 'To‘xtatish';
    pause.hidden = !['recording','paused'].includes(state);
    pause.textContent = state === 'paused' ? 'Davom ettirish' : 'Pauza';
    clear.hidden = preview.hidden = download.hidden = !draft || busy();
    clear.disabled = locked;
    upload.disabled = locked || busy();
    consent.disabled = locked;
    onChange();
  }
  function closeMeter() {
    clearInterval(tickId);
    void context?.close().catch(() => {});
    context = analyser = samples = undefined;
    meterValues = bars.map(() => 0);
    drawMeter();
  }
  function setDraft(next) {
    preview.pause();
    preview.removeAttribute('src');
    preview.load();
    if (url) URL.revokeObjectURL(url);
    draft = next;
    url = draft ? URL.createObjectURL(draft.file) : undefined;
    consent.checked = false;
    upload.value = '';
    preview.hidden = download.hidden = !draft;
    if (draft) {
      preview.src = download.href = url;
      const extension = Object.keys(FORMATS).find(ext => FORMATS[ext] === draft.mime);
      download.download = 'exam-ai-speaking.' + extension;
    } else download.removeAttribute('href');
    showClock(draft?.seconds || 0);
  }
  function finish(reason) {
    if (!current || state === 'finishing') return;
    message = reason;
    if (state === 'requesting') {
      current = undefined;
      state = 'idle';
      closeMeter();
      showClock(draft?.seconds || 0);
      status.textContent = draft ? 'Oldingi audio saqlandi.' : idleMessage;
      sync();
      return;
    }
    elapsed = seconds() * 1000;
    startedAt = 0;
    state = 'finishing';
    status.textContent = 'Yozuv tayyorlanmoqda…';
    closeMeter();
    sync();
    if (current.recorder.state !== 'inactive') current.recorder.stop();
    release(current.stream);
  }
  function makeRecorder(source) {
    for (const mimeType of MIME_TYPES.filter(type => MediaRecorder.isTypeSupported(type))) {
      try { return new MediaRecorder(source, {mimeType, audioBitsPerSecond: 44_000}); }
      catch { /* Try another supported container. */ }
    }
    return new MediaRecorder(source, {audioBitsPerSecond: 44_000});
  }
  start.onclick = async () => {
    if (busy() || locked) return;
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      status.textContent = 'Bu brauzerda mikrofonli yozuv mavjud emas. Saytni Chrome yoki Safari’da oching yoki audio fayl tanlang.';
      return;
    }
    preview.pause();
    const recording = {chunks: [], bytes: 0};
    current = recording;
    state = 'requesting';
    status.textContent = 'Mikrofonga ruxsat kutilmoqda…';
    sync();
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (Audio) {
        try {
          context = new Audio();
          void context.resume().catch(() => {});
        } catch { /* Recording can proceed without a level meter. */ }
      }
      const source = await navigator.mediaDevices.getUserMedia({audio: {
        channelCount: {ideal: 1}, echoCancellation: true, noiseSuppression: true, autoGainControl: true
      }});
      if (current !== recording) { release(source); return; }
      recording.stream = source;
      const recorder = recording.recorder = makeRecorder(source);
      if (context) {
        try {
          analyser = context.createAnalyser();
          analyser.fftSize = 512;
          samples = new Uint8Array(analyser.fftSize);
          context.createMediaStreamSource(source).connect(analyser);
        } catch { analyser = undefined; }
      }
      recorder.ondataavailable = ({data}) => {
        if (current !== recording || !data.size) return;
        recording.chunks.push(data);
        recording.bytes += data.size;
        if (recording.bytes >= 1_900_000) finish('Audio hajmi chegarasiga yetildi.');
      };
      recorder.onstop = () => {
        release(source);
        if (current !== recording) return;
        const duration = seconds();
        const file = new Blob(recording.chunks, {type: recorder.mimeType || recording.chunks[0]?.type});
        const mime = mimeOf(file);
        current = undefined;
        startedAt = elapsed = 0;
        state = 'idle';
        closeMeter();
        if (file.size && mime) {
          setDraft({file, mime, seconds: duration});
          status.textContent = file.size > MAX_BYTES
            ? 'Audio 2 MB dan oshdi. Uni yuklab oling yoki qisqaroq javob yozing.'
            : [message, 'Audio tayyor. Yuborishdan oldin eshitib ko‘ring.'].filter(Boolean).join(' ');
        } else {
          status.textContent = draft ? 'Yangi yozuv olinmadi. Oldingi audio saqlandi.' : 'Audio olinmadi. Qayta urinib ko‘ring.';
          showClock(draft?.seconds || 0);
        }
        sync();
      };
      recorder.onerror = () => finish('Yozuv vaqtida mikrofon xatosi yuz berdi.');
      for (const track of source.getAudioTracks()) {
        track.addEventListener('ended', () => {
          if (current === recording) finish('Mikrofon uzildi.');
        }, {once: true});
      }
      message = '';
      elapsed = 0;
      recorder.start(500);
      startedAt = performance.now();
      state = 'recording';
      showClock(0);
      status.textContent = 'Ovoz yozilmoqda…';
      tickId = setInterval(() => {
        drawMeter();
        if (state !== 'recording') return;
        const duration = seconds();
        showClock(Math.min(duration, MAX_SECONDS));
        if (duration >= MAX_SECONDS) finish('5 daqiqalik yozuv chegarasiga yetildi.');
      }, 75);
      sync();
    } catch (error) {
      if (current !== recording) return;
      release(recording.stream);
      current = undefined;
      state = 'idle';
      closeMeter();
      status.textContent = micError(error);
      sync();
    }
  };
  stop.onclick = () => finish();
  pause.onclick = () => {
    try {
      if (state === 'recording') {
        current.recorder.pause();
        elapsed = seconds() * 1000;
        startedAt = 0;
        state = 'paused';
        status.textContent = 'Yozuv pauzada.';
      } else if (state === 'paused') {
        current.recorder.resume();
        startedAt = performance.now();
        state = 'recording';
        status.textContent = 'Ovoz yozilmoqda…';
      }
      sync();
    } catch { finish('Yozuv to‘xtadi.'); }
  };
  clear.onclick = () => { setDraft(); status.textContent = idleMessage; sync(); };
  upload.onchange = () => {
    const file = upload.files[0];
    if (!file) return;
    const mime = mimeOf(file);
    if (!file.size || file.size > MAX_BYTES || !mime) {
      upload.value = '';
      status.textContent = '2 MB gacha bo‘lgan WebM, M4A, OGG, MP3 yoki WAV fayl tanlang.';
      return;
    }
    setDraft({file, mime});
    status.textContent = 'Audio fayl tayyor. Yuborishdan oldin eshitib ko‘ring.';
    sync();
  };
  preview.onerror = () => {
    if (draft && preview.error) status.textContent = 'Brauzer bu audioni ijro eta olmadi. Boshqa format tanlashingiz mumkin.';
  };
  const background = () => {
    if (document.hidden && busy()) finish('Ilova fon rejimiga o‘tdi.');
  };
  const exit = () => { if (busy()) finish(); };
  const unload = event => {
    if (!draft && !busy()) return;
    event.preventDefault();
    event.returnValue = '';
  };
  document.addEventListener('visibilitychange', background);
  window.addEventListener('pagehide', exit);
  window.addEventListener('beforeunload', unload);
  sync();
  return {
    busy, stop: finish,
    snapshot: () => draft ? {...draft, consent: consent.checked} : undefined,
    restore(saved) {
      setDraft(saved);
      consent.checked = saved?.consent === true;
      status.textContent = saved ? 'Oldingi audio tiklandi.' : idleMessage;
      sync();
    },
    lock(value) { locked = value; sync(); },
    async payload() {
      const selected = draft;
      if (!selected) return {};
      if (!consent.checked) throw Error('Ovozni yuborishga rozilik bering.');
      if (selected.file.size > MAX_BYTES) throw Error('Audio 2 MB dan oshmasin.');
      const audio = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1]);
        reader.onerror = () => reject(Error('Audio faylni o‘qib bo‘lmadi.'));
        reader.readAsDataURL(selected.file);
      });
      return {audio, mime: selected.mime, consent: true};
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      const recording = current;
      current = undefined;
      if (recording?.recorder && recording.recorder.state !== 'inactive') recording.recorder.stop();
      release(recording?.stream);
      closeMeter();
      setDraft();
      document.removeEventListener('visibilitychange', background);
      window.removeEventListener('pagehide', exit);
      window.removeEventListener('beforeunload', unload);
    }
  };
}
