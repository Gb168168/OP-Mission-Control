export default {
  async fetch(request, env) {
    const reply = (status, state) => Response.json({state}, {
      status, headers: {'Cache-Control':'no-store'}
    });
    if (new URL(request.url).pathname !== '/health') return reply(404,'unknown');
    if (request.method !== 'GET') return reply(405,'unsupported');
    try {
      const row = await env.TRAINING_DB.prepare(
        "SELECT schema_version FROM mission_meta WHERE id=1 AND project='op-mission-control' AND environment='training'"
      ).first();
      if (row?.schema_version === 1) return reply(200,'ready');
    } catch {
      // Never expose database details to public callers.
    }
    return reply(503,'unavailable');
  }
};
