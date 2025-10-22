# Solana Receipt Monorepo

`solana-receipt` — pnpm‑монорепозиторий, собирающий несколько пакетов и приложений, которые вместе реализуют цепочку «оплата через Solana Pay → выпуск NFT‑квитанции → публичная верификация».

## Структура

- **packages/**
  - `receipt-schema` — Zod‑схема Receipt v1, каноническая сериализация и SHA-256 в base58.
  - `core-solana` — вспомогательные функции для Metaplex/Web3 (mint NFT, генерация метаданных).
  - `sdk-js` — браузерный SDK с кнопкой `<ReceiptPayButton />` и хелперами Solana Pay.
- **apps/**
  - `api` — NestJS REST API (mint/verify/list), Prisma/Postgres.
  - `verify-ui` — Next.js‑приложение для просмотра статуса чека.
  - `demo-store` — Next.js демо-магазин, который вызывает SDK.
- **infra/**
  - Prisma schema и docker-compose для локальной инфраструктуры.

## Предварительные требования

- Node.js ≥ 18 (в примерах используется 20+).
- pnpm (`corepack enable pnpm`).
- Запущенный Postgres (локально или через docker-compose).
- Для Docker‑окружения: установлен Docker Engine и docker compose.

## Быстрый старт

```bash
git clone <repo>
cd solana-receipt
corepack enable pnpm          # один раз
pnpm install
cp .env.example .env          # при необходимости заполните переменные
```

### Prisma

```bash
pnpm --filter @solana-receipt/api prisma:generate
pnpm --filter @solana-receipt/api prisma:migrate dev   # если нужны миграции
```

### Локальные дев-сервисы

Запускайте приложения в отдельных терминалах (или используйте `pnpm dev` из корня):

```bash
pnpm --filter @solana-receipt/api dev
pnpm --filter @solana-receipt/verify-ui dev
pnpm --filter @solana-receipt/demo-store dev
```

- API — http://localhost:3000 (проверьте `GET /health`).
- Verify UI — http://localhost:3001 (пример: `/verify?tx_sig=...`).
- Demo Store — http://localhost:3002.

### Docker Compose

```bash
cd infra/docker
docker compose up --build
```

В набор входят Postgres, API, verify-ui и demo-store. Порты: 5432, 3000, 3001, 3002.

## Скрипты

Корневые:

- `pnpm build` — сборка всех пакетов/приложений.
  - Для пакетов используется `tsup`, для Frontend — `next build`, для API — `nest build`.
- `pnpm dev` — параллельный запуск всех трёх приложений из `apps/`.
- `pnpm lint` — прокси на lint-скрипты пакетов/приложений (если определены).
- `pnpm format` — `prettier --write` по основным расширениям.
- `pnpm test` — прогон тестов во всех пакетах, где они реализованы (`receipt-schema` использует Vitest).

## Переменные окружения

См. `.env.example`. Основные значения:

- `DATABASE_URL` — строка подключения к Postgres.
- `SOLANA_CLUSTER`, `RPC_URL` — сеть и RPC для работы с Solana.
- `ARWEAVE_OR_PINATA_KEY` — ключ для будущих загрузок метаданных.
- `APP_BASE_URL` — корневой URL verify-ui (используется API при генерации viewerUrl).

Приложения на Next.js читают значения с префиксом `NEXT_PUBLIC_...` (см. docker-compose и README компонентов).

## Текущие ограничения и TODO

- Mint NFT пока не интегрирован в API: статус квитанции всегда `pending`, `receiptMint` пустой. Реализация запланирована поверх `@solana-receipt/core-solana`.
- Demo-store при клике «Pay with Solana» формирует Solana Pay URL и делает редирект. Без установленного кошелька с поддержкой схемы `solana:` это выглядит как «ничего не произошло». Для локальных тестов выводите URL/QR и сканируйте мобильным кошельком.
- Верификация `merchantSignatureValid` также пока возвращает `false` — требуется интеграция с фактическими подписи/протоколами.

## Конвенции

- TypeScript в строгом режиме (`tsconfig.base.json`).
- Форматирование — Prettier, ESLint (`.eslintrc.cjs`).
- Пакеты публикуются через `tsup` (esm + cjs бандлы).
- Oтладочный запуск API следует делать через `pnpm --filter @solana-receipt/api dev`, чтобы корректно работали workspace-пути.

## Тесты

```bash
pnpm --filter @solana-receipt/receipt-schema test
```