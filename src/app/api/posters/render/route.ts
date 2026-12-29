import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { provider, winner, loser, winnerGoals, loserGoals, headline, competition } = body as {
      provider: "bannerbear" | "placid" | "canva";
      winner: string;
      loser: string;
      winnerGoals: number;
      loserGoals: number;
      headline: string;
      competition: string;
    };

    if (provider === "bannerbear") {
      const apiKey = process.env.BANNERBEAR_API_KEY;
      const templateId = process.env.BANNERBEAR_TEMPLATE_UID;
      if (!apiKey || !templateId) {
        return NextResponse.json({
          ok: false,
          configured: false,
          message:
            "Bannerbear API ready! Add BANNERBEAR_API_KEY and BANNERBEAR_TEMPLATE_UID in .env.local to render via Bannerbear cloud.",
        });
      }
      const res = await fetch("https://api.bannerbear.com/v2/images", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          template: templateId,
          modifications: [
            { name: "headline", text: headline },
            { name: "winner", text: winner },
            { name: "loser", text: loser },
            { name: "score", text: `${winnerGoals} - ${loserGoals}` },
            { name: "competition", text: competition },
          ],
        }),
      });
      const data = await res.json();
      return NextResponse.json({ ok: res.ok, configured: true, imageUrl: data.image_url ?? null, data });
    }

    if (provider === "placid") {
      const apiKey = process.env.PLACID_API_KEY;
      const templateId = process.env.PLACID_TEMPLATE_UUID;
      if (!apiKey || !templateId) {
        return NextResponse.json({
          ok: false,
          configured: false,
          message:
            "Placid API ready! Add PLACID_API_KEY and PLACID_TEMPLATE_UUID in .env.local to render via Placid.",
        });
      }
      const res = await fetch("https://api.placid.app/api/rest/images", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          template_uuid: templateId,
          create_now: true,
          layers: {
            headline: { text: headline },
            winner: { text: winner },
            loser: { text: loser },
            score: { text: `${winnerGoals} - ${loserGoals}` },
          },
        }),
      });
      const data = await res.json();
      return NextResponse.json({ ok: res.ok, configured: true, imageUrl: data.image_url ?? null, data });
    }

    if (provider === "canva") {
      const token = process.env.CANVA_ACCESS_TOKEN;
      if (!token) {
        return NextResponse.json({
          ok: false,
          configured: false,
          message:
            "Canva Developers Connect API ready! Add CANVA_ACCESS_TOKEN in .env.local to export directly into Canva.",
        });
      }
      const res = await fetch("https://api.canva.com/rest/v1/designs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          design_type: { type: "preset", name: "instagram_post" },
          title: `AEFC Poster: ${winner} ${winnerGoals}-${loserGoals} ${loser}`,
        }),
      });
      const data = await res.json();
      return NextResponse.json({
        ok: res.ok,
        configured: true,
        editUrl: data?.design?.urls?.edit_url ?? null,
        data,
      });
    }

    return NextResponse.json({ ok: false, message: "Unknown poster provider" }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false, message: "Poster API request failed" }, { status: 500 });
  }
}
