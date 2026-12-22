# Skam Proverka MCP

[Русская версия](#скам-проверка) · [Connection guide](https://skam-proverka.ru/mcp-server) · [HTTP API](https://skam-proverka.ru/developers)

Look up a website's saved reputation assessment from [Skam Proverka](https://skam-proverka.ru/). The hosted MCP server returns a verdict, dates, risk and warning counts, and a link to an editorial report when available. This repository holds client examples for the hosted service.

| Setting | Value |
| --- | --- |
| Server URL | `https://skam-proverka.ru/mcp` |
| Transport | Streamable HTTP |
| Authentication | None |
| Tool | `get_website_reputation` |
| Rate limit | 30 requests per minute per IP, shared with the public lookup API |

## Connect

In a client that supports remote MCP, add the server URL above without a trailing slash. In a browser the URL opens the setup guide. For Cursor, merge [mcp.json](mcp.json) into your project's `.cursor/mcp.json` under `mcpServers`. Keep the existing entries.

```json
{
  "mcpServers": {
    "skam-proverka": {
      "url": "https://skam-proverka.ru/mcp"
    }
  }
}
```

Try asking your agent:

> Look up the saved assessment for phopt.ru using Skam Proverka. Include the check date, any conflicting assessments, and the source.

## Call the tool

Pass one public domain, hosted subdomain or supported profile. Leave out the scheme, credentials, query string and private links.

```json
{"domain":"phopt.ru"}
```

To run the [Node.js example](check.mjs) in a local copy with Node.js 22 or later:

```sh
npm install --no-save @modelcontextprotocol/sdk@1 zod@3
node check.mjs phopt.ru
```

The example sends the supplied domain to skam-proverka.ru. The service reads stored data and does not start a live scan.

- Check the returned `domain` and cite `report_url` or `source`.
- A manual verdict takes precedence. If the assessments differ, report both with `manual.updated_at` and `automatic.checked_at`. Either assessment can be null.
- `automatic.stale` means the automatic check is over seven days old. For a fresh check, use the [website](https://skam-proverka.ru/).
- An unknown site returns `verdict: "unknown"` and `error: "not_found"`. Missing data or a lack of warning signs cannot establish safety. A risk assessment does not establish fraud.
- On HTTP 429, wait one minute before retrying.

## Скам-проверка

Удалённый MCP-сервер показывает результат последней проверки сайта на мошенничество. В этом репозитории собраны примеры подключения к работающему сервису. Код движка и база проверок в него не входят.

1. Добавьте в клиент адрес `https://skam-proverka.ru/mcp`. Выберите Streamable HTTP без авторизации.
2. Проверьте, что появился инструмент `get_website_reputation`. В Cursor подойдёт [пример конфигурации](mcp.json).
3. Попросите агента проверить домен. Например, «Узнай через Скам-проверку, можно ли доверять phopt.ru. Укажи дату, замечания и ссылку на источник».

Передавайте только публичный домен, поддомен или поддерживаемый профиль, например `mysteryray.taplink.ws` или `taplink.cc/shop`. Не передавайте пароли, токены и личные ссылки.

Сервис читает сохранённые результаты. Новую проверку он не запускает. Ручная оценка имеет приоритет. Если она расходится с автоматической, полезно показать обе и их даты. Признак `stale: true` означает, что автоматической проверке больше семи дней. Ответ `unknown` говорит, что данных для вывода нет. Отсутствие замечаний не гарантирует безопасность.

MCP и API делят один лимит — 30 запросов в минуту с одного IP. При ошибке 429 подождите минуту.

[Подключение в ChatGPT, Claude и Cursor](https://skam-proverka.ru/mcp-server) · [Справочник вердиктов](https://skam-proverka.ru/developers) · [Проверить сайт заново](https://skam-proverka.ru/) · [Обратная связь](https://skam-proverka.ru/svyaz)
