export const APP_IMAGES = {
  heroSchool: '/src/assets/images/sahabat_hero_school_1796184087315.jpg',
  mascotRobot: '/src/assets/images/sahabat_mascot_robot_1796184087011.jpg',
  rakaBima: '/src/assets/images/char_raka_bima_1796184088190.jpg',
  sintaDoni: '/src/assets/images/char_sinta_doni_1796184088704.jpg',
  buGuru: '/src/assets/images/char_bu_guru_1796184088491.jpg',
  celebration: '/src/assets/images/sahabat_safe_celebration_1796184089652.jpg',
} as const;

export type IllustrationKey = keyof typeof APP_IMAGES;
