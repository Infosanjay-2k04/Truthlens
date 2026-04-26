import React, { useState, useEffect } from "react";
import { AnalysisResult } from '@workspace/api-client-react/src/generated/api.schemas';
import { getPlatformTitle } from '@/lib/platform';

// Frontend-only thumbnail analyzer (heuristic/mocked)
// This replaces the backend API for local development or demo purposes.

function parseYouTubeId(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com")) {
      return u.searchParams.get("v") || undefined;
    }
    if (u.hostname === "youtu.be") {
      return u.pathname.slice(1);
    }
  } catch (e) {
    // not a full URL, maybe it's just an id
    if (/^[a-zA-Z0-9_-]{11}$/.test(url)) return url;
  }
  return undefined;
}

async function fetchYouTubeTitle(youtubeUrl: string) {
  try {
    const oembed = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      youtubeUrl,
    )}&format=json`;
    const res = await fetch(oembed);
    if (!res.ok) return undefined;
    const data = await res.json();
    return data.title as string | undefined;
  } catch (e) {
    return undefined;
  }
}

export function detectPlatformFromUrl(input: string | undefined) {
  if (!input) return 'unknown';
  try {
    const u = new URL(input);
    const h = u.hostname.toLowerCase();
    const p = u.pathname.toLowerCase();
    if (h.includes('youtube.com') || h.includes('youtu.be')) return 'youtube';
    if (h.includes('linkedin.com')) return 'linkedin';
    if (h.includes('instagram.com') || p.startsWith('/reel') || p.includes('/reel/')) return 'instagram';
    if (h.includes('amazon.') || h.includes('flipkart.com')) return 'marketplace';
    if (h.includes('news') || p.includes('/news') || p.includes('/article')) return 'article';
    if (input.startsWith('mailto:') || (input.includes('@') && input.toLowerCase().includes('subject:'))) return 'email';
    return 'website';
  } catch (e) {
    const s = String(input).toLowerCase();
    if (s.includes('subject:') || s.includes('from:') || s.startsWith('mailto:')) return 'email';
    return 'unknown';
  }
}

async function fetchHtml(url: string) {
  try {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) return undefined;
    const text = await res.text();
    return text;
  } catch (e) {
    return undefined;
  }
}

function scoreByKeywords(text: string | undefined, keywords: string[]) {
  if (!text) return { matches: [], score: 0 };
  const lower = text.toLowerCase();
  const matches = keywords.filter(k => lower.includes(k));
  return { matches, score: matches.length };
}

function uniqueKeywords(keywords: string[]) {
  return Array.from(new Set(keywords.map((k) => k.toLowerCase().trim()).filter(Boolean)));
}

type Verdict = "clickbait" | "genuine" | "suspicious";
export type AnalysisStepId =
  | "url_received"
  | "platform_detected"
  | "content_extracted"
  | "signals_found"
  | "verdict_generated"
  | "saved_to_history";

export const ANALYSIS_STEPS: Array<{ id: AnalysisStepId; label: string }> = [
  { id: "url_received", label: "URL Received" },
  { id: "platform_detected", label: "Platform Detected" },
  { id: "content_extracted", label: "Content Extracted" },
  { id: "signals_found", label: "Signals Found" },
  { id: "verdict_generated", label: "Verdict Generated" },
  { id: "saved_to_history", label: "Saved to History" },
];

function analyzeTitleForSignals(title?: string, url?: string) {
  const signals: string[] = [];
  let verdict: Verdict = "genuine";
  let confidence = 85;

  const hasTitle = Boolean(title && title.trim());
  if (!title) title = "";

  const upperWords = (title.match(/\b[A-Z]{2,}\b/g) || []).length;
  const exclaims = (title.match(/!/g) || []).length;
  const lower = title.toLowerCase();
  const sensational = uniqueKeywords([
    "shocking",
    "unbelievable",
    "must see",
    "you won't believe",
    "secret",
    "exposed",
    "crazy",
    "insane",
    "amazing",
    "dhamaaka",
    "hairan",
    "chaukane wala",
    "viral sach",
    "must watch",
    "dekhna mat bhoolna",
  ]);
  const hasSensational = sensational.some((s) => lower.includes(s));

  if (upperWords >= 2) signals.push("All-caps text");
  if (exclaims > 0) signals.push("Exclamation mark");
  if (hasSensational) signals.push("Sensational language");
  if (url && url.includes("/shorts/")) signals.push("Shorts");
  if (!hasTitle) signals.push("Missing title metadata");

  if (!hasTitle) {
    verdict = "suspicious";
    confidence = 50;
  } else if (upperWords >= 2 || exclaims >= 1 || hasSensational) {
    verdict = "clickbait";
    confidence = 75 + Math.min(20, upperWords * 5 + exclaims * 5);
  } else if (signals.length > 0) {
    verdict = "suspicious";
    confidence = 55;
  } else {
    verdict = "genuine";
    confidence = 88;
  }

  return { signals, verdict, confidence };
}

function withPrecisionGate(input: {
  verdict: Verdict;
  confidenceScore: number;
  explanation: string;
  signals: string[];
  minimumConfidence?: number;
}) {
  const minimumConfidence = input.minimumConfidence ?? 86;
  const confidenceScore = Math.max(0, Math.min(100, Math.round(input.confidenceScore)));
  if (input.verdict !== "suspicious" && confidenceScore < minimumConfidence) {
    return {
      ...input,
      verdict: "suspicious" as Verdict,
      confidenceScore,
      explanation: `${input.explanation} Auto-escalated to suspicious because confidence is below ${minimumConfidence}%.`,
      signals: [...input.signals, "Low-confidence prediction (manual review recommended)"],
    };
  }
  return {
    ...input,
    confidenceScore,
  };
}

async function analyzeArticle(url: string) {
  const html = await fetchHtml(url);
  let title: string | undefined;
  let body: string | undefined;
  if (html) {
    try {
      const dp = new DOMParser();
      const doc = dp.parseFromString(html, 'text/html');
      title = doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || doc.querySelector('title')?.textContent || undefined;
      body = Array.from(doc.querySelectorAll('p')).map(p => p.textContent || '').join('\n\n');
    } catch (e) {
      // ignore parse errors
    }
  }

  const shockKeywords = uniqueKeywords([
    'shocking','unbelievable','you won\'t believe','secret','exposed','reveal','surprising',
    'chaukane wala','hairan','sach khulasa','dhamakedar','sensational'
  ]);
  const urgency = uniqueKeywords([
    'must read','now','urgent','breaking','don\'t miss','today','limited time',
    'abhi','turant','aaj hi','jaldi','limited offer'
  ]);
  const mismatch = (title && body) ? (title.split(' ').slice(0,5).join(' ') !== (body || '').split(' ').slice(0,5).join(' ')) : false;
  const shock = scoreByKeywords((title || '') + '\n' + (body || ''), shockKeywords);
  const urg = scoreByKeywords((title || '') + '\n' + (body || ''), urgency);

  const signals = [] as string[];
  if (mismatch) signals.push('Headline/content mismatch');
  if (shock.matches.length) signals.push('Shock words: ' + shock.matches.join(', '));
  if (urg.matches.length) signals.push('Urgency signals: ' + urg.matches.join(', '));

  const verdict: Verdict = signals.length >= 2 ? 'clickbait' : (signals.length === 1 ? 'suspicious' : 'genuine');
  const hasEnoughText = Boolean((title || "").trim()) || Boolean((body || "").trim());
  const confidence = hasEnoughText ? Math.min(95, 66 + signals.length * 12) : 52;
  const gated = withPrecisionGate({
    verdict,
    confidenceScore: confidence,
    explanation: `Detected signals: ${signals.join('; ') || 'none'}`,
    signals: hasEnoughText ? signals : [...signals, "Insufficient page content for a reliable verdict"],
  });

  return {
    id: Date.now(),
    platform: 'article',
    title,
    body: body?.slice(0, 1000),
    verdict: gated.verdict,
    confidenceScore: gated.confidenceScore,
    explanation: gated.explanation,
    signals: gated.signals,
    analyzedAt: new Date().toISOString(),
  };
}

async function analyzeEmail(raw: string) {
  let subject: string | undefined;
  let body: string | undefined;
  if (raw.startsWith('mailto:')) {
    try {
      const u = new URL(raw);
      subject = u.searchParams.get('subject') || undefined;
      body = u.searchParams.get('body') || undefined;
    } catch (e) {}
  } else {
    const lines = raw.split(/\r?\n/);
    subject = lines.find(l => l.toLowerCase().startsWith('subject:'))?.split(':').slice(1).join(':').trim();
    body = lines.slice(5).join('\n');
    if (!body) body = raw;
  }

  const spamWords = uniqueKeywords([
    'winner','congratulations','free','click here','act now','limited time','risk free','guarantee',
    'jeet gaye','badhai ho','muft','yahan click karein','abhi karein'
  ]);
  const urgency = uniqueKeywords([
    'urgent','immediately','as soon as possible','act now','limited time',
    'turant','abhi','der mat karo','aaj hi'
  ]);
  const spam = scoreByKeywords((subject || '') + '\n' + (body || ''), spamWords);
  const urg = scoreByKeywords((subject || '') + '\n' + (body || ''), urgency);

  const signals = [] as string[];
  if (spam.matches.length) signals.push('Spammy language: ' + spam.matches.slice(0,5).join(', '));
  if (urg.matches.length) signals.push('Urgency words: ' + urg.matches.join(', '));

  const verdict: Verdict = signals.length >= 2 ? 'clickbait' : (signals.length === 1 ? 'suspicious' : 'genuine');
  const hasEnoughText = Boolean((subject || "").trim()) || Boolean((body || "").trim());
  const confidence = hasEnoughText ? Math.min(95, 64 + signals.length * 12) : 50;
  const gated = withPrecisionGate({
    verdict,
    confidenceScore: confidence,
    explanation: `Detected signals: ${signals.join('; ') || 'none'}`,
    signals: hasEnoughText ? signals : [...signals, "Insufficient email content for a reliable verdict"],
  });

  return {
    id: Date.now(),
    platform: 'email',
    title: subject || 'Email Content Analyzed',
    body: (body || '').slice(0,1000),
    verdict: gated.verdict,
    confidenceScore: gated.confidenceScore,
    explanation: gated.explanation,
    signals: gated.signals,
    analyzedAt: new Date().toISOString(),
  };
}

async function analyzeLinkedIn(url: string) {
  const html = await fetchHtml(url);
  let text = '';
  if (html) {
    try {
      const dp = new DOMParser();
      const doc = dp.parseFromString(html, 'text/html');
      text = Array.from(doc.querySelectorAll('.feed-shared-update-v2__description, .update-components-text')).map(n => n.textContent || '').join('\n');
    } catch (e) {}
  }
  const engagementBait = uniqueKeywords([
    'comment below','like if','share if','tag a friend','tag someone',
    'comment karo','like karo','share karo','friend ko tag karo'
  ]);
  const exaggerated = uniqueKeywords([
    'life changing','best ever','unbelievable','amazing','miracle',
    'zindagi badal dega','sabse best','jadui','kamal ka'
  ]);
  const eb = scoreByKeywords(text, engagementBait);
  const ex = scoreByKeywords(text, exaggerated);
  const signals = [] as string[];
  if (eb.score) signals.push('Engagement bait: ' + eb.matches.join(', '));
  if (ex.score) signals.push('Exaggerated claims: ' + ex.matches.join(', '));
  const verdict: Verdict = signals.length >=2 ? 'clickbait' : (signals.length===1 ? 'suspicious' : 'genuine');
  const gated = withPrecisionGate({
    verdict,
    confidenceScore: 58 + signals.length * 14,
    explanation: `Signals: ${signals.join('; ') || 'none'}`,
    signals,
  });
  return {
    id: Date.now(), platform: 'linkedin', title: undefined, body: text.slice(0,1000), verdict: gated.verdict, confidenceScore: gated.confidenceScore, explanation: gated.explanation, signals: gated.signals, analyzedAt: new Date().toISOString()
  };
}

async function analyzeInstagram(url: string) {
  const html = await fetchHtml(url);
  let caption = '';
  if (html) {
    try {
      const dp = new DOMParser();
      const doc = dp.parseFromString(html, 'text/html');
      caption = doc.querySelector('meta[property="og:description"]')?.getAttribute('content') || Array.from(doc.querySelectorAll('meta')).map(m=>m.getAttribute('content')||'').join(' ');
    } catch (e) {}
  }
  const bait = uniqueKeywords([
    'wait for it','watch till end','you won\'t believe','shocking','must watch',
    'end tak dekho','ruk jao','abhi dekho','hairan reh jaoge'
  ]);
  const res = scoreByKeywords(caption, bait);
  const signals = res.matches.length ? ['Bait captions: ' + res.matches.join(', ')] : [];
  const verdict: Verdict = signals.length ? 'suspicious' : 'genuine';
  const gated = withPrecisionGate({
    verdict,
    confidenceScore: 68 + signals.length * 10,
    explanation: `Signals: ${signals.join('; ') || 'none'}`,
    signals,
  });
  return { id: Date.now(), platform: 'instagram', title: undefined, body: caption.slice(0,1000), verdict: gated.verdict, confidenceScore: gated.confidenceScore, explanation: gated.explanation, signals: gated.signals, analyzedAt: new Date().toISOString() };
}

async function analyzeMarketplace(url: string) {
  const html = await fetchHtml(url);
  let title='';
  let desc='';
  if (html) {
    try {
      const dp = new DOMParser();
      const doc = dp.parseFromString(html, 'text/html');
      title = doc.querySelector('title')?.textContent || doc.querySelector('#productTitle')?.textContent || '';
      desc = Array.from(doc.querySelectorAll('#feature-bullets li, #productDescription, ._1mYa1x')).map(n=>n.textContent||'').join('\n');
    } catch(e){}
  }
  const exaggerated = uniqueKeywords([
    'best seller','guaranteed','no questions asked','lifetime warranty','exclusive deal',
    'sabse zyada bikne wala','guarantee','pakka fayda'
  ]);
  const falseDiscounts = uniqueKeywords([
    'was','now only','limited stock','only 1 left','hurry',
    'sirf aaj','jaldi karein','stock khatam hone wala hai','last piece'
  ]);
  const ex = scoreByKeywords(title + '\n' + desc, exaggerated);
  const fd = scoreByKeywords(title + '\n' + desc, falseDiscounts);
  const signals = [] as string[];
  if (ex.score) signals.push('Exaggerated claims: ' + ex.matches.join(', '));
  if (fd.score) signals.push('Urgency/discount language: ' + fd.matches.join(', '));
  const verdict: Verdict = signals.length>=2 ? 'clickbait' : (signals.length===1 ? 'suspicious' : 'genuine');
  const gated = withPrecisionGate({
    verdict,
    confidenceScore: 63 + signals.length * 13,
    explanation: `Signals: ${signals.join('; ') || 'none'}`,
    signals,
  });
  return { id: Date.now(), platform: 'marketplace', title: title?.trim(), body: desc.slice(0,1000), verdict: gated.verdict, confidenceScore: gated.confidenceScore, explanation: gated.explanation, signals: gated.signals, analyzedAt: new Date().toISOString() };
}

async function analyzeWebsite(url: string) {
  // fallback generic website/blog analyzer
  return analyzeArticle(url);
}

export function useThumbnailDetection() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [result, setResult] = useState<any | null>(null);
  const [currentStep, setCurrentStep] = useState<AnalysisStepId | null>(null);
  const [completedSteps, setCompletedSteps] = useState<AnalysisStepId[]>([]);

  const markStep = async (step: AnalysisStepId, delayMs = 220) => {
    setCurrentStep(step);
    setCompletedSteps((prev) => (prev.includes(step) ? prev : [...prev, step]));
    await new Promise((r) => setTimeout(r, delayMs));
  };

  async function analyze({ data }: { data: { youtubeUrl?: string; url?: string; platform?: string } }) {
    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    setCurrentStep(null);
    setCompletedSteps([]);

    try {
      const rawUrl = data.youtubeUrl || data.url;
      await markStep("url_received");
      const platform = data.platform || detectPlatformFromUrl(rawUrl);
      await markStep("platform_detected");

      if (platform === 'youtube') {
        const youtubeUrl = rawUrl as string;
        const videoId = parseYouTubeId(youtubeUrl) || youtubeUrl;
        const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
        const title = await fetchYouTubeTitle(youtubeUrl);
        await markStep("content_extracted");
        const { signals, verdict, confidence } = analyzeTitleForSignals(
          title,
          youtubeUrl,
        );
        await markStep("signals_found");
        const gated = withPrecisionGate({
          verdict,
          confidenceScore: confidence,
          explanation: `Heuristic analysis based on title and URL signals: ${signals.join(", ") || "none"}.`,
          signals,
        });

        const suggestions: Array<{ type: string; text: string }> = [];
        if (title) {
          const cleaned = title.replace(/!+/g, '!').replace(/\b([A-Z]{2,})\b/g, (m) => {
            return m.charAt(0) + m.slice(1).toLowerCase();
          });
          if (cleaned !== title) suggestions.push({ type: 'title', text: cleaned });
          const short = title.length > 60 ? title.slice(0, 57).trim() + '...' : title;
          if (short !== title) suggestions.push({ type: 'title', text: short });
        }

        const res = {
          id: Date.now(),
          videoId,
          videoTitle: title,
          thumbnailUrl,
          inputUrl: youtubeUrl,
          verdict: gated.verdict,
          confidenceScore: gated.confidenceScore,
          explanation: gated.explanation,
          signals: gated.signals,
          suggestions,
          analyzedAt: new Date().toISOString(),
          platform: 'youtube',
        };
        await markStep("verdict_generated");

        await new Promise((r) => setTimeout(r, 600));
        setResult(res);
        try {
          const STORAGE_KEY = "truthlens.history";
          const raw = localStorage.getItem(STORAGE_KEY);
          const arr = raw ? (JSON.parse(raw) as any[]) : [];
          const next = [res, ...arr].slice(0, 50);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          window.dispatchEvent(new CustomEvent('truthlens:history-updated'));
        } catch (e) {}
        await markStep("saved_to_history");
        setIsAnalyzing(false);
        return;
      }

      let res: any = null;
      if (platform === 'article') res = await analyzeArticle(rawUrl || '');
      else if (platform === 'email') res = await analyzeEmail(rawUrl || '');
      else if (platform === 'linkedin') res = await analyzeLinkedIn(rawUrl || '');
      else if (platform === 'instagram') res = await analyzeInstagram(rawUrl || '');
      else if (platform === 'marketplace') res = await analyzeMarketplace(rawUrl || '');
      else if (platform === 'website') res = await analyzeWebsite(rawUrl || '');
      else res = await analyzeWebsite(rawUrl || '');
      await markStep("content_extracted");
      await markStep("signals_found");

      const normalized = {
        id: res.id || Date.now(),
        videoId: String(res.id || ''),
        videoTitle: getPlatformTitle(platform, res.title, res.body),
        thumbnailUrl: res.thumbnailUrl || undefined,
        inputUrl: rawUrl || "",
        verdict: res.verdict || 'suspicious',
        confidenceScore: res.confidenceScore || 60,
        explanation: res.explanation || '',
        signals: res.signals || [],
        suggestions: res.suggestions || [],
        analyzedAt: res.analyzedAt || new Date().toISOString(),
        platform,
      };
      await markStep("verdict_generated");

      await new Promise((r) => setTimeout(r, 600));
      setResult(normalized);
      try {
        const STORAGE_KEY = "truthlens.history";
        const raw = localStorage.getItem(STORAGE_KEY);
        const arr = raw ? (JSON.parse(raw) as any[]) : [];
        const next = [normalized, ...arr].slice(0, 50);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        window.dispatchEvent(new CustomEvent('truthlens:history-updated'));
      } catch (e) {}
      await markStep("saved_to_history");
    } catch (e: any) {
      setError(e instanceof Error ? e : new Error(String(e)));
    } finally {
      setIsAnalyzing(false);
    }
  }

  function reset() {
    setResult(null);
    setError(null);
  }

  return {
    analyze,
    analyzeAsync: async (props: any) => analyze(props),
    isAnalyzing,
    error,
    result,
    reset,
    currentStep,
    completedSteps,
    analysisSteps: ANALYSIS_STEPS,
    progressPercent: Math.round((completedSteps.length / ANALYSIS_STEPS.length) * 100),
  };
}

export function useDetectionHistory() {
  // Frontend-only history persisted to localStorage for convenience in the UI.
  // key used: `truthlens.history`
  const STORAGE_KEY = "truthlens.history";
  const [data, setData] = useState<AnalysisResult[] | null>(null);

  const reloadHistory = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setData([]);
        return;
      }
      const parsed = JSON.parse(raw) as AnalysisResult[];
      setData(parsed);
    } catch (e) {
      setData([]);
    }
  };

  useEffect(() => {
    reloadHistory();
    const onHistoryUpdated = () => reloadHistory();
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) reloadHistory();
    };
    window.addEventListener('truthlens:history-updated', onHistoryUpdated as EventListener);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('truthlens:history-updated', onHistoryUpdated as EventListener);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  // helper to push a new result into storage (used by other parts via window event)
  const push = (item: AnalysisResult) => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const arr = raw ? (JSON.parse(raw) as AnalysisResult[]) : [];
      // prepend newest
      const next = [item, ...arr].slice(0, 50);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setData(next);
      window.dispatchEvent(new CustomEvent('truthlens:history-updated'));
    } catch (e) {
      // ignore
    }
  };

  // expose a small API
  return {
    data: (data || []) as AnalysisResult[],
    isLoading: data === null,
    push,
    clear: () => {
      localStorage.removeItem(STORAGE_KEY);
      setData([]);
      window.dispatchEvent(new CustomEvent('truthlens:history-updated'));
    },
  } as const;
}
