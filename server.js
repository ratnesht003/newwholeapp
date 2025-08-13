import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import bodyParser from "body-parser";
import { evaluate } from "mathjs";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

const NEWS_API_KEY = "YOUR_NEWSAPI_KEY"; // Replace with your actual NewsAPI key

// Wikipedia API
async function searchWikipedia(prompt) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(prompt)}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Wikipedia returned ${res.status}`);
    const data = await res.json();
    if (data.extract) {
      console.log("✅ Wikipedia hit");
      return data.extract;
    }
  } catch (err) {
    console.error("❌ Wikipedia error:", err.message);
  }
  return null;
}

// DuckDuckGo API
async function searchDuckDuckGo(prompt) {
  const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(prompt)}&format=json&no_html=1`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    if (data.AbstractText) return data.AbstractText;
    if (data.Answer) return data.Answer;
    if (data.Definition) return data.Definition;
    if (data.RelatedTopics?.length > 0 && data.RelatedTopics[0].Text)
      return data.RelatedTopics[0].Text;
  } catch (err) {
    console.error("❌ DuckDuckGo error:", err.message);
  }
  return null;
}

// NewsAPI integration
async function getNewsArticles(prompt) {
  const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(prompt)}&language=en&sortBy=publishedAt&pageSize=3&apiKey=${NEWS_API_KEY}`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    if (data.articles?.length > 0) {
      console.log("🗞️ NewsAPI hit");
      return data.articles
        .map((a, i) => `📰 ${i + 1}. ${a.title} - ${a.source.name}\n${a.url}`)
        .join("\n\n");
    }
  } catch (err) {
    console.error("❌ News API error:", err.message);
  }
  return null;
}

// Inshorts fallback
async function getInshortsNews(category = "all") {
  const url = `https://inshortsapi.vercel.app/news?category=${category}`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    if (data?.data?.length > 0) {
      console.log("📲 Inshorts fallback");
      return data.data
        .slice(0, 3)
        .map((n, i) => `📰 ${i + 1}. ${n.title} - ${n.source_url}`)
        .join("\n\n");
    }
  } catch (err) {
    console.error("❌ Inshorts error:", err.message);
  }
  return null;
}

// Self-reference logic
function checkSelfPrompt(prompt) {
  const keywords = ["who am i", "tell me about myself", "about me", "describe me", "what do you know about me"];
  const lower = prompt.toLowerCase();
  return keywords.some(k => lower.includes(k));
}

// Decide best method based on prompt content
async function getAnswerFromPrompt(prompt) {
  // Check if it's a self-prompt
  if (checkSelfPrompt(prompt)) {
    return `🧠 You are a curious user seeking knowledge. I can't access personal details, but I'm here to help with anything else! 😊`;
  }

  // Try math
  try {
    const mathResult = evaluate(prompt);
    if (typeof mathResult === "number" || typeof mathResult === "boolean") {
      return `🧮 Result: ${mathResult}`;
    }
  } catch {}

  // Try Wikipedia
  const wiki = await searchWikipedia(prompt);
  if (wiki) return wiki;

  // Try News
  const isNewsPrompt = /news|latest|headline|defence|sports|current/i.test(prompt);
  if (isNewsPrompt) {
    const news = await getNewsArticles(prompt) || await getInshortsNews("national");
    if (news) return news;
  }

  // Try DuckDuckGo
  const duck = await searchDuckDuckGo(prompt);
  if (duck) return duck;

  return null;
}

// Main API endpoint
app.post("/api/ask", async (req, res) => {
  const { question } = req.body;
  if (!question || typeof question !== "string" || question.trim() === "") {
    return res.status(400).json({ response: "❌ Please enter a valid question." });
  }

  try {
    const answer = await getAnswerFromPrompt(question.trim());
    if (answer) {
      return res.status(200).json({ response: answer });
    } else {
      return res.status(200).json({ response: "⚠️ No valid answer found. Try rephrasing or being more specific." });
    }
  } catch (err) {
    console.error("❌ Internal error:", err.message);
    return res.status(500).json({ response: "❌ Server error occurred." });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
