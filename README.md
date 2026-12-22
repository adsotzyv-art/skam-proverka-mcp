# Skam Proverka MCP

[Русская версия](#скам-проверка) · [Connection guide](https://skam-proverka.ru/mcp-server) · [HTTP API](https://skam-proverka.ru/developers) · [Privacy](https://skam-proverka.ru/privacy)

Look up a website's reputation or request a fresh scam risk assessment from [Skam Proverka](https://skam-proverka.ru/). Results include the verdict, check date, risk and warning counts, and an editorial report link when available. This repository contains client examples for the hosted service.

## Connect

Add `https://skam-proverka.ru/mcp` to a remote MCP client using Streamable HTTP. No API key is required. In a browser the URL opens the setup guide. In Cursor, merge [mcp.json](mcp.json) into your project's `.cursor/mcp.json` under `mcpServers`. Keep the existing entries.

```json
{
  "mcpServers": {
    "skam-proverka": { "url": "https://skam-proverka.ru/mcp" }
  }
}
```

> Look up the saved assessment for phopt.ru using Skam Proverka. Include the check date, any conflicting assessments, and the source.

## Tools in 1.1.0

| Tool | Example arguments | What happens |
| --- | --- | --- |
| `get_website_reputation` | `{"domain":"phopt.ru"}` | Reads a saved assessment. An unknown domain returns `verdict: "unknown"` and `error: "not_found"`. |
| `check_website` | `{"domain":"phopt.ru"}` | Returns a result under one hour old immediately or queues a fresh check and returns a private `job_id`. |
| `get_check_result` | `{"job_id":"<UUID from check_website>"}` | Reads the job status and, when ready, its assessment. The ID expires after 24 hours. |

Start with the saved assessment. Only request a fresh check when the user asks for one. A new check contacts the website and external services. Pass one public domain, supported hosted subdomain or profile such as `taplink.cc/shop`. Omit schemes, ports, credentials, query strings and private links.

For `pending` or `running`, wait `retry_after_seconds` before calling `get_check_result`. Keep the ID private. Stop at `done` and read `result`. Stop on `failed` or an error. For `busy`, `already_running` or `rate_limited`, respect the suggested delay and look up saved data again.

- Check the returned `domain` and cite `report_url` or `source`.
- A manual verdict takes precedence. If the assessments differ, report both with `manual.updated_at` and `automatic.checked_at`. Either assessment can be null.
- `automatic.stale` means the automatic check is over seven days old. Missing data or a lack of warning signs cannot establish safety. A risk assessment does not establish fraud.

## Node.js example

With Node.js 22 or later, run [check.mjs](check.mjs) in a local copy. The default command sends the domain for a saved lookup. Use the optional `--fresh` flag to request a check and poll for the result.

```sh
npm install --no-save @modelcontextprotocol/sdk@1 zod@3
node check.mjs phopt.ru
node check.mjs phopt.ru --fresh
```

## Limits

MCP and the HTTP API share 30 requests per minute per IP. On HTTP 429 wait one minute. New MCP checks are limited to one at a time per IPv4 address or IPv6 /64, three per ten minutes, ten per hour and 25 per day. Each site can be checked once per hour. Shared capacity limits also apply.

## Скам-проверка

Скам-проверка возвращает сохранённую оценку сайта, запускает новую проверку по запросу пользователя и выдаёт результат по идентификатору задания. В репозитории собраны примеры подключения к работающему сервису. Код движка и база проверок в него не входят.

1. Добавьте в клиент адрес `https://skam-proverka.ru/mcp`. Выберите Streamable HTTP без авторизации. В Cursor подойдёт [пример конфигурации](mcp.json).
2. Начните с `get_website_reputation`. Например, «Узнай через Скам-проверку, можно ли доверять phopt.ru. Укажи дату, замечания и ссылку на источник».
3. Если нужна свежая оценка, вызовите `check_website` с тем же доменом. Результат моложе часа придёт сразу. В остальных случаях сервер может поставить проверку в очередь и вернуть `job_id`.
4. Передайте `job_id` в `get_check_result`. Между запросами ждите столько секунд, сколько указано в `retry_after_seconds`. При `done` прочитайте `result`, при `failed` сообщите об ошибке. В обоих случаях прекратите опрос. Идентификатор действует сутки. Не публикуйте его.

Передавайте только публичный домен, поддомен или поддерживаемый профиль, например `mysteryray.taplink.ws` или `taplink.cc/shop`. Не передавайте пароли, токены и личные ссылки. При новой проверке сервис обращается к сайту и внешним источникам.

Ручная оценка имеет приоритет. Если она расходится с автоматической, покажите обе и их даты. Признак `stale: true` означает, что автоматической проверке больше семи дней. Ответ `unknown` говорит, что данных для вывода нет. Отсутствие замечаний не гарантирует безопасность.

MCP и API делят один лимит — 30 запросов в минуту с одного IP. При ошибке 429 подождите минуту. С одного IPv4 или подсети IPv6 /64 можно запустить одну проверку одновременно, до 3 за 10 минут, 10 за час и 25 за сутки. Один сайт можно проверить через MCP раз в час.

[Подключение в ChatGPT, Claude и Cursor](https://skam-proverka.ru/mcp-server) · [Справочник вердиктов](https://skam-proverka.ru/developers) · [Политика конфиденциальности](https://skam-proverka.ru/privacy) · [Обратная связь](https://skam-proverka.ru/svyaz)
