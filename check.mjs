import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { setTimeout as wait } from 'node:timers/promises';

const [domain, flag, ...rest] = process.argv.slice(2);
if (!domain || /[?#:@\s]/.test(domain) || domain.split('/').length > 2 ||
    (flag !== undefined && flag !== '--fresh') || rest.length) {
  console.error('Usage: node check.mjs phopt.ru [--fresh]');
  process.exit(1);
}

const client = new Client({ name: 'skam-proverka-example', version: '1.2.0' });
async function call(name, args) {
  const reply = await client.callTool({ name, arguments: args });
  const data = reply.structuredContent;
  if (reply.isError || !data) {
    const delay = data?.retry_after_seconds;
    throw new Error((data?.error ?? 'Tool call failed') + (delay ? ' (retry after ' + delay + 's)' : ''));
  }
  return data;
}

async function freshCheck() {
  let data = await call('check_website', { domain });
  const job_id = data.job_id;
  for (let i = 0; i < 60 && ['pending', 'running'].includes(data.status); i++) {
    if (!job_id) throw new Error('Missing job ID');
    await wait(1000 * Math.max(5, Number(data.retry_after_seconds) || 5));
    data = await call('get_check_result', { job_id });
  }
  if (data.status !== 'done' || !data.result) throw new Error('No completed check. Look up saved data later.');
  return data.result;
}

try {
  const url = new URL('https://skam-proverka.ru/mcp');
  await client.connect(new StreamableHTTPClientTransport(url));
  const result = flag === '--fresh' ? await freshCheck() : await call('get_website_reputation', { domain });
  // Preserve all fields, including null reasons, an empty list and overlapping connection counts.
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await client.close();
}
