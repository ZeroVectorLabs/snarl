import assert from 'node:assert/strict';
import worker from './worker.mjs';
const env = {BOT_TOKEN:'test', ORGANIZER_KEY:'key', GUILD_ID:'12345678901234567', CHANNEL_ID:'12345678901234568'};
const send = (key, start) => worker.fetch(new Request('https://worker.example/', {
  method:'POST', headers:{Origin:'https://levi69.org', Authorization:'Bearer '+key},
  body:JSON.stringify({name:'Team call', start})
}), env);
let calls = 0;
globalThis.fetch = async (url, options) => {
  calls++;
  if (url === 'https://discord.com/api/v10/channels/'+env.CHANNEL_ID+'/invites'){
    assert.deepEqual(JSON.parse(options.body), {max_age:0,max_uses:0,unique:false});
    return Response.json({code:'join-test',guild:{id:env.GUILD_ID},expires_at:null});
  }
  assert.equal(url, 'https://discord.com/api/v10/guilds/'+env.GUILD_ID+'/scheduled-events');
  assert.equal(options.headers.Authorization, 'Bot test');
  assert.deepEqual(JSON.parse(options.body), {name:'Team call', channel_id:env.CHANNEL_ID,
    entity_type:2, privacy_level:2, scheduled_start_time:'2099-01-01T00:00:00.000Z'});
  return Response.json({id:'12345678901234569'});
};
assert.equal((await send('wrong','2099-01-01')).status,401);
assert.equal((await send('key','2000-01-01')).status,400);
const result = await (await send('key','2099-01-01')).json();
assert.equal(result.link,'https://discord.gg/join-test');
assert.equal(result.event,'https://discord.com/events/12345678901234567/12345678901234569');
assert.equal(calls,2);
globalThis.fetch = async () => { calls++; return new Response(null,{status:403}); };
assert.equal((await send('key','2099-01-01')).status,502);
assert.equal(calls,3);
const status = bindings => worker.fetch(new Request('https://worker.example/', {
  headers:{Origin:'https://levi69.org'}
}),bindings);
assert.deepEqual(await (await status({})).json(),{ready:false});
assert.deepEqual(await (await status(env)).json(),{ready:true});
