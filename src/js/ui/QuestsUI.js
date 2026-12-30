import { ACCESSORIES } from '../config/accessories.js';
import { STORAGE_KEYS } from '../utils/storage.js';

export class QuestsUI {
  constructor(game) {
    this.game = game;
  }

  render() {
    const stats = this.game.stats;
    const html = ACCESSORIES.map((acc) => {
      const unlocked = acc.check(stats);
      const isEq = this.game.equippedAcc === acc.id;
      let btn = '';
      if (!unlocked) btn = `<button class="acc-btn acc-locked" disabled>🔒 Закрыто</button>`;
      else if (isEq) btn = `<button class="acc-btn acc-active">✓ Надет</button>`;
      else btn = `<button class="acc-btn acc-equip" data-acc="${acc.id}">Надеть</button>`;

      return `<div class="row-item" style="text-align:left;">
        <div><div style="font-weight:800;">${acc.name}</div><div style="font-size:11.5px; color:#7c5832;">${acc.desc}</div></div>
        ${btn}
      </div>`;
    }).join('');

    const container = document.getElementById('quests-list');
    container.innerHTML = html;
    container.querySelectorAll('[data-acc]').forEach((b) => {
      b.addEventListener('click', () => {
        this.game.equippedAcc = b.dataset.acc;
        localStorage.setItem(STORAGE_KEYS.acc, this.game.equippedAcc);
        this.render();
        this.game.sound.playScore([1580, 1980]);
      });
    });
  }
}
