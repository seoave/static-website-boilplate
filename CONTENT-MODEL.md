# Структура сайту й модель контенту Lumafern Bio

Перший реліз англомовний. На кожній сторінці спільний шаблон виводить `Demo site · Fictional company`. Вигадані програми, люди, дослідницькі нотатки й партнери мають відповідні позначки поруч із контентом.

## Карта сайту

Шляхи до контенту в таблиці наведено відносно `src/content/`.

| URL | Сторінка | Джерело | Умова |
| --- | --- | --- | --- |
| `/` | Home | `home.json` | Завжди |
| `/pipeline/` | Pipeline | `pipeline/*.json` | Завжди |
| `/team/` | Team | `team/*.json` | Завжди |
| `/publications/` | Publications | `publications/*.json` | Завжди |
| `/news/` | News | `news/*.md` | Завжди, записи на одній сторінці |
| `/partners/` | Partners | `partners/*.json` | Завжди |
| `/contact/` | Contact | `contact.json` | Завжди |
| `/privacy/` | Privacy Policy | `legal/privacy.md` | Завжди, чернетка для юридичної перевірки |
| `/legal/` | Legal Notice / Impressum | `legal/notice.md` | Якщо `settings.legal.noticeEnabled` і є відповідний текст |
| `/cookies/` | Cookie Policy | `legal/cookies.md` | Якщо ввімкнено політику або банер і є текст політики |
| `/terms/` | Terms | `legal/terms.md` | Якщо `settings.legal.termsEnabled` і є відповідний текст |

Основна навігація містить Home, Pipeline, Team, Publications, News, Partners і Contact. У футері є Privacy Policy і посилання на ввімкнені юридичні сторінки. Початкові URL зберігають кінцевий `/`. Для новини можна використати якір на `/news/`, а стабільний slug береться з імені її файлу.

## Окремі файли в Pages CMS

`?` позначає необов’язкове поле. У вкладених списках позначка стосується поля кожного елемента. Відсутні необов’язкові поля пропускаються під час відображення.

| Файл / назва в CMS | Поля |
| --- | --- |
| `settings.json` / Site settings | `name` (назва), `demoNotice` (позначка), `siteUrl` (канонічна адреса), `language` (`en`), `logo?` (зображення), `colors?` (HEX для `primary`, `accent`, `background`, `text`), `socialLinks?` (список `label` і `url`), `defaultSeoDescription` (опис), `shareImage?` (зображення), `sections?` (опційний `intro` і `seoDescription` для кожної з п’яти сторінок колекцій), `legal` і `cookies` (перемикачі нижче). За відсутності логотипа використовуємо назву компанії. |
| `home.json` / Home | `heading` (H1), `headingEmphasis?` (фрагмент H1 для виділення курсивом), `description` (короткий вступ), `mission` (текст місії), `heroImage?` (зображення та alt), `heroCaption?` (підпис), `metrics` (упорядкований список із `source` і `label`). `source` обирається з `pipeline`, `team`, `publications`. Значення рахує Astro з відображуваних записів відповідної колекції. |
| `contact.json` / Contact | `heading`, `intro`, `publicEmails?` (список `label`, `email`), `phone?`, `addresses?` (список `label`, `address`, `mapUrl?`). У формі є ім’я, email, повідомлення й обов’язкова згода з посиланням на `/privacy/`. |
| `legal/*.md` / Legal | Кожен юридичний документ відкривається як окремий файл. Має `title`, `description?` для SEO, `updatedOn?` (дата) і `body` (текст Markdown). Тип документа визначає ім’я файлу. |

`name` і `demoNotice` зберігаються в `settings.json`. `home.heading` і `home.description` читаються з `home.json`, а `settings.content.merge` зберігає поля, яких немає у формі Pages CMS. Ключі `settings.sections` відповідають каталогам `pipeline`, `team`, `publications`, `news` і `partners`.

## Колекції в Pages CMS

Використовуємо один файл на запис і стабільне ім’я файлу. Автори публікацій зберігаються списком імен у порядку підпису. CMS показує текстові поля, дати, списки, вибір із фіксованих значень і редактор зображень. [Файли та колекції Pages CMS](https://pagescms.org/docs/configuration/content/)

| Колекція | Поля запису | Порядок на сторінці |
| --- | --- | --- |
| Pipeline | `code` (унікальний публічний код), `name`, `indication?`, `modality?` (тип програми), `stage` (`discovery`, `preclinical`, `phase-1`, `phase-2`, `phase-3`), `description`, `sortOrder?`. Для демо `stage` має значення `discovery`. | За `sortOrder`, потім за кодом. |
| Team | `name`, `role`, `group` (`leadership`, `board`, `scientific-advisors`), `bio`, `photo?`, `linkedinUrl?`, `sortOrder?`. | Leadership, Board, Scientific Advisors. Усередині групи за `sortOrder`, потім за ім’ям. |
| Publications | `title`, `authors` (список), `year` (ціле число), `journal?`, `summary?`, `doi?`, `url?`. | Від новіших років до старіших, далі за назвою. За наявності DOI посилання веде на `doi.org`, інакше використовується `url`, якщо він є. |
| News | `title`, `date` (`YYYY-MM-DD`), `type` (`press-release` або `news`), `summary?`, `body` (Markdown). | Від новішої дати до старішої, далі за slug. |
| Partners | `name`, `type` (`investor` або `partner`), `logo?`, `url?`, `sortOrder?`. | За типом, `sortOrder` та назвою. Якщо логотипа немає, відображається назва. |

Будь-який запис без `sortOrder` розташовується після записів із заданим порядком у тій самій групі. Ілюстративні дослідницькі нотатки мають позначку `Fictional research note` і порожні `doi` та `url`. [Формати файлів Pages CMS](https://pagescms.org/docs/configuration/content/formats/)

## Медіа, публікація й межі CMS

- Для медіатеки Pages CMS джерело `public/images` і шлях на сайті `/images/`. Поле зображення містить шлях і alt. Для змістовних зображень потрібен опис, для декоративних допустимий порожній alt. Під час підготовки матеріалів записуємо походження або дозвіл на використання ілюстрацій. [Медіатека Pages CMS](https://pagescms.org/docs/configuration/media/)
- Тексти новин і правових сторінок редагуються через `rich-text` у форматі Markdown. Astro перевіряє обов’язкові поля, дати, значення зі списків, унікальність кодів, URL і наявність контенту для ввімкнених маршрутів під час збірки. У шаблонах рендеримо дозволену розмітку без довільного виконуваного HTML. [Редактор rich text](https://pagescms.org/docs/configuration/fields/rich-text/)
- Початкові значення `legal.noticeEnabled`, `legal.termsEnabled`, `cookies.bannerEnabled` і `cookies.policyEnabled` дорівнюють `false`. Рішення про юридичні сторінки, аналітику й маркетингові технології приймаються за специфікацією проєкту. Якщо перемикач увімкнено, а тексту немає, збірка проходить: сторінка й посилання на неї не з’являються, у журналі є попередження `[content]`. Банер без тексту політики показується без посилання.
- Записи CMS потрапляють у GitHub. Зміни в `main` запускають Cloudflare Workers Builds. Заявки форми й статуси надсилання зберігаються в D1. Адреса для сповіщень, ключ Resend і секрет Turnstile задаються в середовищі Worker. `publicEmails` містить лише адреси, призначені для відображення відвідувачам.

## Матеріали для наступного етапу

Потрібні тексти Home і Contact, два записи Pipeline, три профілі Team, дві дослідницькі нотатки, дві новини та по одному запису для партнера й інвестора. Підбираємо матеріали для hero, портретів і wordmarks за брифом. Чернетку Privacy Policy доповнюємо після визначення доступу до D1 та строку зберігання заявок.
