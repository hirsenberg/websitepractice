(() => {
  'use strict';
  const bootAttempt = document.currentScript?.dataset.bootAttempt;
  if (bootAttempt && bootAttempt !== String(window.MEMO_BOOT_ATTEMPT)) return;
  // Load the remaining story only when it is needed.
  let design = {"initial":"a088dd70-0e08-803c-8008-e9dbb83d5c3e","screens":{"a088dd70-0e08-803c-8008-e9dbb83d5c3e":{"name":"初始画面","nodes":[{"type":"rect","name":"等待中的像素小狗","id":"a088dd70-0e08-803c-8008-e9dd2470e3ae","x":0,"y":77,"w":393,"h":698,"fills":[{"fillOpacity":1,"fillImage":{"width":941,"height":1672,"mtype":"image/png","id":"124ca123-b2be-80ce-8008-e9dd213c0201","keepAspectRatio":true,"url":"assets/penpot/f362c2617837df1b.png"}}],"strokes":[],"clip":false,"children":[]},{"type":"group","name":"Group","id":"a088dd70-0e08-803c-8008-e9dfa6ab5578","x":9,"y":650,"w":375,"h":81,"fills":[],"strokes":[],"clip":false,"action":{"type":"navigate","to":"a088dd70-0e08-803c-8008-e9de0c6fc8fd"},"children":[{"type":"rect","name":"复古像素奶油按钮","id":"a088dd70-0e08-803c-8008-e9de7f193736","x":0,"y":0,"w":375,"h":81,"fills":[{"fillOpacity":1,"fillImage":{"width":2172,"height":724,"mtype":"image/png","id":"3681d377-bc58-8110-8008-e9de7be9a9de","keepAspectRatio":true,"transform":{"x":0,"y":-0.27745627533848316,"width":1,"height":1.531890979885921},"url":"assets/penpot/24547250f8581541.png"}}],"strokes":[],"clip":false,"action":{"type":"navigate","to":"a088dd70-0e08-803c-8008-e9de0c6fc8fd"},"children":[]},{"type":"text","name":"START","id":"a088dd70-0e08-803c-8008-e9deec25be14","x":81,"y":21,"w":213,"h":44,"fills":[],"strokes":[],"clip":false,"text":"START","textStyle":{"fontSize":"36","fontFamily":"Stalinist One","fontWeight":"400","lineHeight":"1.2","textAlign":"left","fills":[{"fillColor":"#8f4b42","fillOpacity":1}],"textTransform":"uppercase"},"valign":"top","action":{"type":"navigate","to":"a088dd70-0e08-803c-8008-e9de0c6fc8fd"},"children":[]}]}]}}};
  const imageUrls = {"assets/penpot/f362c2617837df1b.png": "assets/bedroom.8fddc939433c8981.webp", "assets/penpot/24547250f8581541.png": "assets/penpot/8cf43e0eb041d58c.webp"};
  imageUrls["assets/penpot/6cba65f8299e5005.png"] = "assets/penpot/0e8f7e6801f88c71.webp";
  let designLoading;
  function loadDesign() {
    if (designLoading) return designLoading;
    designLoading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "design-data.js";
      script.onload = () => {
        const next = window.MEMO_DESIGN;
        if (!next?.screens?.[next.initial]) {
          script.remove();
          designLoading = null;
          reject(new Error('Invalid story data'));
          return;
        }
        design = next;
        resolve();
      };
      script.onerror = () => { script.remove(); designLoading = null; reject(new Error("Design data unavailable")); };
      document.head.append(script);
    });
    return designLoading;
  }
  const board = document.querySelector('#artboard');
  const viewport = document.querySelector('#viewport');
  const ns = 'http://www.w3.org/2000/svg';
  const excluded = new Set();
  const history = [];
  let current = design.initial;
  let screenState = structuredClone(design.screens[current]);
  let renderRevision = 0;
  let transitioning = false;
  let gifSession = null;
  let bootEntered = false;
  function snapshot() {
    return {current, screen: structuredClone(screenState), excluded: [...excluded]};
  }
  function restore(saved) {
    current = saved.current;
    screenState = structuredClone(saved.screen);
    excluded.clear();
    saved.excluded.forEach(id => excluded.add(id));
  }
  function updateButtonAvailability() {
    board.querySelectorAll('button').forEach(button => {
      if (!button.dataset.uiAction) return;
      button.disabled = transitioning || (button.dataset.uiAction === 'prev-screen' && history.length === 0) || (button.dataset.gifGate === 'true' && !gifSession?.ready);
    });
  }
  function showStoryLoadError(retryAction) {
    board.querySelector('.story-error')?.remove();
    const panel = document.createElement('div');
    panel.className = 'story-error';
    panel.setAttribute('role', 'alert');
    const message = document.createElement('p');
    message.textContent = '剧情加载失败，请重试。';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'story-control';
    retry.textContent = '重新加载剧情';
    retry.addEventListener('click', () => {
      if (transitioning) return;
      panel.remove();
      retryAction();
    });
    panel.append(message, retry);
    board.append(panel);
    retry.focus();
  }
  function fit() {
    const scale = Math.min(viewport.clientWidth / 393, viewport.clientHeight / 852);
    board.style.transform = `scale(${scale})`;
    board.style.left = `${(viewport.clientWidth - 393 * scale) / 2}px`;
    board.style.top = `${(viewport.clientHeight - 852 * scale) / 2}px`;
  }
  new ResizeObserver(fit).observe(viewport);
  function identityTarget(id) {
    const screen = design.screens[id];
    if (!screen?.name.startsWith('身份选择')) return id;
    return Object.keys(design.screens).find(key => {
      const name = design.screens[key].name;
      if (!name.startsWith('身份选择')) return false;
      const ids = (name.split('已排除 ')[1] || '').split('、').filter(Boolean);
      return ids.length === excluded.size && ids.every(option => excluded.has(option));
    }) || id;
  }
  async function act(node, sourceRevision) {
    // Ignore stale DOM events and brief double taps, including during data loading.
    if (!bootEntered || transitioning || sourceRevision !== renderRevision) return;
    if (gifSession && node.action.type !== 'prev-screen' && !gifSession.ready) return;
    if (node.action.type === 'prev-screen' && history.length === 0) return;
    transitioning = true;
    updateButtonAvailability();
    try {
      if (node.action.type === 'restart') {
        // A new game is distinct from undo; never push the ending into history.
        disposeGif();
        history.length = 0;
        excluded.clear();
        current = design.initial;
        screenState = structuredClone(design.screens[current]);
        board.removeAttribute('aria-busy');
      } else if (node.action.type === 'prev-screen') {
        // UI undo only: no option handling or identityTarget evaluation on this path.
        restore(history.pop());
      } else {
        if (node.action.to && !design.screens[node.action.to]) {
          board.setAttribute('aria-busy', 'true');
          try { await loadDesign(); }
          catch {
            showStoryLoadError(() => act(node, sourceRevision));
            return;
          }
          finally { board.removeAttribute('aria-busy'); }
        }
        history.push(snapshot());
        if (current === design.initial) excluded.clear();
        const option = node.name.split(' / ').at(-1);
        if (design.screens[current].name.startsWith('身份选择') && ['jxy', 'yxj', 'xyj'].includes(option)) excluded.add(option);
        current = identityTarget(node.action.to);
        screenState = structuredClone(design.screens[current]);
      }
      render();
      board.focus({preventScroll: true});
    } finally {
      // One accepted operation per short tap burst; later deliberate taps still undo.
      setTimeout(() => { transitioning = false; updateButtonAvailability(); }, 180);
    }
  }
  function draw(node, covered, inheritedAction = false) {
    if (!node) return document.createDocumentFragment();
    const insideButton = node.type === 'text' && covered.some(r => node.x >= r.x && node.y >= r.y && node.x + node.w <= r.x + r.w + 1 && node.y + node.h <= r.y + r.h + 1);
    const interactive = node.action && !inheritedAction && !insideButton;
    const element = document.createElement(interactive ? 'button' : 'div');
    element.className = 'layer';
    Object.assign(element.style, {left: `${node.x}px`, top: `${node.y}px`, width: `${node.w}px`, height: `${node.h}px`});
    if (node.clip) element.style.overflow = 'hidden';
    if (interactive) {
      element.type = 'button';
      element.dataset.option = node.name.split(' / ').at(-1);
      element.setAttribute('aria-label', node.name === 'Group' ? 'START' : element.dataset.option);
      element.dataset.uiAction = node.action.type;
      const sourceRevision = renderRevision;
      element.addEventListener('click', () => act(node, sourceRevision));
    }
    const fill = node.fills[0];
    if (fill?.fillColor) element.style.backgroundColor = fill.fillColor;
    if (fill?.fillImage) {
      element.style.overflow = 'hidden';
      const image = document.createElement('img');
      if (fill.fillImage.mtype === 'image/gif') image.dataset.gifUrl = fill.fillImage.url;
      else image.src = imageUrls[fill.fillImage.url] || fill.fillImage.url;
      image.decoding = 'async';
      image.alt = '';
      image.draggable = false;
      if (current === design.initial) {
        image.fetchPriority = 'high'; image.loading = 'eager';
        // Reveal the original pixels together instead of painting partial PNG rows.
        image.style.visibility = 'hidden';
        image.decode().then(() => { image.style.visibility = ''; })
          .catch(() => { image.style.visibility = ''; });
      }
      const transform = fill.fillImage.transform;
      if (transform) Object.assign(image.style, {left: `${transform.x * 100}%`, top: `${transform.y * 100}%`, width: `${transform.width * 100}%`, height: `${transform.height * 100}%`});
      element.append(image);
    }
    if (node.type === 'path' && typeof node.path === 'string') {
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', node.box.join(' '));
      svg.setAttribute('preserveAspectRatio', 'none');
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', node.path);
      path.setAttribute('fill', fill?.fillColor || 'none');
      const stroke = node.strokes[0];
      if (stroke) {
        path.setAttribute('stroke', stroke.strokeColor || 'none');
        path.setAttribute('stroke-width', stroke.strokeWidth || 1);
      }
      svg.append(path); element.append(svg);
    }
    if (node.type === 'text') {
      element.classList.add('copy');
      const style = node.textStyle;
      Object.assign(element.style, {fontSize: `${style.fontSize || 16}px`, fontWeight: style.fontWeight || 400,
        lineHeight: style.lineHeight || 1.2, textAlign: style.textAlign || 'left',
        color: style.fills?.[0]?.fillColor || '#543626', textTransform: style.textTransform || 'none',
        alignItems: node.valign === 'center' ? 'center' : node.valign === 'bottom' ? 'flex-end' : 'flex-start'});
      const content = document.createElement('span');
      content.className = 'copy-content'; content.textContent = node.text;
      element.append(content);
    }
    const childCovered = node.children.filter(c => c?.action && c.type !== 'text');
    appendLayers(element, node.children, childCovered, inheritedAction || !!interactive);
    return element;
  }
  function centerLabel(element) {
    // Fill its existing button rather than offsetting glyphs by hand.
    element.classList.add('option-copy');
    for (const key of ['left', 'top', 'width', 'height']) element.style.removeProperty(key);
  }
  function appendLayers(parent, nodes, covered, inheritedAction = false) {
    const labels = new Map();
    for (const node of nodes) {
      if (node?.type !== 'text' || !node.action) continue;
      const target = covered.find(r => node.x >= r.x && node.y >= r.y &&
        node.x + node.w <= r.x + r.w + 1 && node.y + node.h <= r.y + r.h + 1 &&
        r.action.type === node.action.type && r.action.to === node.action.to);
      if (target) labels.set(node, target);
    }
    for (const node of nodes) {
      if (labels.has(node)) continue;
      const element = draw(node, covered, inheritedAction);
      if (inheritedAction && node?.type === 'text') centerLabel(element);
      for (const [label, target] of labels) {
        if (target !== node) continue;
        const copy = draw(label, covered, true);
        centerLabel(copy);
        element.append(copy);
      }
      if (node?.type === 'text' && element.tagName === 'BUTTON') {
        element.classList.add('option-text-button');
      }
      parent.append(element);
    }
  }
  function disposeGif() {
    const old = gifSession;
    gifSession = null;
    if (!old) return;
    old.controller.abort();
    if (old.fileReader?.readyState === 1) old.fileReader.abort();
    old.image.removeAttribute('src');
    // No object URLs are created. Removing src releases this view's data URL.
  }
  function startGif() {
    const image = board.querySelector('img[data-gif-url]');
    if (!image) return;
    const session = {revision: renderRevision, controller: new AbortController(), image, ready: false};
    gifSession = session;
    image.style.visibility = 'hidden';
    image.style.objectFit = 'contain';
    const buttons = [...board.querySelectorAll('button[data-ui-action="navigate"]')];
    for (const button of buttons) {
      button.dataset.gifGate = 'true';
      button.hidden = true;
      button.style.visibility = 'hidden';
      button.disabled = true;
    }
    const panel = document.createElement('div');
    panel.className = 'gif-loading';
    panel.setAttribute('role', 'status');
    const message = document.createElement('div');
    message.textContent = '加载中…';
    const progress = document.createElement('progress');
    progress.setAttribute('aria-label', '动图下载进度');
    const bytes = document.createElement('div');
    bytes.className = 'gif-bytes';
    const retry = document.createElement('button');
    retry.type = 'button'; retry.className = 'gif-retry'; retry.textContent = '重试'; retry.hidden = true;
    panel.append(message, progress, bytes, retry);
    image.parentElement.append(panel);
    const active = () => gifSession === session && renderRevision === session.revision && !session.controller.signal.aborted;
    retry.addEventListener('click', () => {
      if (!active()) return;
      disposeGif(); panel.remove(); startGif(); updateButtonAvailability();
    });
    async function download() {
      try {
        const response = await fetch(image.dataset.gifUrl, {signal: session.controller.signal, credentials: 'omit'});
        if (!response.ok) throw new Error('GIF unavailable');
        const size = Number(response.headers.get('Content-Length'));
        const total = !response.headers.get('Content-Encoding') && Number.isSafeInteger(size) && size > 0 ? size : 0;
        let blob;
        if (response.body?.getReader) {
          const reader = response.body.getReader();
          const chunks = [];
          let received = 0;
          try {
            while (true) {
              const {done, value} = await reader.read();
              if (!active()) return;
              if (done) break;
              chunks.push(value); received += value.byteLength;
              if (total && received <= total) {
                progress.max = total; progress.value = received;
                bytes.textContent = `${received.toLocaleString()} / ${total.toLocaleString()} 字节 · ${Math.floor(received / total * 100)}%`;
              } else {
                progress.removeAttribute('value'); bytes.textContent = `已下载 ${received.toLocaleString()} 字节`;
              }
            }
            if (total && received !== total) throw new Error('Incomplete GIF');
            blob = new Blob(chunks, {type: 'image/gif'});
          } finally { reader.releaseLock(); }
        } else {
          progress.removeAttribute('value');
          blob = await response.blob();
        }
        if (!active()) return;
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader(); session.fileReader = reader;
          reader.onload = () => resolve(reader.result);
          reader.onerror = reader.onabort = () => reject(new Error('Image data unavailable'));
          reader.readAsDataURL(blob);
        });
        if (!active()) return;
        image.src = dataUrl;
        await image.decode();
        if (!active()) return;
        if (!image.naturalWidth || !image.naturalHeight) throw new Error('Invalid GIF');
        image.style.visibility = '';
        // Wait for a render opportunity after successful decoding, not a fake delay.
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        if (!active()) return;
        session.ready = true;
        panel.remove();
        for (const button of buttons) { button.hidden = false; button.style.visibility = ''; }
        updateButtonAvailability();
      } catch {
        if (!active()) return;
        image.removeAttribute('src');
        message.textContent = '加载失败，请重试';
        progress.hidden = true; bytes.textContent = ''; retry.hidden = false;
      }
    }
    download();
  }
  function render() {
    disposeGif();
    const screen = screenState;
    renderRevision += 1;
    board.replaceChildren();
    board.dataset.screen = screen.name;
    board.setAttribute('aria-label', screen.name);
    const covered = screen.nodes.filter(n => n?.action && n.type !== 'text');
    appendLayers(board, screen.nodes, covered);
    if (current !== design.initial && !board.querySelector('button[data-ui-action="navigate"]')) {
      const restart = document.createElement('button');
      restart.type = 'button';
      restart.className = 'story-control story-restart';
      restart.dataset.uiAction = 'restart';
      restart.textContent = '重新开始';
      const sourceRevision = renderRevision;
      restart.addEventListener('click', () => act({action: {type: 'restart'}}, sourceRevision));
      board.append(restart);
    }
    startGif();
    // Announce the current passage without turning text or options into bitmap artwork.
    board.setAttribute('aria-live', 'polite');
    updateButtonAvailability();
    fit();
  }
  window.addEventListener('pagehide', disposeGif);
  window.addEventListener('pageshow', event => { if (event.persisted && bootEntered) render(); });
  window.MEMO_GAME = {
    async prepare(signal) {
      render();
      const images = [...board.querySelectorAll('img')];
      const abort = () => images.forEach(image => image.removeAttribute('src'));
      signal.addEventListener('abort', abort, {once: true});
      try {
        if (signal.aborted) throw new DOMException('aborted', 'AbortError');
        await Promise.all(images.map(image => image.decode()));
        performance.mark('memo-images-decoded');
        await document.fonts.ready;
        performance.mark('memo-game-initialized');
        if (signal.aborted) throw new DOMException('aborted', 'AbortError');
        await new Promise(resolve => requestAnimationFrame(resolve));
      } finally { signal.removeEventListener('abort', abort); }
    },
    enter() { bootEntered = true; fit(); }
  };
})();
