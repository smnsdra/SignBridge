document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('text-to-sign-input');
  const button = document.getElementById('text-to-sign-btn');
  const video = document.getElementById('text-to-sign-video');
  const outputText = document.getElementById('text-to-sign-output');

  if (!button || !input || !video || !outputText) {
    return;
  }

  const VIDEO_FOLDER = 'assets/videos/words_combinations';
  const WORD_GAP_MS = 400;
  let isPlaying = false;

  function normalizeWord(word) {
    return word.trim().toLowerCase();
  }

  function getClipPath(word) {
    return `${VIDEO_FOLDER}/${encodeURIComponent(word)}.mp4`;
  }

  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async function waitForVideoLoaded(videoEl) {
    if (videoEl.readyState >= 3) {
      return true;
    }

    return new Promise(resolve => {
      const onLoaded = () => {
        cleanup();
        resolve(true);
      };

      const onError = () => {
        cleanup();
        resolve(false);
      };

      function cleanup() {
        videoEl.removeEventListener('loadeddata', onLoaded);
        videoEl.removeEventListener('error', onError);
      }

      videoEl.addEventListener('loadeddata', onLoaded);
      videoEl.addEventListener('error', onError);
    });
  }

  async function playClip(src) {
    return new Promise(async resolve => {
      let finished = false;

      const cleanup = () => {
        video.removeEventListener('ended', onEnded);
        video.removeEventListener('error', onError);
      };

      const onEnded = () => {
        if (finished) return;
        finished = true;
        cleanup();
        resolve({status: 'ended'});
      };

      const onError = () => {
        if (finished) return;
        finished = true;
        cleanup();
        resolve({status: 'error'});
      };

      video.pause();
      video.removeAttribute('src');
      video.load();
      video.src = src;
      video.preload = 'auto';
      video.load();

      video.addEventListener('ended', onEnded);
      video.addEventListener('error', onError);

      const loadedOk = await waitForVideoLoaded(video);

      if (!loadedOk) {
        cleanup();
        resolve({status: 'error'});
        return;
      }

      try {
        await video.play();
      } catch (err) {
        cleanup();
        resolve({status: 'error'});
      }
    });
  }

  async function playSentence(sentence) {
    const words = sentence
      .trim()
      .split(/\s+/)
      .map(normalizeWord)
      .filter(Boolean);

    if (words.length === 0) {
      outputText.textContent = 'Enter a sentence to translate.';
      return;
    }

    isPlaying = true;
    button.disabled = true;
    outputText.textContent = sentence;

    for (let i = 0; i < words.length; i += 1) {
      const word = words[i];
      const src = getClipPath(word);
      outputText.textContent = `Playing: ${word}`;

      const result = await playClip(src);
      if (result.status === 'error') {
        console.warn(`Text-to-sign: missing or unavailable clip for '${word}' (${src})`);
        continue;
      }

      if (i < words.length - 1) {
        await delay(WORD_GAP_MS);
      }
    }

    outputText.textContent = sentence;
    isPlaying = false;
    button.disabled = false;
  }

  button.addEventListener('click', () => {
    if (isPlaying) {
      return;
    }
    playSentence(input.value);
  });
});
