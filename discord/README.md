# Discord scheduling

Create a bot in the Discord Developer Portal and install it on the intended server. Use a dedicated server for guests. Grant Create Invite, View Channel, Connect and Create Events in the chosen voice channel. Give attendees View Channel and Connect. Copy the channel link to obtain the guild and channel IDs.

From this directory, sign in with Wrangler and configure the Worker. Use a separate high-entropy random organizer key shared only with trusted organizers. Enter values at the prompts. Never commit them.

```
npx wrangler login
npx wrangler deploy
npx wrangler secret put BOT_TOKEN
npx wrangler secret put GUILD_ID
npx wrangler secret put CHANNEL_ID
npx wrangler secret put ORGANIZER_KEY
node test.mjs
```

Set schedulingEndpoint in events/index.html to the deployed HTTPS Worker URL before merging. The Worker accepts the https://levi69.org origin. Verify with a future test meeting on a test server. Check that a member can see the event and access the channel, then cancel it in Discord.

Discord is the shared calendar. The website keeps a browser-local copy and a link. Only title and start time are published. Changes and cancellations must be made separately in Discord. Check Discord after a timeout before retrying.
