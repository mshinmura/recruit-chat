const ADMIN_TOKEN_KEY = "fuji_admin_token";

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export function clearAdminToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

async function adminFetch<T>(path: string, options: RequestInit = {}): Promise<{ data?: T; error?: { code: string; message: string } }> {
  const token = getAdminToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string>),
  };
  const res = await fetch(`/api${path}`, { ...options, headers });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) return { error: json.error || { code: "ERROR", message: res.statusText } };
  return { data: json.data };
}

export const adminApi = {
  login: (email: string, password: string) =>
    adminFetch<{ token: string }>("/admin/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () => adminFetch("/admin/auth/logout", { method: "POST" }),
  users: () => adminFetch<{ id: string; nickname: string; email: string | null; name: string | null; createdAt: string }[]>("/admin/users"),
  user: (id: string) => adminFetch(`/admin/users/${id}`),
  chats: () => adminFetch<{ id: string; userId: string; user: { nickname: string }; messageCount: number; startedAt: string; diagnosisPhase: string }[]>("/admin/chats"),
  chat: (sessionId: string) => adminFetch(`/admin/chats/${sessionId}`),
  interviews: () =>
    adminFetch<{ id: string; email: string; name: string; phone: string; remarks: string | null; status: string; createdAt: string }[]>(
      "/admin/interviews"
    ),
  updateInterviewStatus: (id: string, status: string) =>
    adminFetch(`/admin/interviews/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
  stats: () =>
    adminFetch<{ users: number; sessions: number; diagnoses: number; interviews: number; interviewStatus: Record<string, number> }>(
      "/admin/stats/overview"
    ),
};
