// Точка входа: связывает сеть, ввод, рендер и экраны.

import { WS_URL } from './config.js';
import { Net } from './net.js';
import { Input } from './input.js';
import { Game } from './game.js';
import { bindReplay } from './replay.js';
import { ui } from './ui.js';
import { sfx, unlock, bindSound, stopSounds } from './audio.js';

const net = new Net();
const input = new Input();
const game = new Game(document.getElementById('game'));
const replay = bindReplay();

let myIdx = -1;
let inMatch = false;
let opponentGone = false;
let arena = 0;
let round = 0;
let opponentReady = false;
let resultTimer;
const countdown = [];
function cancelCues() {
  replay.reset();
  countdown.splice(0).forEach(clearTimeout);
  clearTimeout(resultTimer);
  stopSounds();
}
function firstArena(code) {
  // Оба клиента выбирают одну сцену. В реванше открывается вторая.
  arena = code.charCodeAt(3) % 2;
}

ui.init();
ui.show('screen-menu');

input.onAnyGesture = unlock;
document.addEventListener('keydown', unlock, { capture: true });
document.addEventListener('touchend', unlock, { passive: true });
bindSound(document.getElementById('btn-sound'));
game.onReady = () => {
  ui.hideScreens();
  ui.setHud(true);
};
game.onHit = ({ victim, hp: left, ko }) => {
  ui.setHp(victim, left);
  if (ko) ui.announce('Нокаут', 1130);
};
game.onCooldown = (cd, total) => input.updateCooldown(cd, total);

/* ---------- полноэкранный режим ---------- */

const fsBtn = document.getElementById('btn-fs');
const docEl = document.documentElement;
const fsSupported = docEl.requestFullscreen || docEl.webkitRequestFullscreen;

if (!fsSupported) {
  fsBtn.classList.add('hidden'); // iPhone Safari не умеет Fullscreen API
} else {
  const inFullscreen = () => document.fullscreenElement || document.webkitFullscreenElement;
  fsBtn.addEventListener('click', async () => {
    try {
      if (!inFullscreen()) {
        await (docEl.requestFullscreen ? docEl.requestFullscreen() : docEl.webkitRequestFullscreen());
        // на Android в полном экране можно зафиксировать альбомную ориентацию
        if (screen.orientation && screen.orientation.lock) {
          await screen.orientation.lock('landscape').catch(() => {});
        }
      } else {
        await (document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen());
      }
    } catch { /* пользователь отклонил или API недоступно */ }
  });
  const syncIcon = () => {
    fsBtn.setAttribute('aria-pressed', String(!!inFullscreen()));
    fsBtn.title = inFullscreen() ? 'Выйти из полноэкранного режима' : 'Во весь экран';
    fsBtn.setAttribute('aria-label', fsBtn.title);
  };
  document.addEventListener('fullscreenchange', syncIcon);
  document.addEventListener('webkitfullscreenchange', syncIcon);
}

/* ---------- подключение ---------- */

let connected = false;
async function ensureConnected() {
  if (connected) return true;
  try {
    await net.connect(WS_URL);
    connected = true;
    return true;
  } catch {
    ui.menuError('Не удалось подключиться к серверу (' + WS_URL + ')');
    return false;
  }
}

net.onDisconnect = () => {
  connected = false;
  cancelCues();
  inMatch = false;
  game.stop();
  input.setEnabled(false);
  ui.setHud(false);
  ui.showMessage('Связь потеряна', 'Соединение с сервером прервано. Проверьте сеть и попробуйте снова.');
};

/* ---------- действия из меню ---------- */

ui.onCreate = async () => {
  if (!(await ensureConnected())) return;
  net.send({ t: 'create' });
};

ui.onJoin = async (code) => {
  if (!(await ensureConnected())) return;
  firstArena(code);
  net.send({ t: 'join', code });
};

ui.onRematch = () => {
  if (opponentGone) return;
  net.send({ t: 'rematch' });
  ui.overStatus('Ждём соперника…', true);
};

/* ---------- ввод ---------- */

input.onDir = (dir) => {
  net.send({ t: 'move', dir });
  game.setMyDir(dir);
};

input.onAttack = () => {
  if (!inMatch) return;
  net.send({ t: 'attack' });
  game.noteAttackSent();
};

/* ---------- сообщения сервера ---------- */

net.on('created', (msg) => {
  myIdx = msg.idx;
  firstArena(msg.code);
  ui.showWaiting(msg.code, msg.lan);
});

net.on('joined', (msg) => {
  myIdx = msg.idx;
});

net.on('err', (msg) => {
  ui.show('screen-menu');
  ui.menuError(msg.msg);
});

net.on('countdown', (msg) => {
  // старт матча (или реванша)
  cancelCues();
  round++;
  opponentReady = false;
  inMatch = true;
  opponentGone = false;
  ui.setYou(myIdx);
  ui.resetHp();
  game.startMatch(myIdx, arena);
  input.setEnabled(false); // движение включится по «БОЙ!»

  const steps = Math.floor(msg.ms / 1000);
  for (let i = 0; i < steps; i++) {
    countdown.push(setTimeout(() => {
      ui.announce(String(steps - i));
      sfx.count();
    }, msg.ms - (steps - i) * 1000));
  }
});

net.on('state', (msg) => {
  game.onState(msg);
  ui.setPing(net.ping);
});

net.on('ev', (msg) => {
  game.onEvent(msg);
  if (msg.k === 'go') {
    ui.announce('Бой', 640);
    sfx.go();
    input.setEnabled(true);
  }
});

net.on('over', (msg) => {
  inMatch = false;
  input.setEnabled(false);
  ui.setControls(false);
  const win = msg.winner === myIdx;
  // Даём обоим бойцам закончить движение, затем останавливаем рендер.
  resultTimer = setTimeout(() => {
    game.stop();
    ui.setHud(false);
    const canReplay = game.replay.ready && typeof HTMLDialogElement !== 'undefined';
    ui.showOver(msg, myIdx, arena, round, canReplay);
    if (canReplay) replay.load(game.replay, msg.winner);
    arena = 1 - arena;
    sfx.result(win);
    if (opponentGone) ui.overStatus('Соперник покинул матч', true);
    else if (opponentReady) ui.overStatus('Соперник готов к реваншу!');
  }, 1500);
});

net.on('rematchWait', () => {
  opponentReady = true;
  ui.overStatus('Соперник готов к реваншу!');
});

net.on('left', () => {
  opponentGone = true;
  if (inMatch) {
    cancelCues();
    inMatch = false;
    input.setEnabled(false);
    game.stop();
    ui.setHud(false);
    ui.showMessage('Соперник отключился', 'Противник покинул матч. Создайте новую комнату, чтобы сыграть ещё.');
  } else {
    ui.overStatus('Соперник покинул матч', true);
  }
});
