import { BIRD_TYPES } from '../config/birds.js';

export class RecordsUI {
  constructor(game) {
    this.game = game;
  }

  render() {
    const stats = this.game.stats;
    const rows = [
      `<div class="row-item" style="background:rgba(250,204,21,0.22); border-color:#eab308;"><span>👑 Общий рекорд</span><span style="font-size:20px; color:#2d4c1e;">${stats.overall}</span></div>`,
      ...Object.values(BIRD_TYPES).map((b) =>
        `<div class="row-item"><span><i class="bird-dot" style="display:inline-block;width:16px;height:16px;vertical-align:middle;margin:0 8px 0 0;background:${b.dot};"></i>${b.name}</span><span style="font-size:19px; color:#2d4c1e;">${stats[b.id] || 0}</span></div>`
      ),
      `<div class="row-item"><span>🌰 Собрано угощений</span><span style="font-size:19px; color:#2d4c1e;">${stats.treats || 0}</span></div>`
    ];
    document.getElementById('records-list').innerHTML = rows.join('');
  }
}
