import Phaser from 'phaser';
import { audio } from '../audio/AudioDirector';
import { calm, game, type Hero } from '../state/game';
import type { Save } from '../state/save';
import { profile, settings } from '../state/settings';
import { refill } from '../state/vitals';
import { CastleScene } from './scenes/CastleScene';
import { ChooseScene } from './scenes/ChooseScene';
import { CityScene } from './scenes/CityScene';
import { CutsceneScene, FILM_OVER } from './scenes/CutsceneScene';
import { GateScene } from './scenes/GateScene';
import { FieldScene } from './scenes/FieldScene';
import { FootScene } from './scenes/FootScene';
import { GroveScene } from './scenes/GroveScene';
import { HomeScene } from './scenes/HomeScene';
import { NokoriScene } from './scenes/NokoriScene';
import { PeakScene } from './scenes/PeakScene';
import { RuinsScene } from './scenes/RuinsScene';
import { SpringsScene } from './scenes/SpringsScene';
import { TitleScene } from './scenes/TitleScene';
import { TownScene } from './scenes/TownScene';
import { VillageScene } from './scenes/VillageScene';

/** os lugares em que se joga; só neles há pausa */
const PLACES = [
  'home',
  'village',
  'grove',
  'foot',
  'smiths',
  'peak',
  'ruins',
  'city',
  'castle',
  'field',
  'springs',
  'nokori',
];
const SCENES = ['gate', 'title', 'cutscene', 'choose', ...PLACES];

/** Cria o jogo do Phaser e conduz a passagem entre as cenas. É só com ele que a interface fala. */
export class Director {
  private readonly phaser: Phaser.Game;
  private readonly watcher: ResizeObserver;

  constructor(private readonly parent: HTMLElement) {
    const { w, h } = this.resolution();
    this.phaser = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: w,
      height: h,
      backgroundColor: '#050103',
      banner: false,
      /* a imagem tem a resolução da qualidade escolhida; o CSS a estica até a janela */
      scale: { mode: Phaser.Scale.NONE },
      render: { antialias: true, powerPreference: 'high-performance' },
      audio: { noAudio: true },
      input: { keyboard: false, mouse: false, touch: false },
      scene: [
        GateScene,
        TitleScene,
        CutsceneScene,
        ChooseScene,
        HomeScene,
        VillageScene,
        GroveScene,
        FootScene,
        TownScene,
        PeakScene,
        RuinsScene,
        CityScene,
        CastleScene,
        FieldScene,
        SpringsScene,
        NokoriScene,
      ],
    });
    this.phaser.events.on(FILM_OVER, () => this.openChoose());
    this.watcher = new ResizeObserver(() => this.fit());
    this.watcher.observe(parent);
    settings.subscribe(() => this.fit());
    /* quem troca de aba ou bloqueia o celular reencontra o jogo parado onde estava */
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      this.pauseGame(true);
      if (!game.get().paused) this.togglePause();
    });
    game.set({ mode: 'gate' });
  }

  openTitle(): void {
    refill();
    audio.unlock();
    audio.pause(false);
    audio.loop('title');
    game.set({ mode: 'title', titleReady: calm, leaving: false, paused: false, captionOn: false });
    game.set({ talk: undefined, near: undefined, free: false, resume: undefined });
    this.go('title');
  }

  /** depois da cutscene: escolher entre Odashi e Atsu */
  openChoose(): void {
    if (game.get().mode === 'choose') return;
    audio.pause(false);
    audio.loop('dream');
    game.set({
      mode: 'choose',
      leaving: false,
      paused: false,
      captionOn: false,
      talk: undefined,
      free: false,
    });
    this.go('choose');
  }

  choose(hero: Hero): void {
    const s = game.get();
    if (s.mode !== 'choose' || s.leaving) return;
    audio.farewell();
    game.set({ hero, leaving: true });
  }

  /** fecha a fala que está na tela */
  advance(): void {
    game.set({ talk: undefined });
  }

  newGame(): void {
    const s = game.get();
    if (s.mode !== 'title' || s.leaving) return;
    audio.farewell();
    game.set({ leaving: true });
  }

  /** continua o jogo salvo */
  resume(save: Save): void {
    const s = game.get();
    if (s.mode !== 'title' || s.leaving) return;
    audio.farewell();
    game.set({ leaving: true, resume: save });
  }

  /** pausa durante o jogo: congela a cena e a música */
  pauseGame(on: boolean): void {
    const { mode, paused } = game.get(),
      { scene } = this.phaser;
    if (mode !== 'home' || on === paused) return;
    for (const k of PLACES) {
      if (on && scene.isActive(k)) scene.pause(k);
      if (!on && scene.isPaused(k)) scene.resume(k);
    }
    audio.pause(on);
    game.set({ paused: on });
  }

  togglePause(): void {
    const { mode, paused } = game.get();
    if (mode !== 'film') return;
    audio.pause(!paused);
    game.set({ paused: !paused });
  }

  toggleMute(): void {
    const muted = !game.get().muted;
    audio.mute(muted);
    game.set({ muted });
  }

  /** só para testes: abre a cutscene num instante exato */
  seek(at: number): void {
    game.set({ mode: 'film', paused: true });
    this.go('cutscene', { at });
  }

  /** troca de cena: só uma fica ligada por vez */
  private go(name: string, data?: object): void {
    for (const k of SCENES) this.phaser.scene.stop(k);
    this.phaser.scene.start(name, data);
  }

  private resolution(): { w: number; h: number } {
    const dpr = Math.min(window.devicePixelRatio || 1, 2),
      cw = Math.max(1, this.parent.clientWidth) * dpr,
      ch = Math.max(1, this.parent.clientHeight) * dpr,
      q = profile(),
      k = Math.min(q.scale, q.maxSide / Math.max(cw, ch));
    return { w: Math.max(2, Math.round(cw * k)), h: Math.max(2, Math.round(ch * k)) };
  }

  private fit(): void {
    const { w, h } = this.resolution();
    if (w !== this.phaser.scale.width || h !== this.phaser.scale.height) this.phaser.scale.resize(w, h);
  }
}
