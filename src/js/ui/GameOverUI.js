export class GameOverUI {
  constructor(game) {
    this.game = game;
  }

  show() {
    const game = this.game;
    document.getElementById('hud').style.display = 'none';
    document.getElementById('corner-record').classList.add('hidden');
    document.getElementById('final-score').textContent = game.score;
    document.getElementById('final-best').textContent = game.stats[game.selectedBirdId] || 0;
    document.getElementById('new-record').classList.toggle('hidden', !(game.isNewRecord && game.score > 0));

    const mc = document.getElementById('medal-circle');
    const mn = document.getElementById('medal-name');
    const hint = document.getElementById('medal-next-hint');
    mc.className = 'medal-circle';

    if (game.score >= 80) {
      mc.classList.add('medal-platinum');
      mc.textContent = '💎';
      mn.textContent = 'Платина';
      hint.textContent = 'Высшая награда заповедного леса! Невероятный результат!';
    } else if (game.score >= 50) {
      mc.classList.add('medal-gold');
      mc.textContent = '★';
      mn.textContent = 'Золото';
      hint.textContent = `До Платиновой медали (80 очк.) осталось: ${80 - game.score}`;
    } else if (game.score >= 25) {
      mc.classList.add('medal-silver');
      mc.textContent = '✦';
      mn.textContent = 'Серебро';
      hint.textContent = `До Золотой медали (50 очк.) осталось: ${50 - game.score}`;
    } else if (game.score >= 10) {
      mc.classList.add('medal-bronze');
      mc.textContent = '●';
      mn.textContent = 'Бронза';
      hint.textContent = `До Серебряной медали (25 очк.) осталось: ${25 - game.score}`;
    } else {
      mc.classList.add('medal-none');
      mc.textContent = '—';
      mn.textContent = 'Нет медали';
      hint.textContent = `До Бронзовой медали (10 очк.) осталось: ${10 - game.score}`;
    }

    document.getElementById('gameover-screen').classList.remove('hidden');
  }
}
