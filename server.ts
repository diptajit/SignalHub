import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { FallbackFeed } from "./server/fallback_feed.js";

// Ensure data directory exists
const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper models for files
const BOOKMARKS_FILE = path.join(DATA_DIR, "bookmarks.json");
const HIGHLIGHTS_FILE = path.join(DATA_DIR, "highlights.json");
const PREFERENCES_FILE = path.join(DATA_DIR, "preferences.json");
const CUSTOM_FEED_FILE = path.join(DATA_DIR, "custom_feed.json");

const getJsonFile = <T>(filePath: string, defaultValue: T): T => {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2));
    return defaultValue;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch (e) {
    return defaultValue;
  }
};

const saveJsonFile = <T>(filePath: string, data: T) => {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

// Initialize file databases if they don't exist
getJsonFile(BOOKMARKS_FILE, []);
getJsonFile(HIGHLIGHTS_FILE, []);
getJsonFile(PREFERENCES_FILE, { readingMode: "standard", interests: ["AI", "Semiconductors", "Deep Space", "India Economy", "Neuroscience"] });
getJsonFile(CUSTOM_FEED_FILE, []);

// Lazy initialization of Gemini client
const getGeminiClient = () => {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key.includes("MY_GEMINI_API_KEY") || key.trim() === "") {
    return null;
  }
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  
  // Health check
  app.get("/api/health", (req, res) => {
    const hasKey = !!process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.includes("MY_GEMINI_API_KEY");
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      geminiConfigured: hasKey
    });
  });

  // Get preferences
  app.get("/api/preferences", (req, res) => {
    const preferences = getJsonFile(PREFERENCES_FILE, { readingMode: "standard", interests: [] });
    res.json(preferences);
  });

  // Save preferences
  app.post("/api/preferences", (req, res) => {
    const { readingMode, interests } = req.body;
    const current = getJsonFile(PREFERENCES_FILE, { readingMode: "standard", interests: [] });
    
    if (readingMode) current.readingMode = readingMode;
    if (interests) current.interests = interests;
    
    saveJsonFile(PREFERENCES_FILE, current);
    res.json(current);
  });

  // Get bookmarks
  app.get("/api/bookmarks", (req, res) => {
    const bookmarks = getJsonFile(BOOKMARKS_FILE, []);
    res.json(bookmarks);
  });

  // Toggle bookmark
  app.post("/api/bookmarks", (req, res) => {
    const { articleId } = req.body;
    if (!articleId) {
      res.status(400).json({ error: "articleId is required" });
      return;
    }
    const bookmarks: any[] = getJsonFile(BOOKMARKS_FILE, []);
    const index = bookmarks.findIndex((b: any) => b.articleId === articleId);
    
    if (index > -1) {
      bookmarks.splice(index, 1);
    } else {
      bookmarks.push({ articleId, savedAt: new Date().toISOString() });
    }
    
    saveJsonFile(BOOKMARKS_FILE, bookmarks);
    res.json(bookmarks);
  });

  // Get highlights
  app.get("/api/highlights", (req, res) => {
    const highlights = getJsonFile(HIGHLIGHTS_FILE, []);
    res.json(highlights);
  });

  // Add highlight
  app.post("/api/highlights", (req, res) => {
    const { articleId, articleTitle, text, note } = req.body;
    if (!articleId || !text) {
      res.status(400).json({ error: "articleId and text are required" });
      return;
    }
    const highlights: any[] = getJsonFile(HIGHLIGHTS_FILE, []);
    const newHighlight = {
      id: "hl-" + Date.now(),
      articleId,
      articleTitle: articleTitle || "Unknown Article",
      text,
      note,
      createdAt: new Date().toISOString()
    };
    highlights.push(newHighlight);
    saveJsonFile(HIGHLIGHTS_FILE, highlights);
    res.json(newHighlight);
  });

  // Delete highlight
  app.delete("/api/highlights/:id", (req, res) => {
    const { id } = req.params;
    const highlights: any[] = getJsonFile(HIGHLIGHTS_FILE, []);
    const filtered = highlights.filter((h: any) => h.id !== id);
    saveJsonFile(HIGHLIGHTS_FILE, filtered);
    res.json({ success: true });
  });

  // Find article helper
  const getArticleById = (id: string) => {
    const customFeed = getJsonFile(CUSTOM_FEED_FILE, []);
    const allArticles = [...customFeed, ...FallbackFeed];
    return allArticles.find((a: any) => a.id === id);
  };

  // Get active morning briefing feed
  app.get("/api/feed", (req, res) => {
    const preferences = getJsonFile(PREFERENCES_FILE, { readingMode: "standard", interests: [] });
    const customFeed = getJsonFile(CUSTOM_FEED_FILE, []);
    
    // Combine custom generated and fallbacks, avoiding duplicates by URIs or titles
    const allArticles = [...customFeed, ...FallbackFeed];
    const uniqueArticlesMap = new Map<string, any>();
    
    allArticles.forEach(art => {
      uniqueArticlesMap.set(art.title.toLowerCase().trim(), art);
    });
    
    let consolidatedFeed = Array.from(uniqueArticlesMap.values());

    // Sort by importanceScore descending to keep signal high
    consolidatedFeed.sort((a, b) => b.importanceScore - a.importanceScore);

    // Limit to 15 items maximum per day to support finite feed concept
    res.json({
      feed: consolidatedFeed.slice(0, 15),
      modeUsed: preferences.readingMode,
      isCustomGenerated: customFeed.length > 0
    });
  });

  // Dynamic regeneration of morning briefing feed using standard Gemini Search Grounding
  app.post("/api/feed/regenerate", async (req, res) => {
    const preferences = getJsonFile(PREFERENCES_FILE, { readingMode: "standard", interests: [] });
    const ai = getGeminiClient();

    if (!ai) {
      res.json({
        success: false,
        warning: "Gemini API key is not configured or using simulated key. Using localized prep-curated news database.",
        feed: FallbackFeed
      });
      return;
    }

    try {
      const interestQuery = preferences.interests && preferences.interests.length > 0 
        ? preferences.interests.join(", ") 
        : "advanced physics, geopolitics of semiconductors, global renewable networks, Indian Digital healthcare systems, neuroscience of attention";

      const prompt = `You are the lead compiler for SignalFeed—a professional, minimalist morning intelligence briefing.
Your goal is to gather top-tier, high-signal, intellectually rigorous news, essays, and timeless book/intellectual summaries representing the date: May 23, 2026.
Search Google for major news, backgrounders, or deep science articles from publications like: Reuters, Indian Express, Quanta Magazine, Ars Technica, Aeon, Hacker News.

Strictly prioritize discoveries or events matching these topics of interest: ${interestQuery}.
Always generate 7 to 10 high-signal articles balanced across: 'top', 'india', 'world', 'business', 'science', 'longform', 'wildcard', 'wisdom'.

For the 'wisdom' category, synthesize beautiful, bite-sized summaries / wisdom briefings of timeless books or seminal literature (either classic or contemporary) that directly align with the topics of interest in ${interestQuery}. Offer profound principles and mental models to help readers synthesize these ideas.

Format the output strictly as a JSON array of articles matching this exact JSON schema:
[
  {
    "id": "gen-string-unique",
    "title": "Strictly human-centered, intellectually dense headline (avoid clickbait slogans. For books, prefix with 'Wisdom Briefing: Book Title' )",
    "source": "Name of the source website or library (e.g. Masterclass Library, Quanta Magazine)",
    "url": "Provide the real article/book reference URL from search grounding results",
    "publishedAt": "2026-05-23T08:00:00Z",
    "category": "top" | "india" | "world" | "business" | "science" | "longform" | "wildcard" | "wisdom",
    "readTime": "e.g. '7 mins'",
    "importanceScore": 90, // Scale 0-100 based on intellectual or political value
    "summaryPoints": [
      "Rigorous bullet point 1 mapping the core development or principal concept.",
      "Bullet point 2 explaining critical figures, outcomes, or steps.",
      "Bullet point 3 explaining the downstream policy impact or practical application."
    ],
    "whyItMatters": "A concise, objective 2-sentence rationale regarding global or intellectual importance.",
    "backgroundContext": "A solid historical, foundational, or technological context required to truly comprehend this theme.",
    "keyEntities": ["Entity One", "Entity Two"]
  }
]`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                source: { type: Type.STRING },
                url: { type: Type.STRING },
                publishedAt: { type: Type.STRING },
                category: { 
                  type: Type.STRING, 
                  description: "Must be one of: top, india, world, business, science, longform, wildcard, wisdom" 
                },
                readTime: { type: Type.STRING },
                importanceScore: { type: Type.INTEGER },
                summaryPoints: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                whyItMatters: { type: Type.STRING },
                backgroundContext: { type: Type.STRING },
                keyEntities: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ["id", "title", "source", "url", "publishedAt", "category", "readTime", "importanceScore", "summaryPoints", "whyItMatters", "backgroundContext", "keyEntities"]
            }
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("Empty response from Gemini API");

      const parsedArticles = JSON.parse(text.trim());
      if (Array.isArray(parsedArticles) && parsedArticles.length > 0) {
        // Validation of ID and custom markers
        const validated = parsedArticles.map((art: any, index: number) => ({
          ...art,
          id: art.id || `gen-${Date.now()}-${index}`,
          publishedAt: art.publishedAt || new Date().toISOString()
        }));
        
        saveJsonFile(CUSTOM_FEED_FILE, validated);
        res.json({
          success: true,
          feed: validated,
          warning: null
        });
      } else {
        throw new Error("Invalid array template returned from AI compiler");
      }
    } catch (err: any) {
      console.error("Gemini feed synthesis failed:", err);
      res.json({
        success: false,
        error: err.message || "Failed to compile custom morning briefing.",
        feed: FallbackFeed
      });
    }
  });

  // Clear customization and restore defaults
  app.post("/api/feed/reset", (req, res) => {
    saveJsonFile(CUSTOM_FEED_FILE, []);
    res.json({ success: true, feed: FallbackFeed });
  });

  // Interactive AI conversation layer about a specific article
  app.post("/api/chat", async (req, res) => {
    const { articleId, messages, prompt } = req.body;
    if (!articleId || !prompt) {
      res.status(400).json({ error: "articleId and prompt are required" });
      return;
    }

    const article = getArticleById(articleId);
    if (!article) {
      res.status(404).json({ error: "Associated article not found" });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      // Elegant simulated local AI replies when API key is unconfigured
      setTimeout(() => {
        let simulatedAnswer = "";
        const lowerPrompt = prompt.toLowerCase();
        
        if (lowerPrompt.includes("deeper") || lowerPrompt.includes("details")) {
          simulatedAnswer = `Here is a deeper analytical breakdown:
1. **Underlying Forces**: The issues highlighted in *${article.title}* are highly coupled with global resource competition and modern industrial policies. 
2. **Technological Friction**: Replacing standard physical systems requires massive capital allocation. Integrated solutions usually hit scaling bottlenecks before deployment.
3. **Core Limitation**: The current state of deployment requires substantial testing which is why standard implementations are delayed. 

Would you like me to map out specific industry reports or contrasting policy viewpoints surrounding **${article.keyEntities[0] || "this topic"}**?`;
        } else if (lowerPrompt.includes("india")) {
          simulatedAnswer = `For India, the developments discussed in *${article.title}* are highly relevant:
- **Strategic Alignment**: India's ongoing digital, semiconductor, and healthcare frameworks (such as Digital India or National Health Stack) could act as natural domestic integration vectors.
- **Local Adaptation**: Deploying this at tier-2/3 scale requires localization. Infrastructure overhead remains a structural friction.
- **Economic Outlook**: If successfully integrated, this can yield massive localized multipliers across key public utilities and services, directly aligning with India's long-term macro plans.`;
        } else if (lowerPrompt.includes("opposing") || lowerPrompt.includes("contrarian") || lowerPrompt.includes("critic")) {
          simulatedAnswer = `Historically, critics raise several key warnings regarding *${article.title}*:
- **Acoustic/Environmental Overhead**: Many researchers argue that the ecological footprint (or regulatory overhead is severely under-estimated in initial forecasts).
- **Centralization Trap**: Opposing factions emphasize that decentralized protocols often suffer from speed penalties and are highly susceptible to sophisticated network coordination exploits.
- **Safety Overrides**: Activists warn that rushing deployment without extensive environmental panels could lead to unintended regional feedback loops.`;
        } else {
          simulatedAnswer = `This is a highly insightful query regarding **${article.title}**. 
Looking closely at *${article.keyEntities.join(", ") || "the core facts"}*, the main challenge is verifying positioning data without creating bureaucratic bottlenecks.

Under the framework of our morning intelligence briefing, this matters because it bridges traditional geopolitical tensions with highly specific technological solutions. Let me know if you would like me to discuss the systemic history or opposing viewpoints regarding any specific component!`;
        }
        
        res.json({
          role: "model",
          content: simulatedAnswer,
          timestamp: new Date().toISOString()
        });
      }, 800);
      return;
    }

    try {
      // Compose system instruction to define the absolute target persona: professional, analytical, concise
      const systemInstruction = `You are the lead intelligence analyst of "SignalFeed"—a high-signal, zero-clutter morning briefing.
The user is currently studying the following curated article:
- TITLE: ${article.title}
- SOURCE: ${article.source}
- KEY FACTS: ${article.summaryPoints.join(" | ")}
- WHY IT MATTERS: ${article.whyItMatters}
- HISTORICAL/BACKGROUND CONTEXT: ${article.backgroundContext}
- RELEVANT ENTITIES: ${article.keyEntities.join(", ")}

Your conversational response must support depth and breadth:
1. Be extremely direct, cerebral, and professional. Avoid social pleasantries ("Sure!", "That's a great question!").
2. Answer the user's focus precisely. Support assertions with rich historical analogies, scientific terms, or geopolitical realities.
3. Utilize clean Markdown (bolding, clear lists) to keep readability high so it feels like a private intelligence memo.`;

      // Structure conversational context
      const chatHistory = (messages || []).map((m: any) => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));

      // Append latest question
      chatHistory.push({
        role: "user",
        parts: [{ text: prompt }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: chatHistory,
        config: {
          systemInstruction,
          temperature: 0.7
        }
      });

      res.json({
        role: "model",
        content: response.text || "I was unable to analyze this topic. Please try a different query.",
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      console.error("Gemini conversation layer failed:", err);
      res.status(500).json({ error: "Expert assistant was unable to link context. Error details: " + err.message });
    }
  });

  // Vite Integration for UI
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

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SignalFeed Intelligence Server running on http://localhost:${PORT}`);
  });
}

startServer();
