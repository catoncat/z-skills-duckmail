import PostalMime from "postal-mime";

export interface Env {
  // No bindings in M1. Receiving is driven by the `email()` handler alone,
  // wired up via Cloudflare Email Routing (dashboard). M2+ bindings:
  // DB: D1Database;
  // RAW: R2Bucket;
  // REALTIME: DurableObjectNamespace;
  // ALLOWED_DOMAIN?: string;
}

/**
 * Truncate text for logging.
 */
function snippet(s: string | undefined | null, max = 200): string {
  if (!s) return "";
  const collapsed = s.replace(/\s+/g, " ").trim();
  return collapsed.length > max ? `${collapsed.slice(0, max)}…` : collapsed;
}

export default {
  /**
   * Email handler: invoked by Cloudflare Email Routing when a message
   * addressed to a route bound to this worker is received.
   *
   * M1 scope: parse the MIME, log the key fields, accept the message.
   * Persistence (D1/R2) and realtime broadcast are added in M2/M3.
   */
  async email(message: ForwardableEmailMessage, _env: Env, _ctx: ExecutionContext): Promise<void> {
    const { from, to, headers, rawSize } = message;
    const messageId = headers.get("message-id") ?? "";
    const subjectHeader = headers.get("subject") ?? "";

    try {
      const parsed = await PostalMime.parse(message.raw);

      const textPreview = snippet(parsed.text ?? "", 200);
      const htmlPreview = snippet((parsed.html ?? "").replace(/<[^>]+>/g, " "), 120);
      const attachmentCount = parsed.attachments?.length ?? 0;

      console.log(
        JSON.stringify({
          tag: "[ingest]",
          msg: "received",
          messageId,
          from,
          to,
          subject: parsed.subject || subjectHeader,
          rawSize,
          attachmentCount,
          textPreview,
          htmlPreview,
        }),
      );
    } catch (err) {
      console.error(
        JSON.stringify({
          tag: "[ingest]",
          msg: "parse_error",
          messageId,
          from,
          to,
          rawSize,
          error: err instanceof Error ? err.message : String(err),
        }),
      );
      // Don't throw — swallow parse errors so we still accept the mail and
      // can inspect failures later. Once D1 is wired up, we'll persist a
      // "parse_failed" row with the raw key in R2.
    }
  },

  /**
   * HTTP handler: this worker is email-first, but expose a liveness probe
   * so deploy-time smoke tests have something to hit.
   */
  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === "/healthz") {
      return new Response("ok\n", { status: 200, headers: { "content-type": "text/plain" } });
    }
    return new Response("z-skills ingest-worker\n", {
      status: 200,
      headers: { "content-type": "text/plain" },
    });
  },
} satisfies ExportedHandler<Env>;
