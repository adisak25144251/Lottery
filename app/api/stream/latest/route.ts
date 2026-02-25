
import { NextRequest } from "next/server";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: any) => {
        try {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
        } catch (e) {
            // Stream closed
        }
      };

      send({ type: "hello", ts: Date.now() });

      let lastKey = "";
      
      const checkUpdate = async () => {
        try {
          // Direct fetch to GLO to avoid internal routing issues
          const r = await fetch("https://www.glo.or.th/api/lottery/getLatestLottery", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
            cache: "no-store",
          });

          if (r.ok) {
            const j = await r.json();
            // Wrap to match the expected format of our internal API
            const payload = { ok: true, source: "GLO", data: j };
            
            // Generate a unique key for the draw to detect changes
            const key = JSON.stringify(j?.response?.date ?? j?.displayDate ?? "");
            
            if (key && key !== lastKey) {
                lastKey = key;
                send({ type: "latest_update", payload });
            }
          }
        } catch (e) {
          // Silent fail for polling, don't crash stream
        }
      };

      // Initial check
      await checkUpdate();

      // Poll every 10 seconds
      const timer = setInterval(checkUpdate, 10000);

      req.signal.addEventListener("abort", () => {
        clearInterval(timer);
        try { controller.close(); } catch (e) {}
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
