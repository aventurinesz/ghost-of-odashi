import { Glyph } from './Glyph';

/** Quantas moedas há na bolsa. */
export function Coins({ n }: { n: number }) {
  return (
    <div className="coins" role="status" aria-label={`${n} moedas`}>
      <Glyph name="coin" />
      {/* a chave nova faz o número pular quando muda */}
      <b key={n}>{n}</b>
    </div>
  );
}
