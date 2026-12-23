import { ctxOf, mk } from './util';

function petalSprite(a: string, b: string, blur = false) {
  const c = mk(64, 64),
    x = ctxOf(c);
  if (blur) {
    const q = x.createRadialGradient(32, 32, 4, 32, 32, 30);
    q.addColorStop(0, a);
    q.addColorStop(0.5, a);
    q.addColorStop(1, 'rgba(255,190,210,0)');
    x.fillStyle = q;
    x.globalAlpha = 0.55;
    x.fillRect(0, 0, 64, 64);
    return c;
  }
  const q = x.createLinearGradient(32, 4, 32, 60);
  q.addColorStop(0, a);
  q.addColorStop(1, b);
  x.fillStyle = q;
  x.beginPath();
  x.moveTo(32, 60);
  x.bezierCurveTo(6, 44, 8, 12, 25, 5);
  x.lineTo(32, 13);
  x.lineTo(39, 5);
  x.bezierCurveTo(56, 12, 58, 44, 32, 60);
  x.fill();
  return c;
}
export const PET = [
  petalSprite('#fff1f3', '#f59ab8'),
  petalSprite('#ffd9e3', '#e8799f'),
  petalSprite('#ffd3df', '#ffd3df', true),
];
export const PETR = [
  petalSprite('#ff5a55', '#7a0618'),
  petalSprite('#c81e34', '#3a020c'),
  petalSprite('#d42a3c', '#d42a3c', true),
];
