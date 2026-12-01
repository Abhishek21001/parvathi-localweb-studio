require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || false }));
app.use(express.json({ limit: "20kb" }));
app.get("/health", (_req, res) => res.json({ ok: true }));
app.post("/chat", async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message || message.length > 1500) return res.status(400).json({ error: "Enter a message under 1500 characters." });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: "AI service is not configured." });
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": "Bearer " + process.env.OPENAI_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "gpt-4.1-mini", input: "You are the Parvathi LocalWeb Studio FAQ assistant. Answer clearly and never invent prices or promises. User: " + message })
    });
    const data = await response.json();
    if (!response.ok) return res.status(502).json({ error: "AI provider request failed." });
    const reply = (data.output || []).flatMap(x => x.content || []).filter(x => x.type === "output_text").map(x => x.text).join("\n");
    return res.json({ reply: reply || "Please contact us for more details." });
  } catch (_error) { return res.status(500).json({ error: "The AI assistant is temporarily unavailable." }); }
});
const port = Number(process.env.PORT || 8787);
app.listen(port, () => console.log("AI proxy listening on " + port));