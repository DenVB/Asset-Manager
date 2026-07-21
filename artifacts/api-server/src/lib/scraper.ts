import axios from "axios";
import { parse } from "node-html-parser";
import { logger } from "./logger";

const MAX_TEXT_LENGTH = 25000;
const FETCH_TIMEOUT_MS = 15000;

function normalizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function validateUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.hostname.length > 0 && parsed.hostname.includes(".");
  } catch {
    return false;
  }
}

export type ScrapeResult = {
  url: string;
  rawHtml: string;
  extractedText: string;
};

export type ScrapeError = {
  code:
    | "INVALID_URL"
    | "FETCH_FAILED"
    | "TIMEOUT"
    | "EMPTY_CONTENT"
    | "DNS_ERROR";
  message: string;
};

export async function scrapeWebsite(
  rawUrl: string,
): Promise<{ ok: true; data: ScrapeResult } | { ok: false; error: ScrapeError }> {
  const url = normalizeUrl(rawUrl);

  if (!validateUrl(url)) {
    return {
      ok: false,
      error: { code: "INVALID_URL", message: "Некорректный URL адрес" },
    };
  }

  let html: string;

  try {
    const response = await axios.get(url, {
      timeout: FETCH_TIMEOUT_MS,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; AI-Auditor/1.0; +https://replit.app)",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "ru,en;q=0.9",
      },
      maxContentLength: 5 * 1024 * 1024, // 5MB max
      validateStatus: (status) => status < 500,
    });

    html = typeof response.data === "string" ? response.data : String(response.data);
  } catch (err: unknown) {
    if (axios.isAxiosError(err)) {
      if (err.code === "ECONNABORTED" || err.code === "ETIMEDOUT") {
        return { ok: false, error: { code: "TIMEOUT", message: "Сайт не ответил вовремя" } };
      }
      if (
        err.code === "ENOTFOUND" ||
        err.code === "EAI_AGAIN" ||
        err.code === "ESERVFAIL"
      ) {
        return { ok: false, error: { code: "DNS_ERROR", message: "Сайт не найден (ошибка DNS)" } };
      }
      return {
        ok: false,
        error: { code: "FETCH_FAILED", message: "Сайт недоступен" },
      };
    }
    logger.error({ err }, "Unexpected scrape error");
    return { ok: false, error: { code: "FETCH_FAILED", message: "Ошибка при загрузке сайта" } };
  }

  const extractedText = extractTextFromHtml(html);

  if (extractedText.trim().length < 50) {
    return {
      ok: false,
      error: { code: "EMPTY_CONTENT", message: "На сайте не найдено достаточно текста для анализа" },
    };
  }

  return {
    ok: true,
    data: {
      url,
      rawHtml: html.slice(0, 100_000), // cap raw html for session storage
      extractedText,
    },
  };
}

function extractTextFromHtml(html: string): string {
  const root = parse(html, {
    blockTextElements: {
      script: false,
      noscript: false,
      style: false,
      pre: true,
    },
  });

  // Remove unwanted elements
  for (const tag of ["script", "style", "svg", "noscript", "iframe", "nav", "footer", "header"]) {
    root.querySelectorAll(tag).forEach((el) => el.remove());
  }

  const parts: string[] = [];

  // Title
  const title = root.querySelector("title")?.text?.trim();
  if (title) parts.push(`TITLE: ${title}`);

  // Meta description
  const metaDesc = root
    .querySelector('meta[name="description"]')
    ?.getAttribute("content")
    ?.trim();
  if (metaDesc) parts.push(`META DESCRIPTION: ${metaDesc}`);

  // OG tags
  const ogTitle = root.querySelector('meta[property="og:title"]')?.getAttribute("content")?.trim();
  if (ogTitle) parts.push(`OG TITLE: ${ogTitle}`);
  const ogDesc = root.querySelector('meta[property="og:description"]')?.getAttribute("content")?.trim();
  if (ogDesc) parts.push(`OG DESCRIPTION: ${ogDesc}`);

  // H1, H2
  root.querySelectorAll("h1, h2").forEach((el) => {
    const text = el.text.trim();
    if (text) parts.push(`${el.tagName}: ${text}`);
  });

  // H3 (limited)
  root.querySelectorAll("h3").slice(0, 10).forEach((el) => {
    const text = el.text.trim();
    if (text) parts.push(`H3: ${text}`);
  });

  // Schema.org / JSON-LD
  root.querySelectorAll('script[type="application/ld+json"]').forEach((el) => {
    const text = el.text.trim();
    if (text) parts.push(`JSON-LD: ${text.slice(0, 2000)}`);
  });

  // Main content areas
  const contentSelectors = [
    "main",
    "article",
    '[class*="about"]',
    '[class*="service"]',
    '[class*="contact"]',
    '[id*="about"]',
    '[id*="service"]',
    "p",
    "li",
  ];

  for (const selector of contentSelectors) {
    root.querySelectorAll(selector).slice(0, 30).forEach((el) => {
      const text = el.text.replace(/\s+/g, " ").trim();
      if (text.length > 20) parts.push(text);
    });
  }

  // Deduplicate and join
  const seen = new Set<string>();
  const deduplicated: string[] = [];
  for (const part of parts) {
    const normalized = part.replace(/\s+/g, " ").trim();
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      deduplicated.push(normalized);
    }
  }

  let result = deduplicated.join("\n");

  // Limit length
  if (result.length > MAX_TEXT_LENGTH) {
    result = result.slice(0, MAX_TEXT_LENGTH) + "\n[...текст обрезан...]";
  }

  return result;
}
