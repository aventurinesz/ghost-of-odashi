/** O ARSENAL: nome, história, preço e golpes de cada arma. Textos e preços se mudam aqui. */
export type WeaponId = 'katana' | 'naginata' | 'kanabo';
export const WEAPON_IDS: readonly WeaponId[] = ['katana', 'naginata', 'kanabo'];

export interface Weapon {
  name: string;
  /** que tipo de arma é */
  kind: string;
  /** a história dela */
  about: string;
  /** os golpes seguidos e o carregado, em poucas palavras */
  blows: string;
  charged: string;
  /** em moedas; 0 para a que se ganha na história */
  price: number;
}
export const WEAPONS: Record<WeaponId, Weapon> = {
  katana: {
    name: 'Acaso',
    kind: 'Katana curta',
    about:
      'Era para ser uma espada comprida. O ferreiro mediu errado, cortou errado e, sem querer, fez a melhor lâmina da vida dele.',
    blows: 'Dois cortes rápidos e um soco de luz.',
    charged: 'Lua Azul: um corte que voa para longe.',
    price: 0,
  },
  naginata: {
    name: 'Geada',
    kind: 'Naginata, a lança de lâmina',
    about:
      'Foi de uma guardiã que vigiou o portão da montanha sozinha, um inverno inteiro. Na primavera ela foi embora, mas a lâmina nunca mais esquentou.',
    blows: 'Estocada, varrida e um corte por cima. Alcança longe.',
    charged: 'Nevasca: gira a lança e acerta todos em volta, várias vezes.',
    price: 120,
  },
  kanabo: {
    name: 'Brasa',
    kind: 'Kanabo, a clava de ferro',
    about:
      'Fundida com os pedaços de uma bigorna que rachou de tanto trabalhar. O ferro ainda guarda o calor da forja e acende quando bate.',
    blows: 'Duas pancadas pesadas e uma martelada. Lenta, mas a mais forte.',
    charged: 'Vulcão: racha o chão, e o fogo sobe em linha reta.',
    price: 180,
  },
};

/** MOEDAS: quanto cada coisa rende */
export const PAY = { boar: 8, imp: 5, oni: 10, overlord: 60, hired: 60 };
