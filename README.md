# Router Shop

Дипломный проект интернет-магазина роутеров. Витрина на React запрашивает каталог и отправляет заказ в REST API на FastAPI. API сохраняет заказ и его позиции в SQLite, затем публикует событие в RabbitMQ. Отдельный сервис на aiogram отправляет уведомление подписчикам тестового Telegram-бота.

[Запуск](#запуск) · [Маршруты API](#маршруты-api) · [Исходный код](#исходный-код)

![Витрина Router Shop](docs/storefront.jpg)

## Архитектура

```mermaid
flowchart TD
    UI["Витрина React"] -->|HTTP| API["FastAPI"]
    API -->|Каталог и заказы| DB[(SQLite)]
    API -->|Событие заказа| Q["RabbitMQ · new_order"]
    Q --> Worker["Сервис aiogram"]
    Worker -->|Список подписчиков| Users[(SQLite бота)]
    Worker -->|Уведомление| TG["Telegram"]
```

Pydantic валидирует запросы. SQLAlchemy хранит количество и стоимость каждой позиции. API публикует событие после фиксации транзакции. При сбое RabbitMQ заказ может сохраниться без уведомления.

## Запуск

Понадобится Docker с Compose v2. В корне проекта скопируйте пример настроек. Укажите в `.env` локальный пароль для `RABBITMQ_DEFAULT_PASS` из букв и цифр. Значение `TOKEN` требуется только для сервиса уведомлений.

```sh
cp .env.example .env
docker compose up -d --build rabbitmq backend frontend
```

Откройте [витрину](http://127.0.0.1:5173) и [Swagger UI](http://127.0.0.1:8080/docs). Добавьте демонстрационный товар в пустой каталог через Swagger UI или командой ниже.

```sh
curl -X POST http://127.0.0.1:8080/api/products \
  -H 'Content-Type: application/json' \
  -d '{"name":"Game Router X1","description":"Demo router","price":12990}'
```

Обновите витрину, выберите товар и оформите заказ с вымышленными контактами. Номер телефона должен начинаться с `+7` или `8`, за которыми следуют десять цифр. Сохранённый заказ доступен через `GET /api/checkouts`. Если сервис Telegram остановлен, событие можно увидеть в очереди `new_order` через [RabbitMQ Management](http://127.0.0.1:25672).

Чтобы проверить доставку в Telegram, добавьте токен отдельного тестового бота в локальный `.env`, выполните `docker compose up -d --build tg-service` и отправьте боту `/start` перед оформлением нового заказа. Бот показывает данные заказа всем подписчикам, поэтому для этой проверки используйте только вымышленные контакты.

Остановить контейнеры можно командой `docker compose down`. Базы SQLite хранятся в именованных томах при настройках из `.env.example`.

## Маршруты API

| Метод | Путь | Результат |
| --- | --- | --- |
| `GET` | `/api/products` | Каталог товаров |
| `GET` | `/api/products/{product_id}` | Товар по ID в массиве |
| `POST` | `/api/products` | Создание товара |
| `GET` | `/api/checkouts` | Список заказов с позициями |
| `GET` | `/api/checkouts/{checkout_id}` | Один заказ с позициями |
| `POST` | `/api/checkouts` | Создание заказа и публикация события |

API берёт цену товара из каталога. Поле `price` в каждой позиции заказа содержит стоимость позиции с учётом количества.

## Исходный код

| Файл | Что посмотреть |
| --- | --- |
| [routers.py](backend/src/routers.py) | Маршруты FastAPI |
| [models.py](backend/src/models.py) | Связь товаров, заказов и позиций |
| [service.py](backend/src/service.py) | Сохранение заказа и формирование события |
| [consumer.py](tg_service/src/messages/consumer.py) | Чтение событий из RabbitMQ |
| [docker-compose.yml](docker-compose.yml) | Конфигурация четырёх сервисов |
| [frontend](frontend/README.md) | Витрина на React и Vite |
