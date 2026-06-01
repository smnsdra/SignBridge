/**
 * Spell Your Name - Reuses realtime alphabet camera flow and /predict endpoint.
 */

const API_URL = window.location.protocol === 'file:' ? 'http://127.0.0.1:5000/predict' : '/predict';
console.log('Spell prediction endpoint:', API_URL);
console.log('spell.js loaded');
const FRAME_INTERVAL = 900; // ms between predictions, same as realtime_alphabet.html
const CONFIDENCE_THRESHOLD = 0.6;
const STABILITY_FRAMES_REQUIRED = 5;

let cameraStream = null;
let sessionActive = false;
let predictIntervalId = null;
let currentCandidate = null;
let stableFrames = 0;
let lastAppendedLetter = null;
let spelledText = '';

function initSpellSection() {
  console.log('initSpellSection called');
  console.log('Start button found:', !!document.getElementById('spell-start-camera'));
  const startBtn = document.getElementById('spell-start-camera');
  const stopBtn = document.getElementById('spell-stop-camera');
  const copyBtn = document.getElementById('spell-copy-output');
  const clearBtn = document.getElementById('spell-clear-output');
  const undoBtn = document.getElementById('spell-undo-letter');

  if (startBtn) startBtn.addEventListener('click', startSpellCamera);
  if (stopBtn) stopBtn.addEventListener('click', stopSpellCamera);
  if (copyBtn) copyBtn.addEventListener('click', copySpelledText);
  if (clearBtn) clearBtn.addEventListener('click', clearSpelledText);
  if (undoBtn) undoBtn.addEventListener('click', undoSpelledLetter);

  updateSpellOutput();
}

async function initCamera() {
  if (cameraStream) {
    return;
  }

  const video = document.getElementById('spell-camera-video');
  if (!video) {
    console.error('Spell camera video element not found');
    return;
  }

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user' },
      audio: false
    });
    video.srcObject = cameraStream;
    await video.play();

    setSpellCameraStatus('Camera ready');
    setSpellStatus('Ready');
  } catch (error) {
    console.error('Camera error:', error);
    setSpellCameraStatus('Camera permission required');
    setSpellStatus('Camera Error');
  }
}

function stopCamera() {
  if (!cameraStream) return;
  cameraStream.getTracks().forEach(track => track.stop());
  cameraStream = null;

  const video = document.getElementById('spell-camera-video');
  if (video) {
    video.srcObject = null;
  }
}

async function startSpellCamera() {
  console.log('startSpellCamera called');
  if (sessionActive) return;

  await initCamera();
  if (!cameraStream) {
    return;
  }

  const startBtn = document.getElementById('spell-start-camera');
  const stopBtn = document.getElementById('spell-stop-camera');

  if (startBtn) startBtn.disabled = true;
  if (stopBtn) stopBtn.disabled = false;

  sessionActive = true;
  setSpellStatus('Session started');
  setSpellCameraStatus('Detecting letters...');

  requestPrediction();
  predictIntervalId = setInterval(requestPrediction, FRAME_INTERVAL);
}

function stopSpellCamera() {
  if (!sessionActive) return;

  sessionActive = false;
  if (predictIntervalId) {
    clearInterval(predictIntervalId);
    predictIntervalId = null;
  }

  stopCamera();

  const startBtn = document.getElementById('spell-start-camera');
  const stopBtn = document.getElementById('spell-stop-camera');
  if (startBtn) startBtn.disabled = false;
  if (stopBtn) stopBtn.disabled = true;

  setSpellStatus('Ready');
  setSpellCameraStatus('Camera stopped');
  currentCandidate = null;
  stableFrames = 0;
}

function updateSpellOutput() {
  const outputEl = document.getElementById('spell-output');
  if (outputEl) {
    outputEl.textContent = spelledText || '_';
  }
}

function setSpellStatus(message) {
  const statusEl = document.getElementById('spell-status');
  if (statusEl) {
    statusEl.textContent = message;
  }
}

function setSpellCameraStatus(message) {
  const cameraStatusEl = document.getElementById('spell-camera-status');
  if (cameraStatusEl) {
    cameraStatusEl.textContent = message;
  }
}

function updateConfidenceDisplay(letter, confidence) {
  const displayEl = document.getElementById('spell-confidence-display');
  const letterEl = document.getElementById('spell-current-letter');
  const confidenceEl = document.getElementById('spell-confidence');
  const statsEl = document.getElementById('spell-stats');

  if (letterEl) letterEl.textContent = letter || '-';
  if (confidenceEl) confidenceEl.textContent = `${Math.round(confidence * 100)}%`;
  if (displayEl) {
    displayEl.style.display = letter && letter !== '-' ? 'block' : 'none';
  }
  if (statsEl) {
    statsEl.style.display = letter && letter !== '-' ? 'block' : 'none';
  }
}

function showOutputGlow() {
  const outputEl = document.getElementById('spell-output');
  if (!outputEl) return;
  outputEl.style.animation = 'none';
  setTimeout(() => {
    outputEl.style.animation = 'pulse-glow 0.6s ease-out';
  }, 10);
}

function handlePrediction(label, confidence) {
  const normalizedLabel = label?.toUpperCase() || '-';
  const isLetter = normalizedLabel !== '-' && normalizedLabel !== '';

  updateConfidenceDisplay(isLetter ? normalizedLabel : '-', confidence);

  if (isLetter && confidence >= CONFIDENCE_THRESHOLD) {
    if (currentCandidate === normalizedLabel) {
      stableFrames += 1;
    } else {
      currentCandidate = normalizedLabel;
      stableFrames = 1;
    }

    setSpellCameraStatus(`Holding ${normalizedLabel}: ${stableFrames}/${STABILITY_FRAMES_REQUIRED}`);

    if (stableFrames >= STABILITY_FRAMES_REQUIRED) {
      if (lastAppendedLetter !== normalizedLabel) {
        spelledText += normalizedLabel;
        lastAppendedLetter = normalizedLabel;
        updateSpellOutput();
        setSpellStatus(`Detected: ${normalizedLabel}`);
        showOutputGlow();
      } else {
        setSpellStatus(`Holding: ${normalizedLabel}`);
      }
    } else {
      setSpellStatus(`Stabilizing: ${normalizedLabel}`);
    }
  } else {
    currentCandidate = null;
    stableFrames = 0;

    if (isLetter) {
      setSpellStatus('Try again');
      setSpellCameraStatus(`Low confidence: ${Math.round(confidence * 100)}%`);
    } else {
      setSpellStatus('Waiting for a letter');
      setSpellCameraStatus('Hold a letter clearly in view');
    }
  }
}

async function captureFrame() {
  if (!cameraStream) return null;

  const video = document.getElementById('spell-camera-video');
  if (!video || video.readyState < 2) {
    return null;
  }

  const canvas = document.createElement('canvas');
  const width = video.videoWidth || 640;
  const height = video.videoHeight || 480;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.translate(width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, width, height);

  return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.8));
}

async function requestPrediction() {
  if (!sessionActive) return;

  const blob = await captureFrame();
  if (!blob) {
    return;
  }

  const formData = new FormData();
  formData.append('image', blob, 'frame.jpg');

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Prediction request failed');
    }

    const data = await response.json();
    handlePrediction(data.label, Number(data.confidence) || 0);
  } catch (error) {
    console.error('Prediction error:', error);
    setSpellStatus('Prediction server unavailable');
    setSpellCameraStatus('Prediction failed');
  }
}

async function copySpelledText() {
  try {
    if (!spelledText) return;
    await navigator.clipboard.writeText(spelledText);

    const copyBtn = document.getElementById('spell-copy-output');
    if (!copyBtn) return;
    const originalText = copyBtn.innerHTML;
    copyBtn.innerHTML = '<i class="bi bi-check"></i> Copied!';
    setTimeout(() => {
      copyBtn.innerHTML = originalText;
    }, 2000);
  } catch (error) {
    console.error('Error copying text:', error);
    alert('Could not copy text');
  }
}

function clearSpelledText() {
  spelledText = '';
  lastAppendedLetter = null;
  currentCandidate = null;
  stableFrames = 0;
  updateSpellOutput();
  updateConfidenceDisplay('-', 0);
  setSpellStatus('Cleared');
  setSpellCameraStatus('Ready to sign');
}

function undoSpelledLetter() {
  if (!spelledText) return;
  spelledText = spelledText.slice(0, -1);
  lastAppendedLetter = spelledText.slice(-1) || null;
  updateSpellOutput();
  setSpellStatus('Undo performed');
}

function addSpellStyles() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes pulse-glow {
      0% {
        text-shadow: 0 0 20px var(--accent-color);
        transform: scale(1);
      }
      50% {
        transform: scale(1.05);
      }
      100% {
        text-shadow: 0 0 0 var(--accent-color);
        transform: scale(1);
      }
    }

    .spelled-text {
      transition: color 0.3s ease;
    }

    .spelled-text.glow {
      animation: pulse-glow 0.6s ease-out;
    }
  `;
  document.head.appendChild(style);
}

document.addEventListener('DOMContentLoaded', () => {
  console.log('DOMContentLoaded fired');
  addSpellStyles();
  initSpellSection();
  updateSpellOutput();
});

window.addEventListener('beforeunload', () => {
  if (sessionActive) {
    stopSpellCamera();
  }
});
