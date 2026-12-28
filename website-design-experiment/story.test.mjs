import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {test} from 'node:test';

const window = {};
vm.runInNewContext(readFileSync(new URL('./design-data.js', import.meta.url), 'utf8'), {window});
const {initial, screens} = window.MEMO_DESIGN;

function* actions(nodes) {
  for (const node of nodes) {
    if (!node) continue;
    if (node.action) yield node.action;
    yield* actions(node.children ?? []);
  }
}

test('every story screen is reachable and every navigation destination exists', () => {
  const pending = [initial];
  const visited = new Set();
  while (pending.length) {
    const id = pending.pop();
    if (visited.has(id)) continue;
    assert.ok(screens[id], id);
    visited.add(id);
    for (const action of actions(screens[id].nodes)) {
      assert.ok(['navigate', 'prev-screen', 'restart'].includes(action.type));
      if (action.type === 'navigate') pending.push(action.to);
    }
  }
  assert.equal(visited.size, Object.keys(screens).length);
});

test('the HTML loads the editable runtime and styles', () => {
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  const boot = readFileSync(new URL('./boot.js', import.meta.url), 'utf8');
  assert.match(html, /src="boot\.js"/);
  assert.match(html, /id="game-style"[^>]*href="preview\.css"/);
  assert.match(boot, /RUNTIME = 'preview\.js'/);
});
