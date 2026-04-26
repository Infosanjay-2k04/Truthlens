import React, { useEffect, useState } from 'react';
import { Icons } from '@/components/ui/icons';

type LabelItem = {
  id: string;
  url: string;
  videoId?: string;
  videoTitle?: string;
  thumbnailUrl?: string;
  label?: 'genuine' | 'suspicious' | 'clickbait';
  reasons?: string[];
  annotatedAt?: string;
};

const STORAGE_KEY = 'truthlens.labels';

function parseYouTubeId(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtube.com')) return u.searchParams.get('v') || undefined;
    if (u.hostname === 'youtu.be') return u.pathname.slice(1);
  } catch (e) {
    if (/^[A-Za-z0-9_-]{11}$/.test(url)) return url;
  }
  return undefined;
}

async function fetchTitle(url: string) {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`);
    if (!res.ok) return undefined;
    const data = await res.json();
    return data.title as string | undefined;
  } catch (e) {
    return undefined;
  }
}

export default function AnnotatorPage() {
  const [items, setItems] = useState<LabelItem[]>([]);
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      setItems(raw ? JSON.parse(raw) : []);
    } catch (e) {
      setItems([]);
    }
  }, []);

  const persist = (next: LabelItem[]) => {
    setItems(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {}
  };

  const add = async () => {
    if (!url) return;
    setLoading(true);
    const vid = parseYouTubeId(url) || undefined;
    const thumbnail = vid ? `https://img.youtube.com/vi/${vid}/hqdefault.jpg` : undefined;
    const title = await fetchTitle(url).catch(() => undefined);
    const item: LabelItem = {
      id: Date.now().toString(),
      url,
      videoId: vid,
      videoTitle: title,
      thumbnailUrl: thumbnail,
    };
    const next = [item, ...items];
    persist(next);
    setUrl('');
    setLoading(false);
  };

  const setLabel = (id: string, label: LabelItem['label'], reasons: string[] = []) => {
    const next = items.map(it => it.id === id ? { ...it, label, reasons, annotatedAt: new Date().toISOString() } : it);
    persist(next);
  };

  const exportCSV = () => {
    const headers = ['id', 'videoId', 'url', 'thumbnailUrl', 'videoTitle', 'label', 'reasons', 'annotatedAt'];
    const rows = items.map(it => [
      it.id,
      it.videoId || '',
      it.url,
      it.thumbnailUrl || '',
      (it.videoTitle || '').replace(/"/g, '""'),
      it.label || '',
      (it.reasons || []).join('|'),
      it.annotatedAt || '',
    ].map(cell => `"${String(cell || '')}"`).join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const urlBlob = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = urlBlob;
    a.download = 'truthlens_labels.csv';
    a.click();
    URL.revokeObjectURL(urlBlob);
  };

  return (
    <div className="min-h-screen p-8 bg-[#f8f9fa]">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Annotator</h1>
          <div className="flex gap-2">
            <button onClick={exportCSV} className="px-3 py-2 bg-primary text-white rounded">Export CSV</button>
            <button onClick={() => { localStorage.removeItem(STORAGE_KEY); setItems([]); }} className="px-3 py-2 bg-white border rounded">Clear</button>
          </div>
        </div>

        <div className="flex gap-2 mb-6">
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste YouTube URL or ID" className="flex-1 px-3 py-2 rounded border" />
          <button onClick={add} disabled={loading} className="px-4 py-2 bg-primary text-white rounded">Add</button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {items.map(item => (
            <div key={item.id} className="bg-white p-4 rounded shadow">
              <div className="flex gap-4">
                <div className="w-28 h-16 bg-gray-100 overflow-hidden rounded">
                  {item.thumbnailUrl ? <img src={item.thumbnailUrl} alt={item.videoTitle} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No thumbnail</div>}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm">{item.videoTitle || 'Unknown Title'}</div>
                  <div className="text-xs text-gray-500">{item.videoId || item.url}</div>
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                <button onClick={() => setLabel(item.id, 'genuine')} className="px-3 py-1 rounded bg-green-100 text-green-800 text-sm">Genuine</button>
                <button onClick={() => setLabel(item.id, 'suspicious')} className="px-3 py-1 rounded bg-yellow-100 text-yellow-800 text-sm">Suspicious</button>
                <button onClick={() => setLabel(item.id, 'clickbait')} className="px-3 py-1 rounded bg-red-100 text-red-800 text-sm">Clickbait</button>
              </div>

              <div className="mt-2 text-xs text-gray-600">Label: <strong>{item.label || '—'}</strong>{item.annotatedAt ? ` • ${new Date(item.annotatedAt).toLocaleString()}` : ''}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
