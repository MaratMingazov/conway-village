// Quiet background music behind the ♪ button. Nothing is downloaded until it is turned on.
const TRACK = './music/peaceful-days.mp3';
const VOLUME = .35;
const FADE = 1.5; // seconds
const KEY = 'conway-village.music';

export function createMusic() {
  const button = document.querySelector('#music');
  let on = false, context, volume, loading, sleep;

  // browsers allow sound only after a click or a key press, so all this waits for the first one
  function load() {
    context ??= new AudioContext();
    if (!volume) {
      volume = context.createGain();
      volume.gain.value = 0;
      volume.connect(context.destination);
    }
    loading ??= fetch(TRACK)
      .then(response => {
        if (!response.ok) throw new Error(`${TRACK}: ${response.status}`);
        return response.arrayBuffer();
      })
      .then(data => context.decodeAudioData(data))
      .then(buffer => {
        const source = new AudioBufferSourceNode(context, { buffer, loop: true });
        source.connect(volume);
        source.start();
      });
    return loading;
  }

  function fadeTo(level) {
    const { gain } = volume, now = context.currentTime;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(level, now, FADE / 4);
  }

  // the sound sleeps when it is off or the tab is hidden
  function rest() {
    if (on && !document.hidden) context.resume();
    else context.suspend();
  }

  function show() {
    button.setAttribute('aria-pressed', on);
  }

  async function set(value) {
    on = value;
    show();
    clearTimeout(sleep);
    if (!on) {
      fadeTo(0);
      sleep = setTimeout(rest, FADE * 1000);
      return;
    }
    try {
      const ready = load();
      rest();
      await ready;
      if (on) fadeTo(VOLUME);
    } catch (error) { // no network: the next press tries again
      console.warn('Music did not load', error);
      loading = null;
      on = false;
      show();
    }
  }

  button.onclick = () => {
    set(!on);
    remember(on);
  };
  document.addEventListener('visibilitychange', () => { if (context) rest(); });

  // turned on last time: it comes back with the first click or key press
  if (remembered()) {
    const wake = e => {
      if (navigator.userActivation?.isActive === false) return; // Esc, for one, does not allow sound
      removeEventListener('pointerup', wake);
      removeEventListener('keydown', wake);
      if (!on && !button.contains(e.target)) set(true); // the button turns it on by itself
    };
    addEventListener('pointerup', wake);
    addEventListener('keydown', wake);
  }
}

// the storage may be closed, for example in a private window: then the choice is just not kept
function remember(on) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch {}
}
function remembered() {
  try { return localStorage.getItem(KEY) === 'on'; } catch { return false; }
}
