import {serve} from '@hono/node-server';
import {createApp} from './app';
const app = createApp();
const env = {DATABASE_URL: process.env.DATABASE_URL!, ADMIN_KEY: process.env.ADMIN_KEY, ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS ?? '*'};
serve({fetch: (req) => app.fetch(req, env), port: Number(process.env.PORT ?? 8787)}, (i) => console.log('api on', i.port));
