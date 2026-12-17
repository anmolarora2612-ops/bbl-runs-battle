export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=900, stale-while-revalidate=1800");
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const key = process.env.OPENCRICKET_API_KEY;
  if (!key) return res.status(500).json({ error: "Server setup incomplete: OPENCRICKET_API_KEY is not configured in Vercel." });

  const season = String(req.query.season || "2026/27");
  if (!/^\d{4}\/\d{2}$/.test(season)) return res.status(400).json({ error: "Invalid season format." });

  const url = new URL("https://opencricketapi.com/v1/matches");
  url.searchParams.set("competition", "comp_big-bash-league");
  url.searchParams.set("season", season);
  url.searchParams.set("limit", "100");

  try {
    const upstream = await fetch(url, {
      headers: { Authorization: `Bearer ${key}`, Accept: "application/json" }
    });
    const body = await upstream.json();

    if (!upstream.ok) {
      const code = body?.error?.code || "upstream_error";
      const message = body?.error?.message || "The cricket data provider returned an error.";
      return res.status(upstream.status).json({ error: message, code, requestId: body?.meta?.request_id || null });
    }

    const matches = Array.isArray(body.data) ? body.data : [];
    return res.status(200).json({
      season,
      matches,
      source: body.meta?.source || "OpenCricket",
      licence: body.meta?.licence || null,
      historyFrom: body.meta?.history_from || null,
      fetchedAt: new Date().toISOString()
    });
  } catch (error) {
    return res.status(502).json({ error: "Could not reach OpenCricket. Please try again later." });
  }
}
