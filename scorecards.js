export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=3600");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const key = process.env.OPENCRICKET_API_KEY;
  if (!key) return res.status(500).json({ error: "Server setup incomplete: OPENCRICKET_API_KEY is not configured in Vercel." });

  let ids = req.body?.matchIds;
  if (typeof req.body === "string") {
    try { ids = JSON.parse(req.body).matchIds; } catch { ids = null; }
  }
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > 8) {
    return res.status(400).json({ error: "Send between 1 and 8 match IDs per batch." });
  }
  if (!ids.every(id => typeof id === "string" && /^match_(cs_[a-z0-9_]+|espn_[0-9]+)$/.test(id))) {
    return res.status(400).json({ error: "One or more match IDs are invalid." });
  }

  try {
    const results = await Promise.all(ids.map(async id => {
      const upstream = await fetch(`https://opencricketapi.com/v1/matches/${encodeURIComponent(id)}/scorecard`, {
        headers: { Authorization: `Bearer ${key}`, Accept: "application/json" }
      });
      const body = await upstream.json();
      if (!upstream.ok) {
        return { matchId: id, error: body?.error?.message || "Scorecard unavailable", code: body?.error?.code || "upstream_error" };
      }
      return { matchId: id, innings: Array.isArray(body.data) ? body.data : [], source: body.meta?.source || "OpenCricket", licence: body.meta?.licence || null };
    }));
    return res.status(200).json({ results, fetchedAt: new Date().toISOString() });
  } catch (error) {
    return res.status(502).json({ error: "Could not retrieve scorecards. Please try again." });
  }
}
