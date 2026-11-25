// Só é invocado em /api/*; o resto sai direto dos assets (CDN).
export default { fetch: (request, env) => env.API.fetch(request) };
