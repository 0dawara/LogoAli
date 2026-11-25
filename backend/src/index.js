import app from "./app.js";
import { pingar } from "./supabase.js";

export default {
  fetch: app.fetch,
  // Cron diário: mantém o projeto Supabase Free ativo.
  scheduled(_controlador, env, ctx) {
    ctx.waitUntil(pingar(env));
  }
};
