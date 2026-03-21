require("dotenv").config();

const getRecommendations = async (body, res) => {
  try {
    const parsed = JSON.parse(body);
    const watchlist = parsed.watchlist || [];
    const allMovies = parsed.allMovies || [];

    console.log("📦 watchlist received:", watchlist.length);
    console.log("🎬 allMovies received:", allMovies.length);

    if (allMovies.length === 0) {
      res.writeHead(400);
      return res.end(JSON.stringify({ error: "No movies provided" }));
    }

    if (watchlist.length === 0) {
      const fallback = allMovies.slice(0, 6).map(m => m.movie_id);
      res.writeHead(200);
      return res.end(JSON.stringify({ recommended_ids: fallback }));
    }

    const watchlistTitles = watchlist.map(m => ({
      title: m.title,
      genre: m.genre || "unknown",
    }));

    const catalog = allMovies.map(m => ({
      id: m.movie_id,
      title: m.title,
      genre: m.genre || "unknown",
    }));

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",  // ✅ replace llama3-8b-8192 with this
        messages: [
          {
            role: "user",
            content: `You are a movie recommendation engine.

User's watchlist:
${JSON.stringify(watchlistTitles, null, 2)}

Movie catalog (with IDs):
${JSON.stringify(catalog, null, 2)}

Rules:
- Return ONLY a raw JSON array of movie IDs (numbers), e.g. [3, 7, 12]
- Max 6 recommendations
- Do NOT include movies already in the watchlist
- Order by predicted relevance, highest first
- No explanation, no markdown, no extra text — only the JSON array`
          }
        ],
        temperature: 0.3,
        max_tokens: 256,
      })
    });

    // 🔥 log full response to see exact structure
    const data = await response.json();
    console.log("🤖 Full Groq response:", JSON.stringify(data, null, 2));

    // 🔥 check for API-level errors first
    if (data.error) {
      throw new Error(data.error.message || "Groq API error");
    }

    if (!data.choices || data.choices.length === 0) {
      throw new Error("No choices returned from Groq");
    }

    const raw = data.choices[0].message.content.trim();
    console.log("🤖 Groq raw text:", raw);

    // strip markdown backticks if model adds them
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const ids = JSON.parse(cleaned);

    if (!Array.isArray(ids)) throw new Error("Unexpected response format");

    res.writeHead(200);
    res.end(JSON.stringify({ recommended_ids: ids }));

  } catch (err) {
    console.error("❌ Recommendation error:", err.message);
    res.writeHead(500);
    res.end(JSON.stringify({ error: err.message }));
  }
};

module.exports = { getRecommendations };