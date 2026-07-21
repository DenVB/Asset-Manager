import { Router, type IRouter } from "express";
import { v4 as uuidv4 } from "uuid";
import {
  AnalyzeWebsiteBody,
  AnalyzeWebsiteResponse,
  SendChatMessageBody,
  SendChatMessageResponse,
} from "@workspace/api-zod";
import { scrapeWebsite } from "../lib/scraper";
import { analyzeWebsite, resolveApiKey, sendChatMessage } from "../lib/routerai";
import { saveSession, getSession } from "../lib/sessions";

const router: IRouter = Router();

// POST /analyze
router.post("/analyze", async (req, res): Promise<void> => {
  const parsed = AnalyzeWebsiteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Некорректный запрос: " + parsed.error.message });
    return;
  }

  const { url, apiKey: requestApiKey } = parsed.data;
  const apiKey = resolveApiKey(requestApiKey);

  if (!apiKey) {
    res.status(400).json({ error: "Не указан API ключ" });
    return;
  }

  req.log.info({ url }, "Analyzing website");

  // Step 1: Scrape
  const scrapeResult = await scrapeWebsite(url);
  if (!scrapeResult.ok) {
    res.status(400).json({ error: scrapeResult.error.message });
    return;
  }

  const { rawHtml, extractedText, url: normalizedUrl } = scrapeResult.data;

  // Step 2: Analyze with LLM
  const analysisResult = await analyzeWebsite(extractedText, normalizedUrl, apiKey);
  if (!analysisResult.ok) {
    res.status(500).json({ error: analysisResult.error });
    return;
  }

  // Step 3: Save session
  const sessionId = uuidv4();
  saveSession(sessionId, {
    url: normalizedUrl,
    extractedText,
    analysisJson: analysisResult.raw,
    createdAt: Date.now(),
  });

  req.log.info({ sessionId, company: analysisResult.result.company }, "Analysis complete");

  // Suppress unused variable warning
  void rawHtml;

  const response = AnalyzeWebsiteResponse.parse({
    ...analysisResult.result,
    sessionId,
  });

  res.json(response);
});

// POST /chat
router.post("/chat", async (req, res): Promise<void> => {
  const parsed = SendChatMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Некорректный запрос: " + parsed.error.message });
    return;
  }

  const { sessionId, message, history, apiKey: requestApiKey } = parsed.data;
  const apiKey = resolveApiKey(requestApiKey);

  if (!apiKey) {
    res.status(400).json({ error: "Не указан API ключ" });
    return;
  }

  const session = getSession(sessionId);
  if (!session) {
    res.status(400).json({ error: "Сессия анализа не найдена или истекла. Повторите анализ." });
    return;
  }

  const chatResult = await sendChatMessage(
    session.url,
    session.extractedText,
    session.analysisJson,
    history as { role: "user" | "assistant"; content: string }[],
    message,
    apiKey,
  );

  if (!chatResult.ok) {
    res.status(500).json({ error: chatResult.error });
    return;
  }

  res.json(SendChatMessageResponse.parse({ reply: chatResult.reply }));
});

export default router;
