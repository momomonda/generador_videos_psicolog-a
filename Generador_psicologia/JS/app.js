const canvas = document.getElementById('psychCanvas');
const ctx = canvas.getContext('2d');
const jsonInput = document.getElementById('jsonInput');
const channelHandleInput = document.getElementById('channelHandle');
const ctaInput = document.getElementById('ctaInput');
const secondsInput = document.getElementById('secondsInput');
const btnPreview = document.getElementById('btnPreview');
const btnStartBatch = document.getElementById('btnStartBatch');
const batchCounter = document.getElementById('batchCounter');
const batchPercent = document.getElementById('batchPercent');
const batchProgressBar = document.getElementById('batchProgressBar');
const recBadge = document.getElementById('recBadge');

let isBatchRunning = false;
let sharedAudioCtx = null;
let sharedDest = null;

let currentItem = {
  etiqueta: "PSICOLOGÍA OSCURA #1",
  titulo: "EFECTO CAMALEÓN",
  dato: "Si alguien imita tus gestos o tu postura mientras hablan, es una señal subconsciente de que le agradas."
};
let startTime = performance.now();

function obtenerLista() {
  try {
    const data = JSON.parse(jsonInput.value.trim());
    if (!Array.isArray(data) || data.length === 0) return null;
    return data;
  } catch (e) {
    return null;
  }
}

// Partículas doradas de lujo
const goldDust = Array.from({ length: 36 }, () => ({
  x: Math.random() * 1920,
  y: Math.random() * 1080,
  r: 2.5 + Math.random() * 7,
  speed: 0.25 + Math.random() * 0.8,
  alpha: 0.1 + Math.random() * 0.22
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  if (!text) return;
  const words = text.split(' ');
  let line = '';
  const lines = [];
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && n > 0) {
      lines.push(line.trim());
      line = words[n] + ' ';
    } else {
      line = testLine;
    }
  }
  lines.push(line.trim());
  const totalHeight = lines.length * lineHeight;
  let startY = y - totalHeight / 2 + lineHeight / 2;
  lines.forEach((l, idx) => {
    ctx.fillText(l, x, startY + idx * lineHeight);
  });
}

function renderLoop(now) {
  const duracionSeg = Math.max(6, Number(secondsInput.value) || 9);
  const elapsed = ((now - startTime) / 1000) % duracionSeg;

  // Fondo negro lujo con sutil halo dorado
  const grad = ctx.createRadialGradient(960, 540, 100, 960, 540, 1180);
  grad.addColorStop(0, '#14110a');
  grad.addColorStop(0.65, '#070708');
  grad.addColorStop(1, '#020203');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1920, 1080);

  // Polvo dorado flotante
  goldDust.forEach(p => {
    p.y -= p.speed;
    if (p.y < -20) p.y = 1100;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(212, 175, 55, ${p.alpha})`;
    ctx.fill();
  });

  // Marco doble minimalista dorado
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.42)';
  ctx.lineWidth = 3;
  roundRect(ctx, 55, 55, 1810, 970, 26);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.15)';
  ctx.lineWidth = 2;
  roundRect(ctx, 74, 74, 1772, 932, 20);
  ctx.stroke();

  // Etiqueta superior (ej. PSICOLOGÍA OSCURA #1)
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#d4af37';
  ctx.font = '800 30px sans-serif';
  ctx.fillText((currentItem.etiqueta || 'PSICOLOGÍA OSCURA #1').toUpperCase(), 125, 135);

  // Marca arriba derecha
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(248, 250, 252, 0.65)';
  ctx.font = '700 30px sans-serif';
  ctx.fillText(channelHandleInput.value || '@MenteMaestraTV', 1795, 135);

  // Título principal en dorado
  ctx.textAlign = 'center';
  ctx.fillStyle = '#d4af37';
  ctx.font = '900 58px sans-serif';
  ctx.fillText((currentItem.titulo || '').toUpperCase(), 960, 255);

  // Ornamento dorado bajo el título
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(660, 315);
  ctx.lineTo(1260, 315);
  ctx.stroke();

  // Aparición progresiva frase por frase (0.3s hasta el 72% del video)
  const datoCompleto = currentItem.dato || '';
  const tFinEscritura = duracionSeg * 0.72;
  const progresoTexto = Math.min(1, Math.max(0, (elapsed - 0.3) / (tFinEscritura - 0.3)));
  const textoVisible = datoCompleto.slice(0, Math.floor(datoCompleto.length * progresoTexto));

  // Tarjeta sutil oscura para el texto principal
  ctx.fillStyle = 'rgba(212, 175, 55, 0.05)';
  roundRect(ctx, 170, 385, 1580, 390, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Texto blanco nítido
  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 50px sans-serif';
  wrapText(ctx, textoVisible, 960, 580, 1440, 70);

  // Barra de progreso dorada
  const progresoTotal = Math.min(1, elapsed / duracionSeg);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  roundRect(ctx, 360, 855, 1200, 10, 5);
  ctx.fill();

  ctx.fillStyle = '#d4af37';
  roundRect(ctx, 360, 855, Math.max(10, 1200 * progresoTotal), 10, 5);
  ctx.fill();

  // Llamado a la acción final para guardar el video
  const ctaAlpha = elapsed >= tFinEscritura ? 1 : 0.45;
  ctx.fillStyle = `rgba(253, 230, 138, ${ctaAlpha})`;
  ctx.font = '700 34px sans-serif';
  ctx.fillText(ctaInput.value || 'Guarda este video antes de olvidarlo 🔖✨', 960, 935);

  requestAnimationFrame(renderLoop);
}
requestAnimationFrame(renderLoop);

function asegurarAudioContext() {
  if (!sharedAudioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    sharedAudioCtx = new AudioCtx();
    sharedDest = sharedAudioCtx.createMediaStreamDestination();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume();
  }
}

// Pulsos armónicos suaves sincronizados con la escritura
function programarAudioPsicologia(duracionSeg) {
  asegurarAudioContext();
  const now = sharedAudioCtx.currentTime;
  const totalPulsos = Math.floor(duracionSeg * 2.2);

  for (let i = 0; i < totalPulsos; i++) {
    const t = now + i * 0.45;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(i % 2 === 0 ? 220 : 277.18, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(0.09, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(gain);
    gain.connect(sharedDest);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  // Acorde elegante al finalizar la revelación del dato
  const tCierre = now + duracionSeg * 0.72;
  [220, 277.18, 329.63, 440].forEach((freq) => {
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, tCierre);
    gain.gain.setValueAtTime(0.001, tCierre);
    gain.gain.exponentialRampToValueAtTime(0.11, tCierre + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, tCierre + 1.9);
    osc.connect(gain);
    gain.connect(sharedDest);
    osc.start(tCierre);
    osc.stop(tCierre + 2.0);
  });
}

btnPreview.addEventListener('click', () => {
  const lista = obtenerLista();
  if (!lista) return alert('Revisa el formato JSON.');
  currentItem = lista[0];
  startTime = performance.now();
});

function grabarVideoIndividual(item, duracionSeg) {
  return new Promise((resolve) => {
    currentItem = item;
    startTime = performance.now();
    programarAudioPsicologia(duracionSeg);

    const videoStream = canvas.captureStream(30);
    const combined = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...sharedDest.stream.getAudioTracks()
    ]);

    const mimeType = MediaRecorder.isTypeSupported('video/mp4') ? 'video/mp4' : 'video/webm';
    const extension = mimeType === 'video/mp4' ? 'mp4' : 'webm';

    const recorder = new MediaRecorder(combined, {
      mimeType: mimeType,
      videoBitsPerSecond: 5000000
    });

    const chunks = [];
    let finalizado = false;

    const terminarGrabacion = () => {
      if (finalizado) return;
      finalizado = true;
      resolve({ blob: new Blob(chunks, { type: mimeType }), extension });
    };

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = terminarGrabacion;
    recorder.onerror = terminarGrabacion;
    recorder.start(1000);

    setTimeout(() => {
      if (recorder.state !== 'inactive') {
        try { recorder.stop(); } catch (e) { terminarGrabacion(); }
      }
    }, duracionSeg * 1000);

    setTimeout(terminarGrabacion, (duracionSeg + 1.5) * 1000);
  });
}

btnStartBatch.addEventListener('click', async () => {
  if (isBatchRunning) return;
  const lista = obtenerLista();
  if (!lista) return alert('Error en el JSON. Verifica comas y comillas.');

  asegurarAudioContext();

  isBatchRunning = true;
  btnStartBatch.disabled = true;
  btnPreview.disabled = true;
  recBadge.classList.remove('hidden');

  const duracionSeg = Math.max(6, Number(secondsInput.value) || 9);
  const zip = new JSZip();

  for (let i = 0; i < lista.length; i++) {
    const porcentaje = Math.round((i / lista.length) * 100);
    batchCounter.textContent = `Grabando ${i + 1} de ${lista.length}...`;
    batchPercent.textContent = `${porcentaje}%`;
    batchProgressBar.style.width = `${porcentaje}%`;

    const { blob, extension } = await grabarVideoIndividual(lista[i], duracionSeg);
    const nombreLimpio = (lista[i].titulo || `Psicologia_${i + 1}`).replace(/[^a-zA-Z0-9]/g, '_');
    zip.file(`Psicologia_${i + 1}_${nombreLimpio}.${extension}`, blob);

    await new Promise(r => setTimeout(r, 250));
  }

  batchCounter.textContent = 'Empaquetando ZIP...';
  batchPercent.textContent = '99%';
  batchProgressBar.style.width = '99%';

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Lote_Psicologia_${lista.length}_Videos.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  batchCounter.textContent = `¡Listo! ZIP con ${lista.length} videos descargado`;
  batchPercent.textContent = '100%';
  batchProgressBar.style.width = '100%';
  isBatchRunning = false;
  btnStartBatch.disabled = false;
  btnPreview.disabled = false;
  recBadge.classList.add('hidden');
});
