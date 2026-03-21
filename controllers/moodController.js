// controllers/moodController.js
require("dotenv").config();

const MOOD_PROMPTS = {
  happy:     "upbeat, fun, comedy, feel-good, musical, animated",
  sad:       "emotional, drama, heartwarming, inspiring, healing",
  excited:   "action, thriller, adventure, superhero, high-energy",
  romantic:  "romance, love story, date night, emotional, sweet",
  scared:    "horror, mystery, suspense, psychological thriller",
  bored:     "gripping, fast-paced, popular, highly rated, entertaining",
  relaxed:   "light, slice-of-life, comedy, animated, easy-watching",
  thoughtful:"thought-provoking, sci-fi, philosophical, documentary-style drama",
};

const getMoodRecommendations = async (body, res) => {
  try {
    const parsed   = JSON.parse(body);
    const mood     = (parsed.mood || "").toLowerCase();
    const allMovies = parsed.allMovies || [];

    if (!mood) {
      res.writeHead(400);
      return res.end(JSON.stringify({ error: "No mood provided" }));
    }

    if (allMovies.length === 0) {
      res.writeHead(400);
      return res.end(JSON.stringify({ error: "No movies provided" }));
    }

    const moodDescription = MOOD_PROMPTS[mood] || "entertaining, popular";

    const catalog = allMovies.map(m => ({
      id:    m.movie_id,
      title: m.title,
      genre: m.genre     || "unknown",
      lang:  m.language  || "unknown",
    }));

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type":  "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model:       "llama-3.1-8b-instant",
        temperature: 0.5,
        max_tokens:  256,
        messages: [
          {
            role:    "user",
            content: `You are a mood-based movie recommendation engine.

User's current mood: "${mood}"
Mood characteristics: ${moodDescription}

Movie catalog:
${JSON.stringify(catalog, null, 2)}

Rules:
- Pick the best 6 movies that match the mood
- Return ONLY a raw JSON array of movie IDs (numbers), e.g. [3, 7, 12]
- No explanation, no markdown, no extra text — only the JSON array`,
          },
        ],
      }),
    });

    const data = await response.json();

    if (data.error) throw new Error(data.error.message || "Groq API error");

    const raw     = data.choices[0].message.content.trim();
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const ids     = JSON.parse(cleaned);

    if (!Array.isArray(ids)) throw new Error("Unexpected response format");

    // Return matched movie objects (not just IDs)
    const recommended = ids
      .map(id => allMovies.find(m => m.movie_id === id))
      .filter(Boolean)
      .slice(0, 6);

    console.log(`🎭 Mood: ${mood} → ${recommended.length} recommendations`);

    res.writeHead(200);
    res.end(JSON.stringify({ mood, recommended }));

  } catch (err) {
    console.error("❌ Mood recommendation error:", err.message);
    res.writeHead(500);
    res.end(JSON.stringify({ error: err.message }));
  }
};

module.exports = { getMoodRecommendations };