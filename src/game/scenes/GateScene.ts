import { paintGate } from '../../art/title';
import { StageScene } from './StageScene';

/** A pétala que cai na água escura enquanto espera o primeiro toque. */
export class GateScene extends StageScene {
  private t = 0;

  constructor() {
    super('gate');
  }
  init(): void {
    this.t = 0;
  }
  protected paint(dt: number): void {
    paintGate((this.t += dt));
  }
}
