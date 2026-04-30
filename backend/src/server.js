import "dotenv/config";
import express from "express";
import cors from "cors";
import { getProfile, profiles } from "./promptProfiles.js";
import { buildMessages } from "./promptTemplates.js";
import { callOpenRouterWithFallback } from "./openrouter.js";

const app = express();
const port = Number(process.env.PORT || 8787);

app.use(cors({
  origin: true
}));

app.use(express.json({
  limit: "8mb"
}));

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "PromptForge Local Backend"
  });
});

app.get("/api/profiles", (_req, res) => {
  res.json({
    profiles
  });
});

app.post("/api/generate", async (req, res) => {
  try {
    const {
      profileKey = "codex",
      objective = "",
      extraRules = "",
      docs = []
    } = req.body || {};

    if (!objective.trim() && (!Array.isArray(docs) || docs.length === 0)) {
      return res.status(400).json({
        error: "Informe um objetivo ou envie pelo menos um arquivo .md."
      });
    }

    const profile = getProfile(profileKey);
    const messages = buildMessages({
      profileKey,
      objective,
      extraRules,
      docs
    });

    const result = await callOpenRouterWithFallback({
      profile,
      messages
    });

    res.json({
      ok: true,
      profile: profile.label,
      model: result.model,
      content: result.content,
      usage: result.usage,
      attempts: result.attempts
    });
  } catch (err) {
    res.status(err.status || 500).json({
      error: err.message,
      details: err.details || null
    });
  }
});

app.listen(port, () => {
  console.log(`PromptForge backend rodando em http://localhost:${port}`);
});
