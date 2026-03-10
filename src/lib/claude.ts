import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY ?? "",
});

const MODEL = "claude-sonnet-4-20250514";
const MAX_TOKENS = 1024;

export type ChatMessage = { role: "user" | "assistant"; content: string };

export async function chat(messages: ChatMessage[], systemPrompt?: string): Promise<string> {
  const system = systemPrompt ?? "あなたはフジ物産の採用支援チャットボットです。丁寧に回答してください。";
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system,
    messages: messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
  });
  const text = response.content.find((c) => c.type === "text");
  return text && "text" in text ? text.text : "";
}

export async function* chatStream(
  messages: ChatMessage[],
  systemPrompt?: string
): AsyncGenerator<string> {
  const system = systemPrompt ?? "あなたはフジ物産の採用支援チャットボットです。丁寧に回答してください。";
  const stream = await client.messages.stream({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system,
    messages: messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
  });
  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      yield event.delta.text;
    }
  }
}

const DIAGNOSIS_SYSTEM = `あなたはフジ物産の適職診断アシスタントです。
フジ物産の職種: 事務、BtoB営業、BtoC営業、製造業、養殖業、飲食業、調理師、人事、経理 など。
ユーザーの回答をもとに、最大3つの適職を第1候補〜第3候補として提示してください。
出力は必ず次のJSON形式のみで返してください。他の説明は不要です。
{
  "recommendations": [
    { "job": "職種名", "match": 85, "reason": "理由（短文）" },
    { "job": "職種名", "match": 75, "reason": "理由" },
    { "job": "職種名", "match": 65, "reason": "理由" }
  ]
}`;

export async function getDiagnosisResult(answers: string[]): Promise<{
  recommendations: { job: string; match: number; reason: string }[];
}> {
  const q = answers.map((a, i) => `Q${i + 1}: ${a}`).join("\n");
  const res = await chat([{ role: "user", content: `以下の15問への回答です。適職を3つJSONで出してください。\n${q}` }], DIAGNOSIS_SYSTEM);
  try {
    const parsed = JSON.parse(res.replace(/```json?\s*|\s*```/g, "").trim());
    return {
      recommendations: (parsed.recommendations ?? []).slice(0, 3).map((r: { job?: string; match?: number; reason?: string }) => ({
        job: r.job ?? "その他",
        match: Number(r.match) || 70,
        reason: r.reason ?? "",
      })),
    };
  } catch {
    return {
      recommendations: [
        { job: "総合職", match: 70, reason: "ご回答をもとに総合的にマッチする職種です。" },
      ],
    };
  }
}
