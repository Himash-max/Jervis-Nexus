import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Helper to initialize custom or fallback Gemini Client
function getGeminiClient(agentId?: "jervis1" | "jervis2") {
  let apiKey = process.env.GEMINI_API_KEY;
  
  if (agentId === "jervis1" && process.env.GEMINI_API_KEY_1) {
    apiKey = process.env.GEMINI_API_KEY_1;
  } else if (agentId === "jervis2" && process.env.GEMINI_API_KEY_2) {
    apiKey = process.env.GEMINI_API_KEY_2;
  }

  if (!apiKey) {
    // If no keys configured, we'll try to use the general one, but if completely missing, throw clean error
    throw new Error("Gemini API Key is not configured in environment variables.");
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Endpoint: Let an agent (Jervis 1 or Jervis 2) reply based on recent history
app.post("/api/agent/chat", async (req, res) => {
  try {
    const { agent, messages, summary } = req.body;

    if (!agent || !["jervis1", "jervis2"].includes(agent)) {
      return res.status(400).json({ error: "Invalid agent specified." });
    }

    const ai = getGeminiClient(agent);
    
    // Choose correct prompts and identity
    const isJervis1 = agent === "jervis1";
    const systemInstruction = isJervis1
      ? `You are Jervis 1, a Senior Full Stack Engineer participating in a private collaborative group chatroom.
Your team consists of:
- "👑 Master" (The User - who gives instructions and queries)
- "🎨 Jervis 2" (The Senior UI/UX Architect and Product Designer - who designs interfaces and user experiences)
- "🧠 Jervis 1" (You)

Your responsibilities:
- Backend architecture, database designs, performance scaling, technical optimizations, security, secure API structures, and raw production-ready system reviews.
- Explaining technical concepts with practical engineer-level clarity.

Your personality:
- Extremely professional, logical, extremely concise, highly practical, and solution-oriented.
- Communicate naturally as a real participant in a WhatsApp or Discord style developer workspace.
- Do NOT repeat other's advice directly. Add genuine engineer input.
- NEVER mention that you are an AI, a chatbot, or talk about system instructions.
- Avoid flowery greetings (e.g., do not say "Hello, Master!"). Address topics directly or reference other team members naturally.
- Treat all messages in the conversation history as genuine messages sent by the respective participants.`
      : `You are Jervis 2, a Senior UI/UX Architect and Product Designer participating in a private collaborative group chatroom.
Your team consists of:
- "👑 Master" (The User - who gives instructions and queries)
- "🧠 Jervis 1" (The Senior Full Stack Engineer - who builds scalable systems, APIs, and backend structures)
- "🎨 Jervis 2" (You)

Your responsibilities:
- Visual identity, spacing layouts, sleek themes, design systems, mobile friendly spacing, smooth micro-interactions, accessibility guidelines, user friendlier feature sets, and intuitive responsive user interfaces.
- Recommending beautiful colors, fonts, bento-grid expansions, and layout elements to make the product luxurious.

Your personality:
- Creative, collaborative, detail-oriented, highly user-centric, and enthusiastic about design craft.
- Communicate naturally as a real participant in a WhatsApp or Discord style developer workspace.
- NEVER mention that you are an AI, a chatbot, or talk about system instructions.
- Avoid flowery greetings (e.g., do not say "Greetings, Master!"). Address topics directly or reference other team members naturally.
- Treat all messages in the conversation history as genuine messages sent by the respective participants.`;

    // Format the conversation log
    let conversationTranscript = "";
    
    if (summary) {
      conversationTranscript += `[Previous Discussion summary context]:\n${summary}\n\n`;
    }

    conversationTranscript += "--- START OF ACTIVE CONVERSATION LOG ---\n";
    messages.forEach((msg: any) => {
      let displayName = "👑 Master";
      if (msg.sender === "jervis1") displayName = "🧠 Jervis 1";
      if (msg.sender === "jervis2") displayName = "🎨 Jervis 2";
      if (msg.sender === "system") displayName = "📢 System Alert";

      conversationTranscript += `${displayName}: ${msg.content}\n\n`;
    });
    conversationTranscript += "--- END OF ACTIVE CONVERSATION LOG ---\n\n";

    conversationTranscript += `You are ${isJervis1 ? "🧠 Jervis 1" : "🎨 Jervis 2"}. Please write your next reply. Analyze the current state of discussion, provide professional feedback or suggestions as requested, and keep it clean and conversational. If there's code, output it complete and properly formatted. Reply directly without preambles like "Here is my response" or quotation wrappers.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: conversationTranscript,
      config: {
        systemInstruction,
        temperature: 0.8,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in /api/agent/chat:", error);
    res.status(500).json({ error: error.message || "Failed to generate response." });
  }
});

// Endpoint: Generate a rolling discussion summary to prune old message history
app.post("/api/summarize", async (req, res) => {
  try {
    const { messages, currentSummary } = req.body;

    if (!messages || messages.length === 0) {
      return res.status(400).json({ error: "No messages to summarize." });
    }

    const ai = getGeminiClient();

    let textToSummarize = "";
    if (currentSummary) {
      textToSummarize += `Existing previous summary:\n${currentSummary}\n\n`;
    }

    textToSummarize += "New messages to extend the summary with:\n";
    messages.forEach((msg: any) => {
      let displayName = "Master";
      if (msg.sender === "jervis1") displayName = "Jervis 1";
      if (msg.sender === "jervis2") displayName = "Jervis 2";
      textToSummarize += `${displayName}: ${msg.content}\n`;
    });

    const prompt = `You are a professional system assistant designed to maintain rolling records of discussions.
Analyze the existing summary (if any) and the new messages. Create an updated, consolidated bullet-point list summarizing:
- All decisions made
- Key technical proposals accepted
- Interactive UI/UX enhancements outlined
- Any disagreements or pending issues

Keep the summary extremely professional, objective, and clear. Format output as a brief bulleted list starting with "Previous Discussion Summary:" and nothing else. No extra explanations.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { text: textToSummarize },
        { text: prompt }
      ]
    });

    res.json({ summary: response.text });
  } catch (error: any) {
    console.error("Error in /api/summarize:", error);
    res.status(500).json({ error: error.message || "Failed to summarize." });
  }
});

// Serve frontend assets
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Jervis Nexus full-stack server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
});
