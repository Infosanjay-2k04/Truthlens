import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Icons } from '@/components/ui/icons';
import { ResultCard } from '@/components/result-card';
import { HistorySection } from '@/components/history-section';
import { useThumbnailDetection, useDetectionHistory, detectPlatformFromUrl } from '@/hooks/use-detection';
import { useAuth } from '@workspace/replit-auth-web';
import DevMenu from '@/components/ui/dev-menu';
import { getPlatformMeta } from '@/lib/platform';
import { ExecutionTimelinePanel } from '@/components/execution-timeline-panel';
import { AnalysisProgressModal } from '@/components/analysis-progress-modal';
import { SessionAnalyticsDashboard } from '@/components/session-analytics-dashboard';

export default function Home() {
  const [url, setUrl] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [detectedPlatform, setDetectedPlatform] = useState<string | null>(null);
  const { analyze, isAnalyzing, result, error, reset, currentStep, completedSteps, analysisSteps, progressPercent } = useThumbnailDetection();
  const { data: history, isLoading: isHistoryLoading } = useDetectionHistory();
  const { user, isLoading: isAuthLoading, isAuthenticated, login, logout } = useAuth();
  const [devMode, setDevMode] = useState(false);
  const [navbarUrl, setNavbarUrl] = useState('');
  const analyzerRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    try {
      const toggle = typeof window !== 'undefined' && localStorage.getItem('truthlens.devMode') === '1';
      setDevMode(Boolean(toggle));
    } catch (e) {
      setDevMode(false);
    }
    function onChange() {
      try {
        const t = localStorage.getItem('truthlens.devMode') === '1';
        setDevMode(Boolean(t));
      } catch (e) {}
    }
    window.addEventListener('truthlens:dev-mode-changed', onChange);
    return () => window.removeEventListener('truthlens:dev-mode-changed', onChange);
  }, []);

  // auto-detect platform when URL changes and no explicit selection
  useEffect(() => {
    if (!url) {
      setDetectedPlatform(null);
      return;
    }
    try {
      const p = detectPlatformFromUrl(url || undefined) || null;
      setDetectedPlatform(p);
      if (!selectedPlatform) {
        setSelectedPlatform(p);
      }
    } catch (e) {
      setDetectedPlatform(null);
    }
  }, [url]);

  const handleAnalyze = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!url.trim() || isAnalyzing) return;
    analyze({ data: { url, platform: selectedPlatform || undefined } });
  };

  const activePlatform = selectedPlatform || detectedPlatform || 'youtube';
  const inputPlatformMeta = getPlatformMeta(activePlatform);

  const handleNavbarAnalyze = () => {
    const nextUrl = navbarUrl.trim();
    if (!nextUrl) return;
    const nextPlatform = detectPlatformFromUrl(nextUrl);
    setUrl(nextUrl);
    if (nextPlatform && nextPlatform !== 'unknown') {
      setDetectedPlatform(nextPlatform);
      setSelectedPlatform(nextPlatform);
    }
    analyzerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };


  const platformPlaceholders: Record<string,string> = {
    youtube: 'Paste YouTube video URL here...',
    article: 'Paste News Article URL here...',
    email: 'Paste Email or Newsletter URL here...',
    linkedin: 'Paste LinkedIn Post URL here...',
    instagram: 'Paste Instagram Reel URL here...',
    marketplace: 'Paste Amazon or Flipkart product URL here...',
    website: 'Paste Blog or Website URL here...',
  };

  const displayPlaceholder = selectedPlatform ? (platformPlaceholders[selectedPlatform] || 'Paste URL here...') : (detectedPlatform ? (platformPlaceholders[detectedPlatform] || 'Paste URL here...') : 'Paste a YouTube video URL to analyze...');

  const hasResult = !!result && !isAnalyzing;

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans">
      <AnalysisProgressModal
        isOpen={isAnalyzing}
        progressPercent={progressPercent}
        steps={analysisSteps}
        completedSteps={completedSteps}
        currentStep={currentStep}
      />

      {/* Navbar */}
      <nav className="w-full bg-white sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-sm">
              <Icons.Eye className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 tracking-tight">TruthLens</span>
            <span className="ml-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 hidden sm:inline-flex">BETA</span>
          </div>

          <div className="flex-1 mx-6 hidden md:flex items-center justify-center">
            <div className="w-full max-w-2xl bg-white border border-gray-200 rounded-full flex items-center px-3 shadow-sm">
              <button
                type="button"
                onClick={handleNavbarAnalyze}
                className="inline-flex items-center justify-center p-1 rounded-full hover:bg-gray-100 text-gray-400 mr-2"
                aria-label="Search and analyze URL"
              >
                <Icons.Search className="w-4 h-4" />
              </button>
              <input
                type="text"
                value={navbarUrl}
                onChange={(e) => setNavbarUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleNavbarAnalyze();
                  }
                }}
                placeholder="Search or paste any URL to analyze..."
                className="w-full py-2 text-sm focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <DevMenu />
            {isAuthLoading ? (
              <div className="w-8 h-8 rounded-full bg-gray-100 animate-pulse" />
            ) : isAuthenticated && user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {user.profileImageUrl ? (
                    <img
                      src={user.profileImageUrl}
                      alt={user.firstName || 'User'}
                      className="w-8 h-8 rounded-full border border-gray-200 object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                      {(user.firstName?.[0] || user.email?.[0] || '?').toUpperCase()}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => logout()}
                  className="text-sm font-semibold text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => login()}
                  className="hidden sm:inline-flex text-sm font-semibold text-gray-700 hover:text-gray-900 transition-colors"
                >
                  Sign in
                </button>
                <button
                  onClick={() => login()}
                  className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm"
                >
                  Get started free
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center pb-24 px-4 sm:px-6 lg:px-8">

        <div className="w-full max-w-4xl mx-auto flex flex-col items-center z-10">

          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center pt-20 mb-10 text-center"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary mb-6">
              🔍 TruthLens now supports 7 platforms
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 mb-4 tracking-tight leading-tight">
              Detect Clickbait Before You Click.
            </h1>
            <p className="text-lg md:text-xl text-gray-500 max-w-2xl mb-6">
              TruthLens uses AI to analyze URLs from YouTube, News, LinkedIn, Instagram, Email, Marketplace & Blogs — and tells you if the content is genuine or misleading.
            </p>

            <div className="flex flex-wrap justify-center gap-4 mt-4">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-200 text-sm font-semibold text-gray-700 shadow-sm">
                <span className="text-xl">🔍</span>
                50,000+ URLs Analyzed
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-200 text-sm font-semibold text-gray-700 shadow-sm">
                <span className="text-xl">🎯</span>
                Confidence-Based Detection
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-200 text-sm font-semibold text-gray-700 shadow-sm">
                <span className="text-xl">⚡</span>
                Results in Under 3 Seconds
              </div>
            </div>
          </motion.div>

          {/* Input Section */}
          <motion.form
            ref={analyzerRef}
            id="analyzer-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            onSubmit={handleAnalyze}
            className="w-full relative mb-6 mt-2"
          >
            <div className="relative flex items-center bg-white border border-gray-200 rounded-2xl p-2 shadow-lg transition-shadow hover:shadow-xl focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/10">
              <div className="pl-4 pr-3 flex-shrink-0">
                <span className="w-6 h-6 inline-flex items-center justify-center text-xl">
                  {inputPlatformMeta.icon}
                </span>
              </div>
              <input
                type="text"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (error) reset();
                }}
                placeholder={displayPlaceholder}
                className="flex-1 bg-transparent border-none text-gray-900 text-lg placeholder:text-gray-400 focus:outline-none focus:ring-0 py-4 font-medium"
                disabled={isAnalyzing}
              />
              <button
                type="submit"
                disabled={!url.trim() || isAnalyzing}
                className="ml-2 bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-xl font-bold tracking-wide transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-sm flex-shrink-0"
              >
                {isAnalyzing ? (
                  <>
                    <Icons.Activity className="w-5 h-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    Analyze
                    <Icons.ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>

            <div className="mt-3 text-center text-sm text-gray-400 font-medium">
              Works with any public link &nbsp;·&nbsp; Detects multilingual input patterns &nbsp;·&nbsp; No account required
            </div>

            {/* Platform tabs */}
            <div className="mt-4 flex items-center justify-center gap-3 flex-wrap">
              {[
                { id: 'youtube', label: '▶ YouTube' },
                { id: 'article', label: '📰 News' },
                { id: 'email', label: '✉ Email' },
                { id: 'linkedin', label: '💼 LinkedIn' },
                { id: 'instagram', label: '📷 Instagram' },
                { id: 'marketplace', label: '🛒 Marketplace' },
                { id: 'website', label: '🌐 Blog' },
              ].map(p => {
                const active = selectedPlatform === p.id || (!selectedPlatform && detectedPlatform === p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPlatform(p.id)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold border transition ${active ? 'bg-primary text-white border-primary shadow' : 'bg-white text-gray-700 border-gray-200 hover:shadow-sm'}`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            {/* Validation / mismatch warning */}
            {selectedPlatform && detectedPlatform && selectedPlatform !== detectedPlatform && url.trim() && (
              <div className="mt-3 text-center text-sm text-yellow-700 font-semibold">
                URL looks like {detectedPlatform === 'youtube' ? 'YouTube' : detectedPlatform === 'article' ? 'News Article' : detectedPlatform === 'linkedin' ? 'LinkedIn' : detectedPlatform === 'instagram' ? 'Instagram' : detectedPlatform === 'marketplace' ? 'Amazon/Flipkart Product' : detectedPlatform === 'email' ? 'Email' : 'Website'}.
                <button
                  onClick={() => setSelectedPlatform(detectedPlatform)}
                  className="ml-2 underline font-bold"
                >Switch to that platform?</button>
              </div>
            )}

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="absolute top-full left-0 right-0 mt-6 flex items-center justify-center gap-2 text-destructive font-semibold bg-destructive/10 py-3 rounded-lg border border-destructive/20"
                >
                  <Icons.AlertCircle className="w-5 h-5" />
                  <span>{error.message || "Failed to analyze URL. Please check the link and try again."}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.form>

          {/* How It Works */}
          <AnimatePresence mode="wait">
            {!hasResult && !isAnalyzing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, height: 0 }}
                className="w-full"
              >
                {/* How It Works */}
                <div id="how-it-works" className="w-full mt-20">
                  <div className="text-center mb-10">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">How TruthLens Works</h2>
                    <p className="text-gray-500 text-base">Three steps from URL to verdict</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-7 rounded-2xl border border-gray-100 shadow-sm flex flex-col space-y-4 relative overflow-hidden">
                      <span className="absolute top-4 right-4 text-5xl font-black text-gray-100 leading-none select-none">1</span>
                      <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                        <Icons.Link className="w-5 h-5" />
                      </div>
                        <div>
                          <h3 className="font-bold text-gray-900 text-base">🔗 Paste Any URL</h3>
                          <p className="text-sm text-gray-500 mt-1 leading-relaxed">Supports YouTube, News, LinkedIn, Instagram, Email, Marketplace, Blogs</p>
                        </div>
                    </div>
                    <div className="bg-white p-7 rounded-2xl border border-gray-100 shadow-sm flex flex-col space-y-4 relative overflow-hidden">
                      <span className="absolute top-4 right-4 text-5xl font-black text-gray-100 leading-none select-none">2</span>
                      <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                        <Icons.Activity className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-base">🧠 AI Analyzes Content</h3>
                        <p className="text-sm text-gray-500 mt-1 leading-relaxed">Detects shock language, misleading visuals, false promises, urgency signals and more</p>
                      </div>
                    </div>
                    <div className="bg-white p-7 rounded-2xl border border-gray-100 shadow-sm flex flex-col space-y-4 relative overflow-hidden">
                      <span className="absolute top-4 right-4 text-5xl font-black text-gray-100 leading-none select-none">3</span>
                      <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                        <Icons.ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-base">✅ Get Your Verdict</h3>
                        <p className="text-sm text-gray-500 mt-1 leading-relaxed">Instant Genuine or Suspicious result with confidence score and detailed report</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* What we detect */}
                <div className="w-full mt-20">
                  <div className="text-center mb-10">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">What TruthLens Detects</h2>
                    <p className="text-gray-500 text-base">We scan for the most common deception patterns used by creators</p>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {[
                      { icon: 'AlertCircle', label: 'Shock & Fear Language', desc: 'Emotive wording designed to provoke panic or curiosity' },
                      { icon: 'Eye', label: 'Misleading Text', desc: 'Vague hooks, sensational phrasing, or deceptive claims' },
                      { icon: 'HelpCircle', label: 'Out-of-Context Images', desc: 'Images that don\'t match the claimed content' },
                      { icon: 'Zap', label: 'Urgency Signals', desc: 'Faux scarcity or time pressure to force clicks' },
                      { icon: 'Search', label: 'False Promises', desc: 'Claims that the content does not deliver' },
                      { icon: 'ShieldCheck', label: 'Authentic vs Fake', desc: 'Distinguish genuine informative content from manipulative posts' },
                    ].map(({ icon, label, desc }) => {
                      const Icon = Icons[icon as keyof typeof Icons] || Icons.HelpCircle;
                      return (
                        <div key={label} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col gap-2 hover:shadow-md transition-shadow">
                          <Icon className="w-5 h-5 text-primary" />
                          <p className="font-semibold text-gray-900 text-sm">{label}</p>
                          <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* FAQ */}
                <div id="faq" className="w-full mt-20">
                  <div className="text-center mb-10">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Frequently Asked Questions</h2>
                  </div>
                  <div className="space-y-4 max-w-2xl mx-auto">
                    {[
                      { q: 'Which platforms does TruthLens support?', a: 'YouTube, News, LinkedIn, Instagram, Email, Marketplace (Amazon/Flipkart), and Blogs.' },
                      { q: 'How accurate is the detection?', a: 'No detector is 100% perfect. TruthLens now auto-flags low-confidence cases as suspicious so uncertain outputs can be reviewed manually.' },
                      { q: 'Can I analyze any URL for free?', a: 'Yes — basic analysis is free for casual use. See our Pro plan for bulk or API access.' },
                      { q: 'Does TruthLens store my analyzed URLs?', a: 'We keep a short session history in your browser for convenience. No persistent user linkage unless you create an account.' },
                    ].map(({ q, a }) => (
                      <details key={q} className="bg-white rounded-xl border border-gray-100 shadow-sm group">
                        <summary className="px-6 py-4 cursor-pointer font-semibold text-gray-900 text-sm flex items-center justify-between select-none list-none">
                          {q}
                          <Icons.ArrowRight className="w-4 h-4 text-gray-400 group-open:rotate-90 transition-transform" />
                        </summary>
                        <p className="px-6 pb-5 text-sm text-gray-500 leading-relaxed">{a}</p>
                      </details>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Loading State */}
          <AnimatePresence mode="wait">
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="w-full mt-10 p-12 bg-white rounded-2xl border border-gray-200 shadow-xl flex flex-col items-center justify-center relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-primary/5"></div>
                <div className="absolute top-0 left-0 w-full h-1 bg-primary/20">
                  <motion.div
                    animate={{ x: ["-100%", "100%"] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    className="h-full w-1/2 bg-primary"
                  />
                </div>
                <div className="z-10 flex flex-col items-center gap-6">
                  <Icons.Search className="w-12 h-12 text-primary animate-pulse" />
                  <div className="text-center space-y-2">
                    <h3 className="text-xl font-bold text-gray-900">
                      {selectedPlatform === 'youtube' || (!selectedPlatform && detectedPlatform === 'youtube') ? 'Analyzing video thumbnail...' :
                       selectedPlatform === 'article' || (!selectedPlatform && detectedPlatform === 'article') ? 'Reading article content...' :
                       selectedPlatform === 'linkedin' || (!selectedPlatform && detectedPlatform === 'linkedin') ? 'Scanning LinkedIn post...' :
                       selectedPlatform === 'instagram' || (!selectedPlatform && detectedPlatform === 'instagram') ? 'Checking reel caption...' :
                       selectedPlatform === 'marketplace' && (detectedPlatform === 'marketplace' || selectedPlatform === 'marketplace') ? (url.includes('flipkart') ? 'Reviewing product listing...' : 'Reviewing product listing...') :
                       selectedPlatform === 'email' || (!selectedPlatform && detectedPlatform === 'email') ? 'Scanning email content...' :
                       'Scanning website content...'
                      }
                    </h3>
                      <p className="text-gray-500 text-sm font-medium">
                        {selectedPlatform === 'youtube' || (!selectedPlatform && detectedPlatform === 'youtube') ? 'Detecting visual signals, text patterns, and emotional cues' :
                         selectedPlatform === 'article' || (!selectedPlatform && detectedPlatform === 'article') ? 'Fetching headline and body, then checking for mismatch and shock words' :
                         selectedPlatform === 'linkedin' || (!selectedPlatform && detectedPlatform === 'linkedin') ? 'Checking for exaggerated stories and engagement bait' :
                         selectedPlatform === 'instagram' || (!selectedPlatform && detectedPlatform === 'instagram') ? 'Extracting caption and checking for baiting phrases' :
                         selectedPlatform === 'marketplace' || (!selectedPlatform && detectedPlatform === 'marketplace') ? 'Reviewing title, specs, and discount language' :
                         selectedPlatform === 'email' || (!selectedPlatform && detectedPlatform === 'email') ? 'Scanning subject and body for spammy or urgent language' :
                         'Scanning page content for title/content mismatch and SEO stuffing'
                        }
                      </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Result Area */}
          <AnimatePresence mode="wait">
            {hasResult && !isAnalyzing && (
              <motion.div
                key={result.id}
                className="w-full mt-12"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <ResultCard
                  result={result}
                  onScanAnother={() => {
                    setUrl('');
                    reset();
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="w-full">
            <ExecutionTimelinePanel
              steps={analysisSteps}
              completedSteps={completedSteps}
              currentStep={currentStep}
            />
          </div>

        </div>

        <div className="w-full max-w-7xl mx-auto z-10 px-4 sm:px-6 lg:px-8">
          <SessionAnalyticsDashboard history={history || []} />
          <HistorySection history={history || []} isLoading={isHistoryLoading} />
        </div>

      </main>

      {/* Footer */}
      <footer className="w-full bg-slate-900 text-slate-300 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-emerald-500 rounded flex items-center justify-center shadow">
                  <Icons.Eye className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="font-bold text-white">TruthLens</div>
                  <div className="text-sm text-slate-400">Know what you're clicking before you click.</div>
                </div>
              </div>
              <p className="text-sm text-slate-400 max-w-sm">Know what you're clicking before you click — verify content across platforms for misleading claims.</p>
            </div>

            <div className="md:col-span-2">
              <h5 className="text-sm text-white font-semibold mb-3">Product</h5>
              <ul className="space-y-2 text-sm">
                  <li><a href="#how-it-works" className="hover:text-white">How it Works</a></li>
                  <li><a href="#" className="hover:text-white">Pricing</a></li>
                  <li><a href="#" className="hover:text-white">API Access</a></li>
                  <li><a href="#" className="hover:text-white">Chrome Extension</a></li>
                </ul>
            </div>

            <div className="md:col-span-2">
              <h5 className="text-sm text-white font-semibold mb-3">Free Tools</h5>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">YouTube Analyzer</a></li>
                <li><a href="#" className="hover:text-white">Title Generator</a></li>
                <li><a href="#" className="hover:text-white">URL Checker</a></li>
                <li><a href="#" className="hover:text-white">Platform Detector</a></li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h5 className="text-sm text-white font-semibold mb-3">Subscribe</h5>
              <p className="text-sm text-slate-400 mb-3">Get updates and research notes on thumbnail trends.</p>
              <div className="flex gap-2">
                <input placeholder="Enter your email" className="w-full px-3 py-2 rounded bg-slate-800 text-sm text-slate-200 border border-slate-700 focus:outline-none" />
                <button className="px-4 py-2 rounded bg-emerald-500 text-white font-semibold">Subscribe</button>
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-slate-800 pt-6 flex flex-col md:flex-row items-center justify-between text-sm text-slate-400">
            <div>© {new Date().getFullYear()} TruthLens. All rights reserved.</div>
            <div className="mt-3 md:mt-0">Made to help you browse smarter.</div>
          </div>
        </div>
      </footer>

    </div>
  );
}
