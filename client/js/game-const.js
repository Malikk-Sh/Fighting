// Константы, которые клиент разделяет с сервером (для предсказания движения
// и отрисовки). Источник истины — server/index.js: при изменении правьте оба файла.
export const ARENA_W = 1000;
export const WALL_PAD = 70;
export const BODY_BLOCK = 112;
export const MOVE_SPEED = 300;
export const ATTACK_COOLDOWN = 3000;

// Поле за границей движения оставляет в кадре оружие и упавшего бойца.
export const CAMERA_MARGIN = 126;
