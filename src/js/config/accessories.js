export const ACCESSORIES = [
  {
    id: 'none',
    name: 'Без наряда',
    desc: 'Естественное оперение',
    check: () => true
  },
  {
    id: 'scarf',
    name: '🧣 Уютный шарфик',
    desc: 'Набрать 10 очков за полёт',
    check: (st) => st.overall >= 10
  },
  {
    id: 'wreath',
    name: '🌼 Венок из одуванчиков',
    desc: 'Собрать 15 лесных угощений',
    check: (st) => st.treats >= 15
  },
  {
    id: 'crown',
    name: '👑 Корона леса',
    desc: 'Набрать 25 очков за полёт',
    check: (st) => st.overall >= 25
  }
];
