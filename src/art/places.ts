import { CASTLE_NAME, FIELD_NAME } from './castleScript';
import { CITY_NAME } from './cityScript';
import { NOKORI_NAME } from './nokoriScript';
import { PEAK_NAME } from './smithScript';
import { SPRINGS_NAME } from './springsScript';
import { PORTS } from './yuraiScript';

/** OS LUGARES NO MAPA: os nomes de cada área e dos pontos importantes. Edite aqui os textos. */
export type AreaId =
  | 'home'
  | 'village'
  | 'grove'
  | 'foot'
  | 'room'
  | 'smiths'
  | 'den'
  | 'peak'
  | 'ruins'
  | 'city'
  | 'castle'
  | 'field'
  | 'springs'
  | 'nokori';
export const AREA_NAMES: Record<AreaId, string> = {
  home: 'Sua casa',
  village: 'Vila natal',
  grove: 'Bosque',
  foot: PORTS.foot.name,
  room: 'Casinha da velha senhora',
  smiths: PORTS.smiths.name,
  den: 'Casa do ferreiro',
  peak: PEAK_NAME,
  ruins: PORTS.ruins.name,
  city: CITY_NAME,
  castle: CASTLE_NAME,
  field: FIELD_NAME,
  springs: SPRINGS_NAME,
  nokori: NOKORI_NAME,
};

export type Sign =
  | 'house'
  | 'shrine'
  | 'well'
  | 'shop'
  | 'field'
  | 'blades'
  | 'anvil'
  | 'heal'
  | 'gate'
  | 'pick'
  | 'castle'
  | 'grave'
  | 'boat'
  | 'fire'
  | 'tree'
  | 'bridge'
  | 'shield'
  | 'bath';
/** [x, y, desenho, nome] */
export type Landmark = readonly [number, number, Sign, string];
export const LANDMARKS: Record<AreaId, readonly Landmark[]> = {
  home: [
    [200, 214, 'house', 'Quarto'],
    [728, 128, 'fire', 'Cozinha'],
  ],
  village: [
    [218, 226, 'house', 'Sua casa'],
    [636, 500, 'well', 'Praça do poço'],
    [816, 228, 'shop', 'Casa de chá'],
    [1248, 222, 'shrine', 'Santuário'],
    [279, 818, 'field', 'Arrozais'],
    [810, 676, 'shop', 'Feira'],
    [1085, 520, 'bridge', 'Ponte'],
    [1258, 890, 'blades', 'Troncos de treino'],
  ],
  grove: [[310, 1300, 'tree', 'Clareira']],
  foot: [
    [290, 350, 'house', 'Casinha da velha senhora'],
    [470, 150, 'gate', 'Degraus da montanha'],
  ],
  room: [],
  smiths: [
    [535, 416, 'anvil', 'Grande Forja'],
    [1156, 734, 'house', 'Casa do ferreiro'],
    [262, 748, 'heal', 'Curandeira'],
    [980, 216, 'gate', 'Portão da montanha'],
    [502, 720, 'shop', 'Loja de lâminas'],
    [330, 994, 'fire', 'Fogueira'],
    [970, 920, 'blades', 'Troncos de treino'],
  ],
  den: [],
  peak: [
    [430, 330, 'tree', 'Trilha de cima'],
    [400, 790, 'tree', 'Trilha dos javalis'],
    [792, 740, 'pick', 'Mina de carvão'],
    [450, 1080, 'gate', 'Entrada'],
  ],
  ruins: [
    [218, 226, 'house', 'O que sobrou de casa'],
    [636, 500, 'well', 'Poço'],
    [636, 946, 'tree', 'Caminho do bosque'],
  ],
  city: [
    [880, 230, 'castle', 'Castelo'],
    [1080, 606, 'shield', 'Quartel da guarda'],
    [440, 580, 'shrine', 'Templo'],
    [205, 620, 'grave', 'Cemitério'],
    [1490, 650, 'tree', 'Jardim do lago'],
    [880, 980, 'well', 'Praça central'],
    [634, 1180, 'shop', 'Feira'],
    [1440, 1250, 'boat', 'Cais'],
    [1490, 1570, 'fire', 'Bairro queimado'],
    [880, 1690, 'gate', 'Portão sul'],
  ],
  castle: [],
  field: [],
  springs: [
    [340, 120, 'gate', 'Estrada da cidade'],
    [290, 590, 'house', 'Hospedaria'],
    [615, 640, 'bath', 'Casa de banho'],
    [640, 802, 'bath', 'Água para os pés'],
    [940, 250, 'well', 'Cachoeira quente'],
    [1180, 560, 'bath', 'Grande terma'],
    [1270, 1030, 'bath', 'Terma dos macacos'],
    [1190, 1320, 'bath', 'Terraços brancos'],
    [660, 1350, 'fire', 'Gêiser'],
    [212, 760, 'shrine', 'Santuário'],
    [200, 1250, 'blades', 'Casa do caçador'],
    [360, 1720, 'blades', 'Clareira de bambu'],
    [1066, 366, 'shrine', 'Pedra de meditação'],
  ],
  nokori: [
    [196, 296, 'shrine', 'Sino caído'],
    [556, 340, 'boat', 'Barco sem água'],
    [612, 150, 'grave', 'Pedra riscada'],
  ],
};
