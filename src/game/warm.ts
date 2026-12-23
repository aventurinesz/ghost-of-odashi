import { ctxOf, mk } from '../art/util';
import { sakuraTree } from '../pixel/draw';
import { PROPS, houseMap } from '../pixel/house';
import { sittings } from '../pixel/portrait';
import { breed } from '../pixel/beasts';
import { FOOT_PROPS, stepFoot } from '../pixel/foothill';
import { ROOM_PROPS, stepRoom } from '../pixel/hut';
import { GROVE_PROPS, stepGrove } from '../pixel/grove';
import { summon } from '../pixel/matsumai';
import { kindle } from '../pixel/ruin';
import { ashes } from '../pixel/wrecks';
import { VILLAGE_PROPS, stepMap } from '../pixel/village';

/*
 * PINTURA ADIANTADA: a casa e a vila demoram alguns segundos para serem desenhados.
 * Isso é feito aos poucos, um pedacinho por quadro, desde a primeira tela, para o jogo não travar.
 */
function* everything(): Generator<void> {
  const x = ctxOf(mk(1, 1));
  for (let i = 0; i < 4; i++) {
    sakuraTree(i);
    yield;
  }
  houseMap();
  yield;
  for (const p of PROPS) {
    p.draw(x, 0);
    yield;
  }
  while (!stepMap()) yield;
  for (const p of VILLAGE_PROPS) {
    p.draw(x, 0);
    yield;
  }
  yield* sittings();
  yield* breed();
  yield* kindle();
  yield* ashes();
  while (!stepGrove()) yield;
  yield* summon();
  for (const p of GROVE_PROPS.slice(-60)) {
    p.draw(x, 0);
    yield;
  }
  while (!stepFoot()) yield;
  for (const p of FOOT_PROPS) {
    p.draw(x, 0);
    yield;
  }
  while (!stepRoom()) yield;
  for (const p of ROOM_PROPS) {
    p.draw(x, 0);
    yield;
  }
}

const job = everything();
let done = false;

/** trabalha por alguns milésimos de segundo; true quando já está tudo pronto */
export function warm(ms: number): boolean {
  const until = performance.now() + ms;
  while (!done && performance.now() < until) done = job.next().done === true;
  return done;
}
