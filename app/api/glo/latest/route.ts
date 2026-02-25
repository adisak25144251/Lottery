import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const r = await fetch("https://www.glo.or.th/api/lottery/getLatestLottery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // บาง endpoint ไม่ต้องส่ง body ก็ได้ แต่ใส่ {} เพื่อความชัดเจน
      body: JSON.stringify({}),
      cache: "no-store",
    });

    if (!r.ok) {
      return NextResponse.json(
        { ok: false, status: r.status },
        { status: 502 }
      );
    }

    const data = await r.json();
    return NextResponse.json({ ok: true, source: "GLO", data });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}