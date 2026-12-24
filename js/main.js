// Entry point: wire the page, restore a saved run, start the loop.
import { G, fresh } from './state.js';
import { initUI, refresh, refreshLog } from './ui.js';
import { start } from './game.js';

function boot(data) {
  if (data && data.S && typeof data.S.hp === 'number' && data.S.hp > 0) G.S = Object.assign(fresh(), data.S);
  initUI();
  refresh(); refreshLog();
  start(document.getElementById('scene'));
}

const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S: G.S }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data ?? {});
