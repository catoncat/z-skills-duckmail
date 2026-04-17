// Placeholder — fleshed out in M2 (Mail.tm-compatible REST API on Hono).

export interface Env {}

export default {
  async fetch(_req: Request, _env: Env): Promise<Response> {
    return new Response("z-skills api-worker (stub)\n", {
      status: 200,
      headers: { "content-type": "text/plain" },
    });
  },
} satisfies ExportedHandler<Env>;
