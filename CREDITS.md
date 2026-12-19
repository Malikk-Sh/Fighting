# Arena Strike

## Записи звуков

Все звуки в `client/assets/audio` происходят из записей под
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
Сэмплы обрезаны, очищены от лишних частот, сведены по уровням и сохранены в MP3.
Для разных клинков и ударов использованы разные скорости воспроизведения и сочетания слоёв.
Записи хранятся на сервере игры.

- **qubodup** — [SWOSH-01 44.1kHz](https://freesound.org/people/qubodup/sounds/59988/).
  Использована [копия WAV](https://github.com/deadcamper/ggj2026_RGB-Run/blob/4dc1c47a185ea794bb61e3920e60ed87d23d9ffd/RGB_Run_SRP3D/Assets/Audio/SFX/Game/whoosh/59988__qubodup__swosh-01-441khz.wav).
  [Публикация с указанием лицензии записи](https://github.com/Leonxlnx/earshot/blob/main/earshot/data/resyn/CREDITS.md).
- **Kenney** — [Impact Sounds](https://kenney.nl/assets/impact-sounds).
  [Исходные OGG и CC0](https://github.com/Boyquotes/kenney-impact-sounds-for-godot/tree/999dd1684873f8b020a3aa5b26e713da21688924).
- **Versilian Studios** — [VS Chamber Orchestra 2 Community Edition](https://github.com/sgossner/VSCO-2-CE).
  Запись Sam Gossner и Simon Dalzell, нарезка Elan Hickler / Soundemote.
  [Использованные WAV и лицензия](https://github.com/SanicBoom/vsco-percussion/tree/445018607da4b13ba9c14e4f7d1a5ad8823c2c54).

| Файлы игры | Исходные записи |
|---|---|
| sweep, cleave | qubodup, SWOSH-01 |
| step0, step1 | Kenney, footstep_wood_000 и 001 |
| cut0, cut1 | Kenney, impact_punch_heavy_000 и 003, impact_metal_light_003 и 001, impact_plate_heavy_002 и 004, impact_bell_heavy_001. VSCO, slapstick1 |
| finish | Kenney, impact_punch_heavy_004, impact_metal_heavy_001, impact_plate_heavy_004, impact_bell_heavy_001. VSCO, slapstick1 и bdrum3_fff_1 |
| knock | VSCO, claves_mf и bdrum3_mp_1. Kenney, impact_wood_heavy_001 |
| gong | VSCO, gong_hit_ff_hard и bdrum3_fff_1 |
| victory | VSCO, gong_hit_f, windchimes_fastAsc1 и bdrum3_fff_1 |
| defeat | VSCO, gong_hit_mp_hard, bdrum3_fff_1 и bdrum3_mp_1 |

## Графика и шрифты

Ронин и Они-Маска в бою используют оригинальные рисунки Arena Strike.
Для меню, перевала, причала, победы и поражения созданы пять новых иллюстраций
с помощью генерации изображений. Эмблема, элементы управления и эффекты выполнены в SVG и Canvas.

В оформлении использованы принципы контраста и иерархии из
[Awesome Game Design](https://github.com/kjaylee/awesome-game-design/blob/c36c340870b0f0d2dc210d58984b6fc4d481e861/resources/art-direction.md)
и примеры композиции и палитры японских гравюр из
[Ukiyo-e](https://github.com/JoeJoeflyn/omarchy-ukiyo-e-theme/tree/a844b88f1cb4e4c593facc650c6946bcc887fd89).
Иллюстрации из этих подборок в игру не включены.

Шрифты загружаются локально. Файлы WOFF2 получены через [Fontsource](https://fontsource.org/).
Лицензии SIL Open Font License 1.1 приложены к каждой гарнитуре.

- [Anton](client/assets/type/anton-OFL.txt) — название игры.
- [Oswald](client/assets/type/oswald-OFL.txt) — заголовки и кнопки.
- [Manrope](client/assets/type/manrope-OFL.txt) — основной текст.
