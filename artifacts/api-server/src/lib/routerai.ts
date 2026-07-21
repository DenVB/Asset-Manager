import axios from "axios";
import { logger } from "./logger";

const BASE_URL = process.env.ROUTERAI_BASE_URL ?? "https://routerai.ru/api/v1";
const DEFAULT_MODEL = process.env.ROUTERAI_MODEL ?? "gpt-4o";

// ──────────────────────────────────────────
// HTTP client
// ──────────────────────────────────────────

type ChatMessage = { role: "user" | "assistant" | "system"; content: string };

interface CompletionRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  max_tokens?: number;
  response_format?: { type: "json_object" | "text" };
}

interface CompletionResponse {
  choices: Array<{
    message: { content: string | null };
  }>;
}

async function chatCompletion(
  apiKey: string,
  params: CompletionRequest,
): Promise<string> {
  const response = await axios.post<CompletionResponse>(
    `${BASE_URL}/chat/completions`,
    params,
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: 60_000,
    },
  );
  return response.data.choices[0]?.message?.content ?? "";
}

// ──────────────────────────────────────────
// API key resolver
// ──────────────────────────────────────────

export function resolveApiKey(requestKey?: string | null): string | null {
  return process.env.ROUTERAI_API_KEY ?? requestKey ?? null;
}

// ──────────────────────────────────────────
// Analysis
// ──────────────────────────────────────────

const ANALYSIS_SYSTEM_PROMPT = `Ты опытный AI-консультант по автоматизации бизнеса.

Проанализируй сайт компании и верни ответ строго в JSON формате без markdown-обёртки.

Определи максимально точно:
- чем занимается компания;
- какие услуги оказывает;
- какие процессы можно автоматизировать.

Предложи от 5 до 10 AI-агентов. Для каждого агента обязательно укажи:
- name: название агента
- description: какие задачи выполняет
- implementation: как внедряется
- benefit: какую пользу получает бизнес (включая экономию времени)
- score: оценка полезности по шкале 1–10 (число)

Если информации недостаточно — не выдумывай факты. Пиши что требуется дополнительная информация.

Отвечай ТОЛЬКО валидным JSON объектом следующей структуры:
{
  "company": "Название компании",
  "business": "Краткое описание бизнеса",
  "services": ["Услуга 1", "Услуга 2"],
  "audience": "Целевая аудитория",
  "problems": ["Проблема 1", "Проблема 2"],
  "automation": ["Что можно автоматизировать 1", "Что можно автоматизировать 2"],
  "agents": [
    {
      "name": "Название агента",
      "description": "Описание",
      "implementation": "Как внедряется",
      "benefit": "Польза для бизнеса",
      "score": 9
    }
  ]
}`;

export type AnalysisResult = {
  company: string;
  business: string;
  services: string[];
  audience: string;
  problems: string[];
  automation: string[];
  agents: Array<{
    name: string;
    description: string;
    implementation: string;
    benefit: string;
    score: number;
  }>;
};

export async function analyzeWebsite(
  extractedText: string,
  url: string,
  apiKey: string,
): Promise<{ ok: true; result: AnalysisResult; raw: string } | { ok: false; error: string }> {
  const model = process.env.ROUTERAI_MODEL ?? DEFAULT_MODEL;
  const userMessage = `URL сайта: ${url}\n\nИзвлечённый текст страницы:\n\n${extractedText}`;

  let responseText: string;

  try {
    responseText = await chatCompletion(apiKey, {
      model,
      messages: [
        { role: "system", content: ANALYSIS_SYSTEM_PROMPT },
        { role: "user", content: userMessage },
      ],
      temperature: 0.3,
      max_tokens: 4000,
      response_format: { type: "json_object" },
    });
  } catch (err: unknown) {
    logger.error({ err }, "RouterAI analysis error");
    const status = axios.isAxiosError(err) ? err.response?.status : null;
    if (status === 401) return { ok: false, error: "Неверный API ключ" };
    if (status === 429) return { ok: false, error: "Превышен лимит запросов к AI" };
    return { ok: false, error: "Ошибка при обращении к AI" };
  }

  if (!responseText) {
    return { ok: false, error: "AI вернул пустой ответ" };
  }

  // Parse JSON — strip markdown fences if present
  let jsonText = responseText.trim();
  const fenceMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) jsonText = fenceMatch[1]!.trim();

  try {
    const parsed = JSON.parse(jsonText) as AnalysisResult;

    if (!parsed.company || !parsed.business || !Array.isArray(parsed.agents)) {
      return { ok: false, error: "AI вернул некорректный ответ. Попробуйте ещё раз." };
    }

    parsed.agents = parsed.agents.map((a) => ({
      ...a,
      score: Math.max(1, Math.min(10, Number(a.score) || 5)),
    }));

    return { ok: true, result: parsed, raw: jsonText };
  } catch {
    return { ok: false, error: "Не удалось разобрать ответ AI. Попробуйте ещё раз." };
  }
}

// ──────────────────────────────────────────
// Chat
// ──────────────────────────────────────────

export type { ChatMessage };

const CHAT_SYSTEM_PROMPT_TEMPLATE = (
  url: string,
  extractedText: string,
  analysisJson: string,
) => `Ты AI-консультант по автоматизации бизнеса. Ты уже провёл анализ сайта ${url}.

Данные о сайте:
---
${extractedText.slice(0, 8000)}
---

Результаты твоего анализа:
---
${analysisJson}
---

Консультируй пользователя исключительно по результатам проведённого анализа. Используй анализ страницы, извлечённый текст и свои предыдущие выводы. Если вопрос выходит за рамки анализа — отвечай честно. Не выдумывай информацию.`;

export type UserChatMessage = { role: "user" | "assistant"; content: string };

export async function sendChatMessage(
  sessionUrl: string,
  sessionExtractedText: string,
  sessionAnalysisJson: string,
  history: UserChatMessage[],
  newMessage: string,
  apiKey: string,
): Promise<{ ok: true; reply: string } | { ok: false; error: string }> {
  const model = process.env.ROUTERAI_MODEL ?? DEFAULT_MODEL;
  const systemPrompt = CHAT_SYSTEM_PROMPT_TEMPLATE(
    sessionUrl,
    sessionExtractedText,
    sessionAnalysisJson,
  );

  const messages: ChatMessage[] = [
    { role: "system", content: systemPrompt },
    ...history.slice(-20).map((m) => ({ role: m.role, content: m.content })),
    { role: "user", content: newMessage.slice(0, 2000) },
  ];

  try {
    const reply = await chatCompletion(apiKey, {
      model,
      messages,
      temperature: 0.5,
      max_tokens: 2000,
    });

    if (!reply) return { ok: false, error: "AI вернул пустой ответ" };
    return { ok: true, reply };
  } catch (err: unknown) {
    logger.error({ err }, "RouterAI chat error");
    const status = axios.isAxiosError(err) ? err.response?.status : null;
    if (status === 401) return { ok: false, error: "Неверный API ключ" };
    return { ok: false, error: "Ошибка при обращении к AI" };
  }
}
