require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.static(path.join(__dirname, "../frontend")));

app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, image } = req.body;
    if (!message && !image) return res.status(400).json({ error: "Message required" });

    const parts = [{ text: message || "Is photo me kya hai, batao" }];
    if (image) parts.push({ inline_data: { mime_type: image.mime, data: image.data } });

    const contents = [...(history || []), { role: "user", parts }];

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: "You are NovaAI, a friendly AI assistant made by Swara Patil. Reply in simple, friendly words. If user speaks Hinglish, reply in Hinglish." }],
          },
          contents,
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) return res.status(500).json({ error: "AI error" });

    const reply = data.candidates[0].content.parts[0].text;
    res.json({ reply });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log("Server running on port " + PORT));
