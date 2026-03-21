// controllers/chatController.js
require("dotenv").config();

const chatWithAI = async (body, res) => {
  try {
    const parsed = JSON.parse(body);
    const userMessage = parsed.message || "";
    const allMovies   = parsed.allMovies || [];
    const history     = parsed.history || [];  // conversation history

    if (!userMessage.trim()) {
      res.writeHead(400);
      return res.end(JSON.stringify({ error: "No message provided" }));
    }

    // Build catalog summary for the AI
    const catalog = allMovies.map(m =>
      `ID:${m.movie_id} | ${m.title} | Genre: ${m.genre || "unknown"} | Lang: ${m.language || "unknown"}`
    ).join("\n");

    // System prompt — tells AI who it is and what it knows
    const systemPrompt = `You are a helpful movie assistant for a BookMyShow-like app.
You help users find movies, answer questions about genres, and give recommendations.

Available movies in our catalog:
${catalog}

Rules:
- Only recommend movies from the catalog above
- Be conversational and friendly
- Keep replies short and helpful (2-4 sentences max)
- If user asks for a specific genre/mood, suggest matching movies by name
- If asked about booking, say "Click on any movie card to book tickets"
- Do not make up movies that are not in the catalog`;

    // Build message history for multi-turn conversation
    const messages = [
      ...history,
      { role: "user", content: userMessage }
    ];

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages
        ],
        temperature: 0.7,
        max_tokens: 300,
      })
    });

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error.message || "Groq API error");
    }

    const reply = data.choices[0].message.content.trim();
    console.log("💬 Chat reply:", reply);

    res.writeHead(200);
    res.end(JSON.stringify({ reply }));

  } catch (err) {
    console.error("❌ Chat error:", err.message);
    res.writeHead(500);
    res.end(JSON.stringify({ error: err.message }));
  }
};

module.exports = { chatWithAI };