const SESSION_KEY = "fuji_session_token";

export function getSessionToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(SESSION_KEY);
}

export function setSessionToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SESSION_KEY, token);
}

export function clearSessionToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
}

async function apiFetch<T>(
  path: string,
  options: RequestInit & { sessionToken?: string | null } = {}
): Promise<{ data?: T; error?: { code: string; message: string } }> {
  const { sessionToken = getSessionToken(), ...rest } = options;
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(rest.headers as Record<string, string>),
  };
  if (sessionToken) (headers as Record<string, string>)["X-Session-Token"] = sessionToken;
  const res = await fetch(`/api${path}`, { ...rest, headers });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) return { error: json.error || { code: "ERROR", message: res.statusText } };
  return { data: json.data };
}

export const api = {
  session: {
    create: (nickname: string) =>
      apiFetch<{ sessionToken: string; userId: string }>("/session/create", {
        method: "POST",
        body: JSON.stringify({ nickname }),
        sessionToken: null,
      }),
    verify: () => apiFetch<{ userId: string; nickname: string; sessionId: string }>("/session/verify"),
  },
  chat: {
    send: (content: string) =>
      fetch("/api/chat/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Session-Token": getSessionToken() || "",
        },
        body: JSON.stringify({ content }),
      }),
    history: () =>
      apiFetch<{ id: string; role: string; content: string; timestamp: string }[]>("/chat/history"),
  },
  diagnosis: {
    start: () => apiFetch<{ step: number; totalSteps: number; question: string }>("/diagnosis/start", { method: "POST" }),
    answer: (answer: string) =>
      apiFetch<{
        completed: boolean;
        step: number;
        totalSteps: number;
        question?: string;
        result?: { job: string; match: number; reason: string }[];
      }>("/diagnosis/answer", { method: "POST", body: JSON.stringify({ answer }) }),
    result: () =>
      apiFetch<{ recommendations: { job: string; match: number; reason: string }[]; createdAt: string }>(
        "/diagnosis/result"
      ),
  },
  interview: {
    request: (body: { email: string; name: string; phone: string; remarks?: string }) =>
      apiFetch<{ id: string; status: string }>("/interview/request", {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
};
