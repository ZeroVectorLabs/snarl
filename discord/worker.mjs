const origin = 'https://levi69.org';
const headers = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
};

export default {
  async fetch(request, env) {
    const reply = (status, data = {}) => Response.json(data, {status, headers});
    if (request.headers.get('Origin') !== origin) return reply(403);
    if (request.method === 'OPTIONS') return new Response(null, {headers});
    if (request.method !== 'POST') return reply(405);
    const {BOT_TOKEN, ORGANIZER_KEY, GUILD_ID, CHANNEL_ID} = env;
    if (!BOT_TOKEN || !ORGANIZER_KEY || ![GUILD_ID, CHANNEL_ID].every(id => /^\d{16,20}$/.test(id))) return reply(503);
    if (request.headers.get('Authorization') !== 'Bearer ' + ORGANIZER_KEY) return reply(401);
    const input = await request.json().catch(() => null);
    const name = typeof input?.name === 'string' && input.name.trim();
    const start = Date.parse(input?.start);
    if (!name || name.length > 80 || !(start > Date.now())) return reply(400);
    try {
      const response = await fetch('https://discord.com/api/v10/guilds/' + GUILD_ID + '/scheduled-events', {
        method:'POST',
        headers:{Authorization:'Bot ' + BOT_TOKEN, 'Content-Type':'application/json'},
        body:JSON.stringify({name, channel_id:CHANNEL_ID, entity_type:2, privacy_level:2,
          scheduled_start_time:new Date(start).toISOString()}),
      });
      if (!response.ok) return reply(response.status === 429 ? 429 : 502);
      const event = await response.json();
      if (!/^\d{16,20}$/.test(event.id)) return reply(502);
      return reply(201, {link:'https://discord.com/events/' + GUILD_ID + '/' + event.id});
    } catch { return reply(502); }
  }
};
