import { WEAPONS, type WeaponId } from '../art/arsenal';

/** O que uma arma faz: os golpes seguidos e o carregado. */
export function Moves({ id }: { id: WeaponId }) {
  const { blows, charged } = WEAPONS[id];
  return (
    <dl className="moves">
      <dt>Ataque</dt>
      <dd>{blows}</dd>
      <dt>Segurar</dt>
      <dd>{charged}</dd>
    </dl>
  );
}
