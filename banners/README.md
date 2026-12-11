# Анимированные баннеры HitBox / HitWave

10 баннеров 1100 × 314 из Figma, анимированные на HTML/CSS. Цикл 6 с, бесшовный.

- HitBox: [Figma, секция v1](https://www.figma.com/design/oT8ud9QhK7vQV94Jtw0XrV/HitBox?node-id=4313-19923)
- HitWave: [Figma, секция v1](https://www.figma.com/design/PxGgfro1kuLxgKirPoSmtS/HitWave?node-id=4156-19255)

Галерея всех баннеров: `banners/index.html`.

## Что где

```
banners/
  index.html            галерея (все 10 баннеров + ссылки на MP4/GIF)
  hitbox/*.html         5 баннеров HitBox
  hitwave/*.html        5 баннеров HitWave
  export/<brand>/*.mp4  2200 × 628, 30 fps, 6 с
  export/<brand>/*.gif  1100 × 314, 25 fps, бесконечный цикл
  shared/banner.css     общие стили и все keyframes
  shared/banner.js      масштабирование, фон из флагов HitWave, список стран, __seek()
  assets/               картинки и SVG, выгруженные из Figma
  fonts/                Inter и Montserrat (OFL), запасные шрифты вместо SF Pro
  scripts/build.py      генерирует HTML баннеров (вся геометрия из Figma)
  scripts/render.js     покадровый экспорт в MP4 и GIF
```

## Анимация

Общий таймлайн на 6 с: интро около 1 с, затем «жизнь» баннера, аутро около 0,6 с.

| Баннер | Что происходит |
| --- | --- |
| 01 Обновите HitBox / HitWave | строки заголовка выезжают из маски, телефон въезжает снизу по диагонали и покачивается, тап по кнопке «Обновить» в App Store |
| 02 Обновление серверов | заголовок, кнопка «Обновить» появляется с пружиной, два нажатия, иконка ⟳ делает оборот на каждое |
| 03 Доступ к серверам | список стран прокручивается барабаном: Франция → США → Швеция → Германия → Турция → Франция, флаг переворачивается под активную страну |
| 04 / 05 Доступно для iPhone / iPad | заголовок, телефон въезжает и покачивается, кнопка «Обновить» появляется и пульсирует после нажатия |

Фон: у HitBox медленно дрейфует сетка диагональных линий, у HitWave каждая плитка-флаг плавает в своей фазе.

## Пересобрать

```bash
python3 banners/scripts/build.py           # HTML из геометрии Figma
node banners/scripts/render.js             # все MP4 и GIF (нужны Playwright и ffmpeg)
node banners/scripts/render.js hitwave/03  # только подходящие
```

Параметры страницы: `?t=2.4` — остановить на нужной секунде, `?capture` — режим рендера без отступов.
При включённой в системе настройке «уменьшить движение» баннер показывает статичный кадр.

## Шрифты

В макетах используется SF Pro (HitBox — Medium, HitWave — Expanded Semibold). На macOS страницы берут
системный SF Pro. На других системах и в экспортированных MP4/GIF вместо SF Pro стоят Inter (HitBox)
и Montserrat (HitWave), поэтому начертание заголовков немного отличается от макета. Для финального
видео с точным шрифтом запусти `render.js` на Mac с установленными SF Pro / SF Pro Expanded.
