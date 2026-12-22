import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const domain = process.argv[2];
if (!domain || /[?#:@\s]/.test(domain) || domain.split('/').length > 2) {
  console.error('Usage: node check.mjs phopt.ru');
  process.exit(1);
}

const client = new Client({ name: 'skam-proverka-example', version: '1.0.0' });
try {
  const url = new URL('https://skam-proverka.ru/mcp');
  await client.connect(new StreamableHTTPClientTransport(url));
  const result = await client.callTool({
    name: 'get_website_reputation',
    arguments: { domain },
  });
  if (result.isError) process.exitCode = 1;
  console.log(JSON.stringify(result.structuredContent ?? result.content, null, 2));
} finally {
  await client.close();
}
