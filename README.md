# Skam Proverka MCP

[Assessment methodology](https://skam-proverka.ru/metodika-proverki) · [Методика проверки](https://skam-proverka.ru/metodika-proverki)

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

## Tools in 1.3.0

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

## Read the evidence

Use `methodology_url` to explain the [assessment criteria and limitations](https://skam-proverka.ru/metodika-proverki). Cite the specific site assessment separately using `report_url` or `source`. Completed MCP jobs also include `result.methodology_url`.

Skam Proverka and Mainspy exchange check summaries. The [HTTP API](https://skam-proverka.ru/developers#evidence) v1.2.0 and MCP v1.3.0 share the same assessment fields. A completed MCP job wraps the assessment in `result`. Saved lookups return it directly. Any of `automatic`, `manual`, `history` and `connections` may be null.

| Field | How to interpret it |
| --- | --- |
| `automatic.coverage` | `content_read` means the content was examined. `pages_read` confirms only page reads. For `partial`, `unavailable` or `unknown`, state the limitation before drawing conclusions. |
| `automatic.reasons` | Recognized warning codes. `null` means unavailable detail. `[]` means no recognized codes were recorded. Other warnings can still contribute to the counts. |
| `automatic.brand_warning` | Similarity to a brand or mismatched business details warrants checking the official address. It cannot establish impersonation by itself. |
| `automatic.shop_detected`, `transfer_mentioned`, `registration_number_missing_from_registry` | Commerce indicators, transfer or card-number signals, and a registration number missing from the registry. Never interpret null as clearance. |
| `history.first_checked_at`, `checks_count` | First retained check and total checks across both services. Repeat checks count. Neither field measures customer numbers. |
| `history.changed_at`, `previous_verdict`, `previous_level` | Last recorded change to the automatic assessment. A broad previous level (`ok`, `warn`, `bad`) may be the only available detail. |
| `connections.sites`, `window_days`, `by_type` | Distinct other sites sharing identifiers within 30 days. Groups (`phone`, `email`, `registration`, `profile`, `analytics`) overlap. Never sum them or infer common ownership. Null means insufficient data for comparison. |

For example, `["seller_missing", "young_domain"]` means the check could not identify the seller and flagged a recently registered domain. Verify the seller independently before paying.

### Recognized warning codes

| Warning code | Meaning |
| --- | --- |
| `brand_similarity` | Domain resembles a brand |
| `brand_details_mismatch` | Brand details appear on an unrelated site |
| `disguised_address` | A subdomain resembles another address |
| `domain_blocked` | Blocklist match |
| `phishing_warning` | Phishing warning |
| `reputation_warning` | External reputation alert |
| `seller_missing` | Seller details could not be found |
| `invalid_registration` | Invalid registration details |
| `card_number_displayed` | Card number displayed on a page |
| `direct_payment` | Direct payment mentioned or requested |
| `young_domain` | Recent domain registration |
| `contact_missing` | Missing contact details |
| `purchase_pressure` | Pressure to buy quickly |
| `unencrypted_site` | Unencrypted connection |
| `certificate_warning` | Certificate validation issue |
| `cross_site_redirect` | Redirect to another site |
| `unregistered_domain` | Domain appeared unregistered |
| `regulator_warning` | Bank of Russia warning |

[OpenAPI schema](https://skam-proverka.ru/api/openapi.json) · [Agent Skill](https://github.com/adsotzyv-art/website-scam-checker)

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

Скам-проверка и Mainspy обмениваются результатами проверок. В ответе указаны дата первой сохранённой проверки, общее число проверок и сведения о последней смене автоматической оценки. Один человек может проверять сайт несколько раз.

Если в отчёте указаны причины предупреждений, агент объяснит их простыми словами. Например, он сообщит, что домен зарегистрирован недавно или что на сайте не удалось найти сведения о продавце. Когда проверка неполная, агент перечислит то, что удалось выяснить.

Сервис показывает, у скольких сайтов за 30 дней нашлись совпадения по контактам, реквизитам, профилям или аналитике. Один сайт может попасть в несколько групп. Совпадения сами по себе не доказывают, что у сайтов общий владелец.

Ручная оценка имеет приоритет. Если она расходится с автоматической, покажите обе и их даты. Признак `stale: true` означает, что автоматической проверке больше семи дней. Ответ `unknown` говорит, что данных для вывода нет. Отсутствие замечаний не гарантирует безопасность.

MCP и API делят один лимит — 30 запросов в минуту с одного IP. При ошибке 429 подождите минуту. С одного IPv4 или подсети IPv6 /64 можно запустить одну проверку одновременно, до 3 за 10 минут, 10 за час и 25 за сутки. Один сайт можно проверить через MCP раз в час.

[Подключение в ChatGPT, Claude и Cursor](https://skam-proverka.ru/mcp-server) · [Справочник вердиктов](https://skam-proverka.ru/developers) · [Политика конфиденциальности](https://skam-proverka.ru/privacy) · [Обратная связь](https://skam-proverka.ru/svyaz)
