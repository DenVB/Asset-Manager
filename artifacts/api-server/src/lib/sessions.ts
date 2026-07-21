/**
 * In-memory session store for analysis results.
 * Sessions expire after 2 hours. Max 200 sessions stored.
 */

export type SessionData = {
  url: string;
  extractedText: string;
  analysisJson: string; // raw JSON string of the LLM analysis result
  createdAt: number;
};

const sessions = new Map<string, SessionData>();
const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const MAX_SESSIONS = 200;

export function saveSession(sessionId: string, data: SessionData): void {
  // Evict oldest if at capacity
  if (sessions.size >= MAX_SESSIONS) {
    const oldest = [...sessions.entries()].sort(
      ([, a], [, b]) => a.createdAt - b.createdAt,
    )[0];
    if (oldest) sessions.delete(oldest[0]);
  }
  sessions.set(sessionId, data);
}

export function getSession(sessionId: string): SessionData | null {
  const session = sessions.get(sessionId);
  if (!session) return null;

  // Check TTL
  if (Date.now() - session.createdAt > SESSION_TTL_MS) {
    sessions.delete(sessionId);
    return null;
  }

  return session;
}

// Cleanup expired sessions periodically
setInterval(() => {
  const now = Date.now();
  for (const [id, session] of sessions.entries()) {
    if (now - session.createdAt > SESSION_TTL_MS) {
      sessions.delete(id);
    }
  }
}, 15 * 60 * 1000); // every 15 minutes
