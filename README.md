# Овен — производство и строительство

Статичный сайт (`frontend/`) + Flask API (`backend/`) + nginx в Docker.

## Структура сайта

- `index.html` — стартовая-визитка: фото `hero.jpg`, короткая подпись и две крупные фото-кнопки «Производство» и «Строительство» с текстурной типографикой. Без CTA-блока и футера, на весь экран.
- `production.html` — производство:
  - изделия из нержавеющей стали для пищевого и промышленного производства;
  - металлоконструкции ангаров, складов, торговых комплексов, автомоек;
  - железобетонные изделия.
- `construction.html` — строительство:
  - частное строительство, уютный дом под ключ;
  - строительство промышленных зданий и сооружений;
  - инженерные сети.
- `service.html?slug=<id>` — страница отдельной услуги: фото, описание, хлебные крошки, другие услуги раздела, тематическая анимация рядом с кнопкой «Обсудить задачу».

Список категорий и 29 услуг хранится в одном месте — `frontend/assets/js/services.js`.
Страницы направлений, поиск и страницы услуг строятся из этого справочника.

### Поиск по услугам

Компактная строка поиска находится в левом верхнем углу шапки на всех страницах.
Поиск ищет по названию, описанию и ключевым словам, поддерживает клавиатуру (↑, ↓, Enter, Esc)
и простые окончания слов: «ворота» находит и «ворота», и «ворот», «нержавеющая сталь» — все изделия из нержавейки.

### Шапка, логотип и темы

- Поиск — слева вверху на всех страницах.
- Логотип вынесен вправо под кнопку «Обсудить проект» (на десктопе — стеклянная плашка под кнопкой, на мобильном — компактный знак в шапке).
- Справа в шапке есть переключатель темы (луна/солнце). Светлая тема — текущая, тёмная — вторая тема сайта.
  Выбор сохраняется в `localStorage` под ключом `oven-theme` и применяется на всех страницах.
  Ранний inline-скрипт в `<head>` каждой страницы не даёт мелькнуть светлой теме при загрузке.
- На стартовой нет футера и CTA-блока; контакты доступны через «Обсудить проект» и шапку. На внутренних страницах футер остался.

### Реквизиты

В футере внутренних страниц пункт «Контакты» в колонке «Направления» заменён на кнопку **«Реквизиты»**.
Она открывает модальное окно с полными реквизитами ООО «ОВЕН» (17 строк: наименования, адреса, ИНН/КПП, ОГРН, банк, счета и т. д.).
Закрывается по крестику, клику по фону и Escape. Таблица реквизитов находится в конце HTML каждой внутренней страницы
в блоке `#requisites-modal`.

### Анимации

- На стартовой буквы в названиях направлений слегка «ручные»: разные наклон, высота и кегль; при наведении мягко выравниваются.
- На каждой странице услуги рядом с кнопкой «Обсудить задачу» показывается свой тематический SVG-мотив:
  ёмкость с волной (нержавеющая сталь), ферма с краном (металлоконструкции), кольца (ЖБИ), домик с дымком (частное строительство),
  завод с шестерёнкой (промышленные здания), трубопровод с потоком (инженерные сети). У кнопки — мягкий блик и лёгкое движение стрелки.
- Все движения отключаются при `prefers-reduced-motion: reduce`.

### Как заменить фото услуги

Все фото услуг лежат в `frontend/assets/img/services/` и названы по `id` услуги из `services.js`.
Сейчас там заглушки 1200×800. Чтобы поставить реальное фото, замените файл с тем же именем, например:

```text
frontend/assets/img/services/stainless-vessels.jpg  — «Изготовление ёмкостей для пищевого производства»
frontend/assets/img/services/private-canopies.jpg   — «Навесы под авто»
frontend/assets/img/services/metal-installation.jpg — «Монтаж металлоконструкций»
```

Формат — JPG, рекомендуемый размер 1200×800 (пропорция 3:2). После замены файла пересобирать
ничего не нужно: достаточно обновить страницу. Полный список имён файлов:

| Раздел | id услуги → файл |
| --- | --- |
| Нержавеющая сталь | `stainless-design.jpg`, `stainless-manufacturing.jpg`, `stainless-vessels.jpg`, `stainless-glass-blasting.jpg` |
| Металлоконструкции | `metal-design.jpg`, `metal-manufacturing.jpg`, `metal-installation.jpg`, `metal-antidrone.jpg` |
| Железобетон | `concrete-rings.jpg`, `concrete-fbs.jpg` |
| Частное строительство | `private-project.jpg`, `private-turnkey.jpg`, `private-foundation-roof.jpg`, `private-canopies.jpg`, `private-gates.jpg`, `private-landscaping.jpg`, `private-fences.jpg`, `private-gate-canopy-production.jpg` |
| Промышленные здания | `industrial-concrete.jpg`, `industrial-metal.jpg`, `industrial-sandwich.jpg`, `industrial-coldrooms.jpg`, `industrial-fuel.jpg`, `industrial-rigging.jpg`, `industrial-commissioning.jpg` |
| Инженерные сети | `networks-boiler.jpg`, `networks-pipelines.jpg`, `networks-ventilation.jpg`, `networks-wells.jpg` |

Если добавили услугу в `services.js` без картинки, можно временно скопировать `placeholder.jpg`
в файл с новым `id` — он покажется на карточке и на странице услуги.

## Локальный запуск (без SSL)

Нужен запущенный Docker. Из корня проекта:

```bash
docker compose -f docker-compose.local.yml up -d --build
```

Сайт: http://localhost:8080
Проверка API: http://localhost:8080/api/health

Остановить:

```bash
docker compose -f docker-compose.local.yml down
```

Другой порт (если 8080 занят):

```bash
LOCAL_HTTP_PORT=8090 docker compose -f docker-compose.local.yml up -d --build
```

```powershell
$env:LOCAL_HTTP_PORT = "8090"; docker compose -f docker-compose.local.yml up -d --build
```

Локально nginx раздаёт `frontend/` напрямую из папки, поэтому правки в HTML/CSS/JS
видны сразу после обновления страницы — пересобирать образ не нужно.

## VPS с SSL

Конфиг: `docker-compose.vps.yml` + `nginx/vps-ssl.conf`. Нужны сертификаты
Let's Encrypt в `./certbot/conf/live/xn--b1agyb.site/` и свободные порты 80/443.

```bash
docker compose -f docker-compose.vps.yml up -d --build
```

Порты 80/443 используются в бою; локально их не запускать. GitHub Actions
(`.github/workflows/deploy.yml`) при push в `main` сам выполняет деплой с этим конфигом.

## Файлы

| Файл | Назначение |
| --- | --- |
| `docker-compose.local.yml` | локальный запуск: backend + nginx на http://localhost:8080, без SSL |
| `nginx/local.conf` | HTTP-конфиг nginx для локального запуска |
| `docker-compose.vps.yml` | боевой запуск: backend + nginx (80/443) + certbot, SSL |
| `nginx/vps-ssl.conf` | HTTPS-конфиг nginx с редиректом 80 → 443 |
| `frontend/` | сайт: `index.html`, `production.html`, `construction.html`, `service.html`, `assets/` |
| `frontend/assets/js/services.js` | справочник направлений, категорий и услуг |
| `frontend/assets/js/app.js` | меню, поиск, рендер каталога и страницы услуги, темы, анимационные мотивы, модалки Яндекс Формы и реквизитов |
| `frontend/assets/img/logo_light.png` | светлая прозрачная версия логотипа для шапки и подвала |
| `frontend/assets/img/services/` | фото услуг (сейчас заглушки) |
| `backend/` | Flask API (`/api/health`, `/api/hello`) и раздача frontend |
