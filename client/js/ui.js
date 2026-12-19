// Экранные состояния и HUD: меню, ожидание, отсчёт, итог, сообщения.

const $ = (id) => document.getElementById(id);

const screens = ['screen-menu', 'screen-wait', 'screen-over', 'screen-msg'];

export const ui = {
  onCreate: null,
  onJoin: null,
  onRematch: null,

  init() {
    $('btn-create').addEventListener('click', () => this.onCreate && this.onCreate());
    $('btn-join').addEventListener('click', () => this._join());
    $('input-code').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this._join();
    });
    $('input-code').addEventListener('input', (e) => {
      e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    });
    $('btn-cancel').addEventListener('click', () => location.reload());
    $('btn-menu').addEventListener('click', () => location.reload());
    $('btn-msg-menu').addEventListener('click', () => location.reload());
    $('btn-rematch').addEventListener('click', () => this.onRematch && this.onRematch());
    $('room-code').addEventListener('click', async () => {
      const code = $('room-code').textContent;
      try {
        await navigator.clipboard.writeText(code);
        $('copy-note').textContent = 'Код скопирован';
      } catch {
        $('copy-note').textContent = 'Передайте сопернику код ' + code;
      }
    });
  },

  _join() {
    const code = $('input-code').value.trim();
    if (code.length < 4) return this.menuError('Введите код комнаты из 4 символов');
    this.onJoin && this.onJoin(code);
  },

  show(id) {
    clearTimeout(this._annT);
    $('announce').classList.add('hidden');
    document.body.classList.remove('in-game');
    for (const s of screens) $(s).classList.toggle('hidden', s !== id);
  },
  hideScreens() {
    document.body.classList.add('in-game');
    for (const s of screens) $(s).classList.add('hidden');
  },

  menuError(text) {
    const el = $('menu-error');
    el.textContent = text;
    el.classList.remove('hidden');
  },

  showWaiting(code, lanUrls) {
    $('room-code').textContent = code;
    const urlEl = $('wait-url');
    const local = ['127.0.0.1','localhost'].includes(location.hostname) && lanUrls?.length;
    urlEl.textContent = local
      ? 'Адреса для второго игрока в вашей сети\n' + lanUrls.join('\n')
      : 'Сопернику нужно открыть ' + location.origin + ' и ввести код комнаты.';
    this.show('screen-wait');
  },

  setYou(myIdx) {
    for (const [i, name] of ['Ронин','Они-Маска'].entries()) {
      const el = $('name-' + i);
      el.textContent = name;
      if (i === myIdx) {
        const you = document.createElement('span');
        you.className = 'you';
        you.textContent = 'Вы';
        el.append(you);
      }
    }
  },

  setHud(visible) {
    $('hud').classList.toggle('hidden', !visible);
    $('controls').classList.toggle('hidden', !visible);
  },

  setControls(visible) {
    $('controls').classList.toggle('hidden', !visible);
  },

  setHp(idx, hp) {
    const segs = $('hp-' + idx).querySelectorAll('.hp-seg');
    segs.forEach((seg, i) => seg.classList.toggle('lost', i >= hp));
  },

  resetHp() {
    this.setHp(0, 2);
    this.setHp(1, 2);
  },

  setPing(ms) {
    $('ping').textContent = ms > 0 ? ms + ' мс' : '— мс';
  },

  announce(text, holdMs = 700) {
    const el = $('announce');
    el.textContent = text;
    el.classList.toggle('ko', text === 'Нокаут');
    el.classList.remove('hidden', 'pop');
    void el.offsetWidth; // перезапуск CSS-анимации
    el.classList.add('pop');
    clearTimeout(this._annT);
    this._annT = setTimeout(() => el.classList.add('hidden'), holdMs);
  },

  showOver({ winner, durationMs, hits, attacks }, myIdx, arena, round, canReplay) {
    const win = winner === myIdx;
    const two = n => String(n).padStart(2, '0');
    const seconds = Math.floor(durationMs / 1000);
    $('over-title').textContent = win ? 'ПОБЕДА' : 'ПОРАЖЕНИЕ';
    $('screen-over').classList.toggle('lose', !win);
    $('over-arena').textContent = arena ? 'Лунный причал' : 'Горный перевал';
    $('over-round').textContent = 'Дуэль ' + two(round);
    $('over-time').textContent = two(Math.floor(seconds / 60)) + ':' + two(seconds % 60);
    $('over-score').setAttribute('aria-label', 'Ронин ' + hits[0] + ', Они-Маска ' + hits[1]);
    for (const i of [0, 1]) {
      $('player-' + i).classList.toggle('local', i === myIdx);
      $('over-score').querySelectorAll('span')[i].textContent = hits[i];
      $('attacks').querySelectorAll('b')[i].textContent = attacks[i];
      $('accuracy').querySelectorAll('b')[i].textContent = attacks[i]
        ? Math.round(hits[i] * 100 / attacks[i]) + '%' : '—';
    }
    $('btn-replay').classList.toggle('hidden', !canReplay);
    $('over-status').textContent = '';
    $('btn-rematch').disabled = false;
    this.show('screen-over');
  },

  overStatus(text, disableRematch = false) {
    $('over-status').textContent = text;
    if (disableRematch) $('btn-rematch').disabled = true;
  },

  showMessage(title, text) {
    $('msg-title').textContent = title;
    $('msg-text').textContent = text;
    this.show('screen-msg');
  },
};
