// Boot + input: mouse clicks and keyboard (1-5 play, Enter end/start, R restart).
import { endTurn, newRun, playCard, startFloor, takeReward } from './engine.js';
import { render } from './render.js';
import { stagedState } from './shots.js';
import { blip } from './sound.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261218;
let state = stagedState(params.get('shot'), seed) || newRun(seed);

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

function draw() {
  stage.innerHTML = render(state);
}

function freshRun(startNow) {
  state = newRun(seed + Math.floor(Math.random() * 100000));
  if (startNow) startFloor(state);
  draw();
}

function act(action, index) {
  if (action === 'start') { startFloor(state); blip('play'); }
  else if (action === 'restart') { freshRun(true); blip('play'); return; }
  else if (action === 'play') {
    const before = state.stats.floods;
    if (playCard(state, index)) blip(state.stats.floods > before ? 'flood' : 'play');
    if (state.screen === 'win') blip('win');
    if (state.screen === 'loss') blip('loss');
  } else if (action === 'end') {
    endTurn(state);
    blip(state.screen === 'loss' ? 'loss' : 'play');
  } else if (action === 'reward') { takeReward(state, index); blip('win'); }
  else if (action === 'rest') { takeReward(state, -1); blip('play'); }
  draw();
  if (state.lastEvent === 'flood') {
    state.lastEvent = '';
    setTimeout(draw, 1200);
  }
}

stage.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button || !button.dataset.action) return;
  act(button.dataset.action, Number(button.dataset.index));
});

addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'r') { freshRun(state.screen !== 'title'); return; }
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) act('start');
  else if ((state.screen === 'win' || state.screen === 'loss') && key === 'enter') act('restart');
  else if (state.screen === 'combat') {
    const n = Number(key);
    if (n >= 1 && n <= state.hand.length) act('play', n - 1);
    else if (key === 'enter' || key === ' ') act('end');
  } else if (state.screen === 'reward') {
    const n = Number(key);
    if (n >= 1 && n <= 3) act('reward', n - 1);
    else if (n === 4) act('rest');
  }
});

draw();
