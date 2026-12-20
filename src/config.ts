/**
 * Налаштування сайту в одному місці. Змініть значення тут, і після збирання
 * (npm run build, а на GitHub — сам після push у main) воно оновиться на всіх сторінках.
 */

const links = {
  discord: "https://discord.gg/y4vEfn7qS9",
  tiktok: "https://www.tiktok.com/@nottkaua",
  /** Без «/» у кінці: до вікі дописуються її сторінки, як-от /mechanics/wordle. */
  wiki: "https://wiki.notka.pp.ua",
  map: "https://map.notka.pp.ua/",
};

export const config = {
  /** Адреса сайту без «/» у кінці: з неї складаються канонічні посилання й прев’ю. */
  siteUrl: "https://notka.pp.ua",

  server: {
    /** Адреса для гравців: картка сервера на головній, кнопка копіювання й перевірка статусу. */
    address: "mc.notka.pp.ua",
    /** Версія гри: картка сервера на головній і відповідь у «Питаннях». */
    version: "26.1.2",
  },

  links,

  /** Моніторинги у футері, по порядку. */
  monitorings: [
    { name: "allmc", url: "https://allmc.in.ua/mc-notka-pp-ua" },
    { name: "monicore", url: "https://monicore.com.ua/server/372/notka-vanilla" },
    { name: "disflip", url: "https://disflip.com/guild/1226603339240964256" },
  ],

  /** Адреса ядра NoTka без «/» у кінці: звідси головна бере топ гравців. */
  api: "https://api.notka.pp.ua",

  /**
   * Токен Cloudflare Web Analytics (не секретний: він у коді кожної сторінки). Скрипт статистики стоїть лише
   * в збірці на GitHub, тож перегляди з localhost у статистику не потрапляють. Порожній рядок — без статистики.
   */
  analyticsToken: "571e3b9919fb4202bed1c1863a8d4bb5",

  /**
   * Пункти меню: шапка на ПК, меню телефону й футер. Адреса з http відкривається в новій вкладці.
   * icon — піксельна іконка з static/js/pixel-art.js для меню телефону.
   */
  menu: [
    { id: "home", label: "Головна", href: "/", icon: "house" },
    { id: "wiki", label: "Вікі", href: `${links.wiki}/`, icon: "book" },
    { id: "players", label: "Гравці", href: "/players/", icon: "head" },
    { id: "rules", label: "Правила", href: "/rules/", icon: "scroll" },
    { id: "map", label: "Мапа", href: links.map, icon: "pin" },
  ],
};
