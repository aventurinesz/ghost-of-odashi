import { H, W, g } from '../../art/surface';
import { paintGate } from '../../art/title';
import { develop } from '../../pixel/develop';
import { stepOverture } from '../../pixel/overture';
import { StageScene } from './StageScene';

/** A pétala que cai na água escura enquanto espera o primeiro toque. */
export class GateScene extends StageScene {
  private t = 0;
  protected override readonly dots = 240;

  constructor() {
    super('gate');
  }
  init(): void {
    this.t = 0;
  }
  protected paint(dt: number): void {
    paintGate((this.t += dt));
    develop(g, W, H);
    /* a tela de entrada vai se pintando enquanto isso */
    stepOverture(7, this.scale.width, this.scale.height);
  }
}
