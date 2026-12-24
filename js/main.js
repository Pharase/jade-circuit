// Entry point: wire the page, show the title page, start the loop.
import { G } from './state.js';
import { initUI, refresh } from './ui.js';
import { start } from './game.js';

G.mode = 'title';
initUI();
refresh();
start(document.getElementById('scene'));
