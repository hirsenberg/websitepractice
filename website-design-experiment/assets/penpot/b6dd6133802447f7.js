(() => {
  'use strict';
  const loader = document.querySelector('#boot');
  const message = document.querySelector('#boot-message');
  const progress = document.querySelector('#boot-progress');
  const start = document.querySelector('#boot-start');
  const retry = document.querySelector('#boot-retry');
  const board = document.querySelector('#artboard');
  let generation = 0;
  let ready = false;
  let controller;
  let preparedGame;
  const RUNTIME = 'assets/penpot/227d76dcfe490f99.js';
  function runtime(signal, attempt) {
    if (window.MEMO_GAME) return Promise.resolve(window.MEMO_GAME);
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = RUNTIME; script.dataset.bootAttempt = String(attempt);
      const abort = () => { script.remove(); reject(new Error('加载已取消')); };
      signal.addEventListener('abort', abort, {once:true});
      script.onload = () => {
        signal.removeEventListener('abort', abort);
        if (signal.aborted) return;
        window.MEMO_GAME ? resolve(window.MEMO_GAME) : reject(new Error('游戏初始化失败'));
      };
      script.onerror = () => { signal.removeEventListener('abort', abort); script.remove(); reject(new Error('游戏脚本加载失败')); };
      document.head.append(script);
    });
  }
  async function prepare() {
    controller?.abort(); controller = new AbortController();
    const attemptController = controller;
    const signal = attemptController.signal;
    const attempt = ++generation; window.MEMO_BOOT_ATTEMPT = attempt;
    ready = false; start.hidden = true; start.disabled = true;
    loader.hidden = false; board.hidden = true;
    progress.hidden = false; message.textContent = '正在加载中...';
    retry.textContent = '重试'; retry.hidden = false;
    const mark = `memo-prepare-${attempt}`;
    performance.mark(mark);
    const timeout = setTimeout(() => attemptController.abort(), 30000);
    try {
      if (!document.querySelector('#game-style').sheet) throw new Error('页面样式加载失败');
      const game = await runtime(signal, attempt);
      await Promise.race([game.prepare(signal), new Promise((_, reject) => signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')), {once:true}))]);
      if (signal.aborted || attempt !== generation) return;
      preparedGame = game; ready = true;
      performance.measure('memo-ready', mark);
      message.textContent = '准备好了'; progress.hidden = true;
      start.hidden = false; start.disabled = false; retry.hidden = true;
    } catch (error) {
      if (attempt !== generation) return;
      controller.abort();
      message.textContent = signal.aborted && error.name === 'AbortError' ? '加载超时或已中断，请重试' : '加载失败，请重试';
      progress.hidden = true; start.hidden = true; start.disabled = true; retry.hidden = false;
    } finally { clearTimeout(timeout); }
  }
  retry.addEventListener('click', event => { event.preventDefault(); if (!document.querySelector('#game-style').sheet) { location.reload(); return; } if (controller?.signal.aborted || !ready) prepare(); });
  start.addEventListener('click', () => {
    if (!ready || !preparedGame) return;
    start.disabled = true; preparedGame.enter(); board.hidden = false; loader.hidden = true;
    // Only a single likely-next background is warmed after entering; never the GIF.
    const warm = () => {
      if (navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || '')) return;
      const image = new Image(); image.decoding = 'async'; image.fetchPriority = 'low'; image.src = 'assets/penpot/0e8f7e6801f88c71.webp';
    };
    if ('requestIdleCallback' in window) requestIdleCallback(warm, {timeout:2000}); else requestAnimationFrame(warm);
  });
  window.addEventListener('pagehide', () => { if (!loader.hidden) controller?.abort(); });
  window.addEventListener('pageshow', event => { if (event.persisted && !loader.hidden) prepare(); });
  prepare();
})();
