const app = require('../backend/src/app');

module.exports = (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const route = url.searchParams.get('__vercel_api_route');
  if (route && url.pathname === '/api/index') {
    url.pathname = '/api/' + route;
  }
  if (url.searchParams.has('__vercel_api_route')) {
    url.searchParams.delete('__vercel_api_route');
    req.url = url.pathname + url.search;
  }
  return app(req, res);
};
