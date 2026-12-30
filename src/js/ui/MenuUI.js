export class MenuUI {
  constructor(game) {
    this.game = game;
  }

  init() {
    const toggleModal = (id, show) => {
      document.getElementById('start-screen').classList.toggle('hidden', show);
      document.getElementById(id).classList.toggle('hidden', !show);
    };

    document.getElementById('open-howto-btn').addEventListener('click', () => {
      toggleModal('howto-screen', true);
    });

    document.getElementById('close-howto-btn').addEventListener('click', () => {
      toggleModal('howto-screen', false);
    });

    document.getElementById('open-records-btn').addEventListener('click', () => {
      this.game.recordsUI.render();
      toggleModal('records-screen', true);
    });

    document.getElementById('close-records-btn').addEventListener('click', () => {
      toggleModal('records-screen', false);
    });

    document.getElementById('open-quests-btn').addEventListener('click', () => {
      this.game.questsUI.render();
      toggleModal('quests-screen', true);
    });

    document.getElementById('close-quests-btn').addEventListener('click', () => {
      toggleModal('quests-screen', false);
    });
  }
}
