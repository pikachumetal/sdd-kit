import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { port, erpUrl } = JSON.parse(readFileSync(new URL('./app.config.json', import.meta.url), 'utf8'));

export const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  if (pathname === '/api/pedidos') {
    return response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' }).end(await (await fetch(erpUrl)).text());
  }
  if (pathname === '/app.css') {
    return response.writeHead(200, { 'content-type': 'text/css; charset=utf-8' }).end(readFileSync(new URL('./public/app.css', import.meta.url)));
  }
  const page = new URL(`./public${pathname === '/' ? '/pedidos' : pathname}.html`, import.meta.url);
  if (existsSync(page)) return response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(readFileSync(page));
  return response.writeHead(404).end();
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.listen(port, () => console.log(`pedidos en http://localhost:${port}`));
}
