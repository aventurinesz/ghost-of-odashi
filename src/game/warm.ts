import { ctxOf, mk } from '../art/util';
import { sakuraTree } from '../pixel/draw';
import { prepare } from '../pixel/festival';
import { PROPS, houseMap } from '../pixel/house';
import { sittings } from '../pixel/portrait';
import { VILLAGE_PROPS, stepMap } from '../pixel/village';

/*
 * PINTURA ADIANTADA: a casa, a vila e o festival demoram alguns segundos para serem desenhados.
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
  yield* prepare();
  yield* sittings();
}

const job = everything();
let done = false;

/** trabalha por alguns milésimos de segundo; true quando já está tudo pronto */
export function warm(ms: number): boolean {
  const until = performance.now() + ms;
  while (!done && performance.now() < until) done = job.next().done === true;
  return done;
}
