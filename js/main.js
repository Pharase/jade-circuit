// Entry point: wire the page, restore a saved life, start the loop.
import { G, fresh } from './state.js';
import { initUI, refresh, refreshLog } from './ui.js';
import { start } from './game.js';

function boot(data) {
  // a life saved in the middle of an event starts again just after it
  if (data && data.S && typeof data.S.age === 'number' && data.S.health > 0 && !data.S.ending) G.S = Object.assign(fresh(), data.S);
  initUI();
  refresh(); refreshLog();
  start(document.getElementById('scene'));
}

const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S: G.S }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data ?? {});
