import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { analysesTable } from "@workspace/db/schema";
import { desc } from "drizzle-orm";
import { AnalyzeThumbnailBody } from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

function extractVideoId(input: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const pattern of patterns) {
    const match = input.match(pattern);
    if (match) return match[1];
  }
  return null;
}

router.post("/analyze", async (req, res) => {
  const body = AnalyzeThumbnailBody.parse(req.body);
  const videoId = extractVideoId(body.youtubeUrl.trim());

  if (!videoId) {
    res.status(400).json({ error: "Invalid YouTube URL or video ID. Please enter a valid YouTube link." });
    return;
  }

  const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
  const fallbackThumbnailUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

  const prompt = `You are an expert at detecting clickbait and misleading content in YouTube thumbnails.

Analyze this YouTube thumbnail image and determine whether it is clickbait/misleading or genuine.

Look for these clickbait signals:
- Exaggerated or shocked facial expressions (open mouth, wide eyes)
- Sensational or misleading text overlays (ALL CAPS, excessive punctuation, "YOU WON'T BELIEVE", "GONE WRONG", "SHOCKING")
- Misleading visual elements (fake urgency, unrealistic promises, out-of-context imagery)
- Manipulative color schemes or arrows pointing at things for shock value
- Before/after setups that seem misleading
- Celebrity likenesses used deceptively
- Artificially dramatic or staged scenarios
- Numbers that seem unrealistic (e.g. "I LOST 50LBS IN 1 DAY")

Respond ONLY with a JSON object in exactly this format (no markdown, no code blocks, just raw JSON):
{
  "verdict": "clickbait" | "genuine" | "suspicious",
  "confidenceScore": <number 0-100>,
  "videoTitle": "<inferred title or topic from thumbnail text if visible, otherwise null>",
  "explanation": "<2-3 sentence explanation of your verdict>",
  "signals": ["<signal1>", "<signal2>", ...]
}

verdicts:
- "clickbait": Clear clickbait / misleading thumbnail (confidence >= 65)
- "suspicious": Has some clickbait elements but not conclusive (35-64)  
- "genuine": Honest, straightforward thumbnail (< 35 clickbait confidence)

signals should be an empty array [] if genuine.`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 1024,
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: prompt },
          {
            type: "image_url",
            image_url: { url: thumbnailUrl, detail: "high" },
          },
        ],
      },
    ],
  });

  const rawContent = response.choices[0]?.message?.content ?? "{}";

  let parsed: {
    verdict: string;
    confidenceScore: number;
    videoTitle?: string | null;
    explanation: string;
    signals: string[];
  };

  try {
    parsed = JSON.parse(rawContent.replace(/```json|```/g, "").trim());
  } catch {
    parsed = {
      verdict: "suspicious",
      confidenceScore: 50,
      explanation: "Unable to fully analyze the thumbnail.",
      signals: [],
    };
  }

  const [saved] = await db
    .insert(analysesTable)
    .values({
      videoId,
      videoTitle: parsed.videoTitle ?? null,
      thumbnailUrl: fallbackThumbnailUrl,
      verdict: parsed.verdict,
      confidenceScore: parsed.confidenceScore,
      explanation: parsed.explanation,
      signals: JSON.stringify(parsed.signals ?? []),
    })
    .returning();

  res.json({
    id: saved.id,
    videoId: saved.videoId,
    videoTitle: saved.videoTitle,
    thumbnailUrl: saved.thumbnailUrl,
    verdict: saved.verdict,
    confidenceScore: saved.confidenceScore,
    explanation: saved.explanation,
    signals: JSON.parse(saved.signals),
    analyzedAt: saved.analyzedAt.toISOString(),
  });
});

router.get("/history", async (_req, res) => {
  const rows = await db
    .select()
    .from(analysesTable)
    .orderBy(desc(analysesTable.analyzedAt))
    .limit(20);

  res.json(
    rows.map((r) => ({
      id: r.id,
      videoId: r.videoId,
      videoTitle: r.videoTitle,
      thumbnailUrl: r.thumbnailUrl,
      verdict: r.verdict,
      confidenceScore: r.confidenceScore,
      explanation: r.explanation,
      signals: JSON.parse(r.signals),
      analyzedAt: r.analyzedAt.toISOString(),
    }))
  );
});

export default router;
