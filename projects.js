/*
  Демо-проєкти для секції «Демо».
  Щоб додати або замінити роботу, скопіюйте один об’єкт і змініть його поля:
    id      — коротка назва латиницею; за нею шукаються картинки в img/demos/:
              <id>-desktop.webp (1200×750), <id>-mobile.webp (540×1169), <id>-long.webp (ширина 900)
    long    — висота картинки <id>-long.webp у пікселях
    url     — посилання на живий сайт; якщо порожньо, кнопки «Відкрити сайт» не буде
    title, text, format, features — тексти українською (uk) та англійською (en)
*/
window.PROJECTS = [
  {
    id: 'club',
    long: 1125,
    url: '',
    title: { uk: 'Компʼютерний клуб', en: 'Computer club' },
    text: {
      uk: 'Односторінковий сайт: схема залу з вільними й зайнятими місцями, обладнання та ігри, ціни й дорога до клубу.',
      en: 'A one-page site: a floor map with free and taken seats, equipment and games, prices and directions.'
    },
    format: { uk: 'Односторінковий сайт', en: 'One-page website' },
    features: {
      uk: ['Схема залу з вільними й зайнятими місцями', 'Обладнання, ігри та послуги', 'Ціни', 'Як знайти клуб', 'Тексти й ціни змінюються в одному файлі налаштувань'],
      en: ['Floor map with free and taken seats', 'Equipment, games and services', 'Prices', 'How to find the club', 'Texts and prices live in one settings file']
    }
  },
  {
    id: 'barber',
    long: 2250,
    url: '',
    title: { uk: 'Барбершоп', en: 'Barbershop' },
    text: {
      uk: 'Сайт-візитка: послуги з цінами, барбери, фото робіт, відгуки й вікно запису. Є світла й темна теми.',
      en: 'A brochure site: services with prices, barbers, work photos, reviews and a booking window. Light and dark themes.'
    },
    format: { uk: 'Сайт-візитка', en: 'Brochure website' },
    features: {
      uk: ['Послуги з цінами', 'Барбери', 'Фото робіт', 'Відгуки', 'Часті питання', 'Вікно запису на послугу', 'Світла й темна теми'],
      en: ['Services with prices', 'Barbers', 'Work photos', 'Reviews', 'FAQ', 'Booking window', 'Light and dark themes']
    }
  },
  {
    id: 'guesthouse',
    long: 2250,
    url: '',
    title: { uk: 'Гостьова садиба', en: 'Guesthouse' },
    text: {
      uk: 'Сайт садиби: номери, сауна й чан, прогулянки поруч, калькулятор для груп і бронювання через месенджери.',
      en: 'A guesthouse site: rooms, sauna and hot tub, walks nearby, a group calculator and booking via messengers.'
    },
    format: { uk: 'Односторінковий сайт', en: 'One-page website' },
    features: {
      uk: ['Номери', 'Сауна й чан', 'Прогулянки поруч', 'Пропозиції для груп з калькулятором', 'Галерея', 'Бронювання через месенджери', 'Віджет із часом сходу сонця на завтра', 'Світла й темна теми'],
      en: ['Rooms', 'Sauna and hot tub', 'Walks nearby', 'Group offers with a calculator', 'Gallery', 'Booking via messengers', 'Widget with tomorrow’s sunrise time', 'Light and dark themes']
    }
  }
];
