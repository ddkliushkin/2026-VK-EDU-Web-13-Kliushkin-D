# Voprosik — Сервис вопросов и ответов

Учебный проект в рамках курса Web-разработки VK Education. Платформа представляет собой сервис для обмена знаниями, где пользователи могут регистрироваться, настраивать профиль с аватаром, задавать вопросы, отвечать на них, использовать систему тегов, голосовать и отмечать правильные ответы.

**Разработчик:** Клюшкин Данила (группа Web-13)

## Структура проекта

```text
├── application/                 # Настройки Django, маршруты, WSGI, ASGI и Celery
├── core/                        # Пользователи, профили, общие шаблоны и статика
├── questions/                   # Вопросы, ответы, теги, поиск, задачи и fill_db
├── public/                      # Статическая вёрстка из ДЗ-1
├── benchmark/                   # Нагрузочное тестирование
│   ├── run.sh                   # Скрипт пяти тестов Apache Benchmark
│   ├── results/                 # Сохранённые результаты измерений
│   └── README.md                # Анализ результатов и выводы
├── manage.py                    # Управление Django
├── simple_wsgi.py               # Самостоятельное WSGI-приложение без Django
├── gunicorn.conf.py             # Конфигурация Gunicorn для Django
├── gunicorn.wsgi.conf.py        # Конфигурация отдельного WSGI-приложения
├── nginx.conf                   # Статика, gzip, проксирование и proxy_cache
├── centrifugo.json              # Конфигурация Centrifugo
├── requirements.txt             # Зависимости Python
├── Dockerfile                   # Сборка образа Python-приложений
├── docker-compose.yml           # Запуск всех сервисов проекта
├── docker-compose.local-db.yml  # Дополнительная конфигурация локального запуска
├── .env.example                 # Пример переменных окружения
├── .env.docker.example          # Пример окружения для Docker
├── .dockerignore                # Исключения при сборке Docker-образа
├── .gitignore                   # Исключения для Git
└── README.md                    # Документация проекта
```

## Запуск проекта через Docker

### Необходимое ПО

- Git.
- Docker Desktop или Docker Engine с Docker Compose V2.

Устанавливать Python, PostgreSQL и Redis отдельно не требуется.

### 1. Клонирование репозитория

```bash
git clone https://github.com/ddkliushkin/2026-VK-EDU-Web-13-Kliushkin-D.git
cd 2026-VK-EDU-Web-13-Kliushkin-D
```

### 2. Настройка переменных окружения

Создайте файл `.env.docker` на основе `.env.docker.example`.

Для Windows (PowerShell):

```powershell
Copy-Item .env.docker.example .env.docker
```

Для Linux и macOS:

```bash
cp .env.docker.example .env.docker
```

Предоставленные настройки предназначены для локального запуска проекта.

### 3. Сборка и запуск контейнеров

```bash
docker compose up -d --build
```

При запуске автоматически применяются миграции Django и собираются статические файлы.

Проверка состояния контейнеров:

```bash
docker compose ps
```

### 4. Доступ к сервисам

| Сервис | Адрес |
|---|---|
| Основной сайт через Nginx | http://localhost/ |
| Django через Gunicorn | http://localhost:8000/ |
| Отдельное WSGI-приложение | http://localhost:8081/ |
| Статический документ | http://localhost/sample.html |
| Maildev | http://localhost:1080/ |
| Centrifugo | http://localhost:8001/ |

PostgreSQL, Redis, Celery Worker и Celery Beat запускаются автоматически.

При первом запуске база данных не содержит пользовательских данных.

### 5. Создание администратора

```bash
docker compose exec web python manage.py createsuperuser
```

Панель администратора доступна по адресу http://localhost/admin/.

### 6. Просмотр логов

```bash
docker compose logs -f
```

Логи отдельных сервисов:

```bash
docker compose logs web
docker compose logs nginx
docker compose logs celery
docker compose logs celerybeat
```

### 7. Нагрузочное тестирование

Для запуска пяти нагрузочных тестов Apache Benchmark:

```bash
docker compose --profile benchmark run --rm benchmark
```

Результаты сохраняются в директории `benchmark/results/`. Описание эксперимента и выводы приведены в `benchmark/README.md`.

### 8. Остановка контейнеров

```bash
docker compose down
```

Данные PostgreSQL и загруженные пользователями файлы сохраняются в Docker volumes между запусками.

Для полной очистки контейнеров и данных:

```bash
docker compose down -v
```
