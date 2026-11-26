import index from './index.html';

const proxyToBackend = (req: Request) => {
  const url = new URL(req.url);

  const targetUrl = new URL(url.pathname + url.search, 'http://localhost:8013');
  return fetch(targetUrl, {
    method: req.method,
    headers: req.headers,
    body: req.body,
    redirect: 'manual',
  });
};

Bun.serve({
  port: 8014,
  development: {
    hmr: true,
    console: true,
  },
  routes: {
    '/api/*': proxyToBackend,
    '/*': index,
  },
});

console.log('Dev server running at http://localhost:8014');
