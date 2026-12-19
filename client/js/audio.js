// Короткие записи фоли. Подробные источники — в CREDITS.md.
// В сеть ходим один раз, воспроизведение не ждёт загрузки или декодирования.
const clips = ['gong', 'sweep', 'cleave', 'cut0', 'cut1', 'finish',
  'victory', 'defeat', 'step0', 'step1'];
const samples = new Map();
const playing = new Set();
let context, master;
let enabled = true;
try { enabled = localStorage.getItem('arena-sound') !== 'off'; } catch {}

// Для входящего игрока между нажатием «Войти» и первым счётом всего 200 мс.
// Получаем короткую запись заранее, контекст открываем только после жеста.
async function download(name) {
  try {
    const response = await fetch('assets/audio/' + name + '.mp3');
    if (response.ok) return await response.arrayBuffer();
  } catch { /* Отсутствие одного файла не должно мешать бою. */ }
}

const firstTick = enabled ? download('knock') : null;
let tickReady;
let generation = 0;

async function load(name, data = download(name)) {
  const bytes = await data;
  if (!bytes) return;
  try {
    samples.set(name, await context.decodeAudioData(bytes));
  } catch { /* Браузер не смог декодировать запись. */ }
}

export function unlock() {
  if (!enabled) return;
  if (!context) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      context = new Audio({latencyHint: 'interactive'});
      master = context.createGain();
      master.gain.value = 0.8;
      master.connect(context.destination);
    } catch { return; }
    tickReady = load('knock', firstTick ?? undefined);
    for (const name of clips) load(name);
  }
  if (context.state !== 'running') context.resume().catch(() => {});
}

export function stopSounds() {
  generation++;
  for (const voice of playing) voice.stop();
  playing.clear();
}

export function bindSound(button) {
  function sync() {
    button.setAttribute('aria-pressed', String(enabled));
    button.title = enabled ? 'Выключить звук' : 'Включить звук';
    button.setAttribute('aria-label', button.title);
  }
  sync();
  button.addEventListener('click', () => {
    enabled = !enabled;
    if (enabled) unlock(); else stopSounds();
    try { localStorage.setItem('arena-sound', enabled ? 'on' : 'off'); } catch {}
    sync();
  });
}

function play(name, volume, speed=1, pan=0) {
  const buffer = samples.get(name);
  if (!enabled || !buffer || context.state !== 'running' || document.hidden) return;
  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  source.playbackRate.value = speed;
  gain.gain.value = volume;
  source.connect(gain);
  if (pan && context.createStereoPanner) {
    const node = context.createStereoPanner();
    node.pan.value = pan;
    gain.connect(node).connect(master);
  } else gain.connect(master);
  source.onended = () => playing.delete(source);
  playing.add(source);
  source.start();
}

const vary = () => .96 + Math.random()*.08;
export const sfx = {
  async count() {
    if (!enabled || !tickReady) return;
    const round = generation;
    const deadline = performance.now() + 180;
    await tickReady;
    if (round === generation && performance.now() < deadline) play('knock', .54);
  },
  go() { play('gong', .48); },
  whoosh(i, pan) { play(i ? 'cleave' : 'sweep', .68, vary(), pan); },
  step(i, pan) { play(i ? 'step1' : 'step0', .16, vary(), pan); },
  hit(i, ko, pan) { play(ko ? 'finish' : 'cut' + i, 1, ko ? 1 : vary(), pan); },
  result(win) { play(win ? 'victory' : 'defeat', .53); },
};
