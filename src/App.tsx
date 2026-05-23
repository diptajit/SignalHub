import React, { useState, useEffect } from 'react';
import { 
  Compass, 
  Bookmark, 
  Highlighter, 
  Sliders, 
  RefreshCw, 
  AlertTriangle, 
  ChevronRight, 
  Layers, 
  ExternalLink,
  Search,
  CheckCircle2,
  Trash2,
  BookOpen,
  Calendar,
  Sparkles,
  Info
} from 'lucide-react';
import Sidebar from './components/Sidebar.tsx';
import ArticleModal from './components/ArticleModal.tsx';
import PersonalizationPanel from './components/PersonalizationPanel.tsx';
import { Article, Highlight, UserPreferences } from './types';

// Curated loading pipeline messages representing deep data processing
const LOADING_MESSAGES = [
  "Coordinating Google Search grounding matrices...",
  "Querying Reuters & Indian Express index nodes...",
  "Scraping Quanta and Aeon philosophical essay archives...",
  "Deduplicating low-signal clickbait vectors...",
  "Running entity extraction & importance scoring via Gemini...",
  "Compiling morning briefs into 3-5 high-density facts...",
  "Formulating 'Why this Matters' systemic backgrounds..."
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'morning-feed' | 'bookmarks' | 'highlights' | 'personalize'>('morning-feed');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [articles, setArticles] = useState<Article[]>([]);
  const [bookmarks, setBookmarks] = useState<allBookmarks[]>([]);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>({ readingMode: 'standard', interests: [] });
  
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);

  type allBookmarks = { articleId: string; savedAt: string };

  // Fetch initial profile indices
  useEffect(() => {
    const bootstrapData = async () => {
      setIsLoading(true);
      try {
        const [prefRes, bkmRes, hlgRes, feedRes] = await Promise.all([
          fetch("/api/preferences"),
          fetch("/api/bookmarks"),
          fetch("/api/highlights"),
          fetch("/api/feed")
        ]);

        if (prefRes.ok) setPreferences(await prefRes.json());
        if (bkmRes.ok) setBookmarks(await bkmRes.json());
        if (hlgRes.ok) setHighlights(await hlgRes.json());
        
        if (feedRes.ok) {
          const feedData = await feedRes.json();
          setArticles(feedData.feed);
        }
      } catch (err) {
        console.error("SignalFeed indices bootstrap failed", err);
        setErrorStatus("Network bottleneck detected forcing system stagnation.");
      } finally {
        setIsLoading(false);
      }
    };
    bootstrapData();
  }, []);

  // Loading screen text cycle animation
  useEffect(() => {
    if (!isRegenerating && !isLoading) return;
    const interval = setInterval(() => {
      setLoadingMsgIdx((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [isRegenerating, isLoading]);

  const handleToggleBookmark = async (articleId: string) => {
    try {
      const response = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId })
      });
      if (response.ok) {
        const data = await response.json();
        setBookmarks(data);
      }
    } catch (err) {
      console.error("Bookmark toggle failed", err);
    }
  };

  const handleAddHighlight = async (articleId: string, articleTitle: string, text: string, note?: string) => {
    try {
      const response = await fetch("/api/highlights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId, articleTitle, text, note })
      });
      if (response.ok) {
        const newHl = await response.json();
        setHighlights(prev => [...prev, newHl]);
      }
    } catch (err) {
      console.error("Highlight creation failed", err);
    }
  };

  const handleDeleteHighlight = async (id: string) => {
    try {
      const response = await fetch(`/api/highlights/${id}`, {
        method: "DELETE"
      });
      if (response.ok) {
        setHighlights(prev => prev.filter(h => h.id !== id));
      }
    } catch (err) {
      console.error("Highlight deletion failed", err);
    }
  };

  const handleUpdateInterests = async (newInterests: string[]) => {
    const updated = { ...preferences, interests: newInterests };
    setPreferences(updated);
    try {
      await fetch("/api/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated)
      });
    } catch (err) {
      console.error("Preferences update failed", err);
    }
  };

  const handleUpdateReadingMode = async (mode: 'quick' | 'standard' | 'deep') => {
    const updated = { ...preferences, readingMode: mode };
    setPreferences(updated);
    try {
      await fetch("/api/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated)
      });
    } catch (err) {
      console.error("Reading mode update failed", err);
    }
  };

  const handleRegenerateFeed = async () => {
    setIsRegenerating(true);
    setLoadingMsgIdx(0);
    setWarningMessage(null);
    try {
      const response = await fetch("/api/feed/regenerate", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      const data = await response.json();
      if (data.warning) {
        setWarningMessage(data.warning);
      }
      setArticles(data.feed);
      setActiveTab('morning-feed');
    } catch (err) {
      console.error("Compilation synthesis failed", err);
      setWarningMessage("Network limits. Loaded highly structured fallback feed.");
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleResetFeed = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/feed/reset", { method: "POST" });
      if (response.ok) {
        const data = await response.json();
        setArticles(data.feed);
        setPreferences(prev => ({ ...prev, interests: [] }));
        setWarningMessage(null);
      }
    } catch (err) {
      console.error("Reset compilation failed", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Filters articles by active category tab (for general feed tab)
  const isBookmarked = (id: string) => bookmarks.some((b) => b.articleId === id);
  
  const getFilteredArticles = () => {
    if (activeTab === 'bookmarks') {
      return articles.filter(a => isBookmarked(a.id));
    }
    
    if (selectedCategory === 'all') return articles;
    return articles.filter(a => a.category === selectedCategory);
  };

  const CATEGORIES = [
    { value: 'all', label: 'All Clusters' },
    { value: 'top', label: 'Top Geopolitics' },
    { value: 'india', label: 'India Explained' },
    { value: 'world', label: 'World Affairs' },
    { value: 'business', label: 'Economics & Biz' },
    { value: 'science', label: 'Advanced Science' },
    { value: 'longform', label: 'Ideas & Essays' },
    { value: 'wisdom', label: 'Timeless Wisdom' },
    { value: 'wildcard', label: 'Wildcard anomalies' }
  ];

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#3C3836] flex flex-col lg:flex-row font-sans" id="apps-container">
      
      {/* SIDEBAR NAVIGATION UNIT */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setSelectedCategory('all');
        }}
        bookmarksCount={bookmarks.length}
        highlightsCount={highlights.length}
        interestsCount={preferences.interests.length}
      />

      {/* CORE WORKSPACE PANEL */}
      <main className="flex-1 overflow-y-auto px-4 py-6 md:p-10 flex flex-col justify-between max-w-7xl mx-auto w-full">
        <div>
          
          {/* STAGE 1: GLOBAL LOADING STATE */}
          {isLoading ? (
            <div className="flex-1 py-32 flex flex-col items-center justify-center space-y-6" id="global-loading">
              <div className="h-10 w-10 border-2 border-[#5A5A40] border-t-transparent rounded-full animate-spin mx-auto" />
              <div className="text-center">
                <span className="font-mono text-xs uppercase tracking-wider text-[#5A5A40] font-semibold">Loading Intelligence Ledger</span>
                <p className="text-[#8C867C] text-xs mt-1.5 font-sans italic">{LOADING_MESSAGES[loadingMsgIdx]}</p>
              </div>
            </div>
          ) : errorStatus ? (
            <div className="flex flex-col items-center justify-center p-12 text-center border border-[#E8E4DF] bg-red-50/50 rounded-2xl max-w-md mx-auto my-12" id="global-error">
              <AlertTriangle className="w-10 h-10 text-red-700 mb-4" />
              <h2 className="font-serif font-bold text-lg text-red-800 mb-2">{errorStatus}</h2>
              <p className="text-[#8C867C] text-xs mb-6">Unable to bind network nodes. Verify setup parameters and credentials.</p>
              <button
                type="button"
                onClick={() => location.reload()}
                className="bg-[#5A5A40] text-white px-4 py-2 font-mono text-xs rounded hover:bg-[#4C4C36] cursor-pointer"
              >
                Retry Node Connection
              </button>
            </div>
          ) : isRegenerating ? (
            
            /* DEEP SEARCH COMPILING GRAPHICS */
            <div className="py-24 flex flex-col items-center justify-center space-y-8" id="regenerating-loader">
              <div className="relative h-16 w-16">
                <div className="absolute inset-0 border-2 border-[#E8E4DF] rounded-full" />
                <div className="absolute inset-0 border-2 border-[#5A5A40] border-t-transparent border-b-transparent rounded-full animate-spin" />
                <div className="absolute inset-2 border border-[#E8E4DF] rounded-full" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-[#5A5A40] animate-pulse" />
                </div>
              </div>
              
              <div className="text-center max-w-sm">
                <h3 className="font-serif font-bold text-base text-[#2D2A26]">Compiling Morning Ledger</h3>
                <p className="text-[#5A5A40] font-mono text-[10px] uppercase tracking-wider mt-1">{LOADING_MESSAGES[loadingMsgIdx]}</p>
                <div className="mt-6 h-1 w-48 bg-[#E8E4DF] rounded-full mx-auto overflow-hidden">
                  <div className="h-full bg-[#5A5A40] rounded-full animate-[loading_10s_ease-out_infinite]" />
                </div>
              </div>
            </div>

          ) : (
            
            /* MAIN TABS RENDERING */
            <div className="space-y-6">
              
              {/* Warnings & dynamic notifications */}
              {warningMessage && (
                <div className="bg-[#FAF8F5] border border-[#E8E4DF] rounded-xl px-4 py-3 flex gap-3 items-center text-xs text-[#3C3836] font-mono relative">
                  <Info className="w-4 h-4 text-[#5A5A40] shrink-0" />
                  <span className="flex-1">{warningMessage}</span>
                  <button 
                    type="button" 
                    onClick={() => setWarningMessage(null)}
                    className="text-[#8C867C] hover:text-[#2D2A26] font-sans text-sm font-semibold p-1 cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              )}

              {/* TAB 1: CURATED MORNING BRIEF FEED */}
              {activeTab === 'morning-feed' && (
                <div id="tab-morning-feed" className="space-y-6">
                  
                  {/* Greeting header & search grounding status */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-[#E8E4DF] pb-5">
                    <div>
                      <div className="text-[#5A5A40] font-mono text-[10px] uppercase tracking-widest font-bold">SignalFeed Dashboard</div>
                      <h2 className="font-serif font-bold text-2xl text-[#2D2A26] tracking-tight mt-1">Today's Curations</h2>
                      <p className="text-[#3C3836] text-xs mt-1.5">A finite intelligence briefing curated for comprehensive morning ingestion.</p>
                    </div>

                    {/* Mode stats bar */}
                    <div className="flex items-center gap-3 shrink-0 bg-[#FAF8F5] p-1.5 rounded-xl border border-[#E8E4DF] shadow-2xs">
                      <div className="text-[9px] font-mono text-[#8C867C] uppercase px-1 hidden sm:block">DENSITIES</div>
                      <div className="flex bg-[#F0EEEB] p-0.5 rounded-lg border border-[#E8E4DF]/65">
                        {(['quick', 'standard', 'deep'] as const).map(mode => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => handleUpdateReadingMode(mode)}
                            className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider rounded-md font-bold transition-all cursor-pointer ${
                              preferences.readingMode === mode
                                ? 'bg-[#5A5A40] text-white shadow-xs'
                                : 'text-[#8C867C] hover:text-[#2D2A26] hover:bg-[#FAF8F5]/50'
                            }`}
                          >
                            {mode}
                          </button>
                        ))}
                      </div>
                      <span className="text-[#D9D4CD] hidden sm:inline">|</span>
                      <button
                        type="button"
                        onClick={handleRegenerateFeed}
                        className="p-1.5 border border-[#E8E4DF] rounded-lg bg-white hover:bg-[#F0EEEB] text-[#3C3836] hover:text-[#5A5A40] cursor-pointer transition-all flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider font-semibold shadow-2xs"
                        title="Recompile customized feed elements"
                      >
                        <RefreshCw className="w-3 h-3" /> Recompile
                      </button>
                    </div>
                  </div>

                  {/* Filter category tabs */}
                  <div className="overflow-x-auto flex pb-1.5 scrollbar-thin">
                    <div className="flex space-x-1.5 uppercase font-mono text-[10px]">
                      {CATEGORIES.map(cat => (
                        <button
                          key={cat.value}
                          type="button"
                          onClick={() => setSelectedCategory(cat.value)}
                          className={`px-3 py-1.5 border rounded transition-all whitespace-nowrap cursor-pointer ${
                            selectedCategory === cat.value
                              ? 'bg-[#5A5A40] border-[#5A5A40] text-white font-semibold shadow-sm'
                              : 'bg-[#F0EEEB]/55 border-[#E8E4DF] text-[#8C867C] hover:text-[#2D2A26] hover:border-[#8C867C]'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Infinite feed warning / finite feed encouragement */}
                  <div className="flex items-center gap-3 bg-[#FAF8F5] border border-[#E8E4DF] p-4 rounded-xl text-[#3C3836] text-xs">
                    <div className="h-6.5 w-6.5 rounded-full bg-[#F0EEEB] flex items-center justify-center shrink-0 border border-[#E8E4DF] text-[#5A5A40]">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <p className="font-sans">
                      <strong>Your finite brief has compiled.</strong> There are exactly {getFilteredArticles().length === 0 ? '0' : getFilteredArticles().length} items today. There is no infinite scroll and no clickbait algorithm. Dedicate 20 minutes to read, understand, and retain.
                    </p>
                  </div>

                  {/* Articles catalog list */}
                  {getFilteredArticles().length === 0 ? (
                    <div className="py-20 text-center border border-dashed border-[#E8E4DF] rounded-2xl">
                      <Layers className="w-8 h-8 text-[#8C867C] mx-auto mb-3" />
                      <h4 className="font-serif text-[#2D2A26] font-bold text-sm">No Active Nodes</h4>
                      <p className="text-[#8C867C] text-xs mt-1.5 max-w-xs mx-auto font-sans leading-relaxed">
                        No articles compiled in this category for today. Click *Recompile* or expand active personal interest matrices to load live grounded data points.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5" id="articles-catalog-grid">
                      {getFilteredArticles().map(art => {
                        const saved = isBookmarked(art.id);
                        return (
                          <div
                            key={art.id}
                            className="bg-white border border-[#E8E4DF] hover:border-[#8C867C] rounded-2xl p-5 flex flex-col justify-between transition-all hover:bg-[#FAF8F5] hover:shadow-xs cursor-pointer relative group shadow-sm"
                            onClick={() => setSelectedArticle(art)}
                          >
                            <div>
                              {/* Card Header information */}
                              <div className="flex items-center justify-between font-mono text-[9px] text-[#8C867C] uppercase tracking-wider mb-2.5 font-semibold">
                                <span className="bg-[#FAF8F5] border border-[#E8E4DF] text-[#5A5A40] font-bold px-1.5 py-0.5 rounded">
                                  {art.source}
                                </span>
                                <div className="flex items-center space-x-2">
                                  <span>{art.readTime}</span>
                                  <span>•</span>
                                  <span className="text-[#2D2A26] font-bold font-mono">W: {art.importanceScore}%</span>
                                </div>
                              </div>

                              {/* Title */}
                              <h3 className="font-serif font-bold text-[#2D2A26] text-base leading-snug group-hover:text-[#5A5A40] transition-colors mb-3">
                                {art.title}
                              </h3>

                              {/* Preview bullets */}
                              <ul className="space-y-1.5 mb-5 shrink-0 pl-3">
                                {art.summaryPoints.slice(0, preferences.readingMode === 'quick' ? 1 : preferences.readingMode === 'standard' ? 2 : 3).map((pt, i) => (
                                  <li key={i} className="text-[11px] list-disc marker:text-[#5A5A40] text-[#3C3836] leading-relaxed font-sans line-clamp-2">
                                    {pt}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Card Footer controls */}
                            <div className="flex items-center justify-between pt-3.5 border-t border-[#F0EEEB] mt-auto">
                              <span className="text-[10px] font-mono font-medium text-[#8C867C]">
                                Click to analyze / chat
                              </span>
                              
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleBookmark(art.id);
                                }}
                                className={`p-1.5 rounded transition-all cursor-pointer ${
                                  saved ? 'text-[#5A5A40] bg-[#F0EEEB]' : 'text-[#8C867C] hover:text-[#5A5A40] hover:bg-[#FAF8F5]'
                                }`}
                                title="Add to Weekend Reading Library"
                              >
                                <Bookmark className="w-3.5 h-3.5 fill-current" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                </div>
              )}

              {/* TAB 2: WEEKEND READING BOOKSHELF */}
              {activeTab === 'bookmarks' && (
                <div id="tab-bookmarks" className="space-y-6">
                  
                  <div className="border-b border-[#E8E4DF] pb-5">
                    <div className="text-[#5A5A40] font-mono text-[10px] uppercase tracking-widest font-bold">Muted Saturation</div>
                    <h2 className="font-serif font-bold text-2xl text-[#2D2A26] tracking-tight mt-1">Weekend Reading bookshelf</h2>
                    <p className="text-[#3C3836] text-xs mt-1.5">Your slower index of curated files accumulated during deep weekday analysis.</p>
                  </div>

                  {getFilteredArticles().length === 0 ? (
                    <div className="py-24 text-center border border-dashed border-[#E8E4DF] rounded-2xl">
                      <Bookmark className="w-8 h-8 text-[#8C867C] mx-auto mb-3" />
                      <h4 className="font-serif text-[#2D2A26] font-bold text-sm">Bookshelf Empty</h4>
                      <p className="text-[#8C867C] text-xs mt-1.5 max-w-xs mx-auto font-sans leading-relaxed">
                        You have not saved any files for further compilation. Bookmark critical feeds on-the-go to organize weekend study schedules.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4" id="bookmarks-bookshelf-grid">
                      {getFilteredArticles().map(art => (
                        <div
                          key={art.id}
                          onClick={() => setSelectedArticle(art)}
                          className="bg-[#FAF8F5] border border-[#E8E4DF] hover:border-[#8C867C] p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 cursor-pointer group transition-all shadow-sm hover:bg-white"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 text-[9px] font-mono text-[#8C867C] uppercase mb-1.5 font-bold">
                              <span className="text-[#5A5A40]">{art.source}</span>
                              <span>•</span>
                              <span>{art.readTime}</span>
                              <span>•</span>
                              <span className="capitalize">{art.category}</span>
                            </div>
                            <h3 className="font-serif font-bold text-base text-[#2D2A26] group-hover:text-[#5A5A40] transition-colors truncate">
                              {art.title}
                            </h3>
                            <p className="text-xs text-[#3C3836] line-clamp-1 mt-1 font-sans">{art.whyItMatters}</p>
                          </div>

                          <div className="flex items-center space-x-3 shrink-0 self-end md:self-auto">
                            <span className="hidden sm:inline font-mono text-[10px] text-[#8C867C]">Saved to shelf</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleBookmark(art.id);
                              }}
                              className="p-1.5 px-3 border border-[#E8E4DF] hover:border-[#8C867C] bg-white text-[#8C867C] hover:text-red-650 rounded-xl cursor-pointer text-xs flex items-center gap-1.5 transition-colors font-mono font-medium"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-[#8C867C]" /> Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                </div>
              )}

              {/* TAB 3: HIGHLIGHT CLIPPINGS BANK */}
              {activeTab === 'highlights' && (
                <div id="tab-highlights" className="space-y-6">
                  
                  <div className="border-b border-[#E8E4DF] pb-5">
                    <div className="text-[#5A5A40] font-mono text-[10px] uppercase tracking-widest font-bold">Semantic Ledger</div>
                    <h2 className="font-serif font-bold text-2xl text-[#2D2A26] tracking-tight mt-1">Clipped Highlights Bank</h2>
                    <p className="text-[#3C3836] text-xs mt-1.5">Review, export, or revisit micro-quotes highlighted from your briefings.</p>
                  </div>

                  {highlights.length === 0 ? (
                    <div className="py-24 text-center border border-dashed border-[#E8E4DF] rounded-2xl">
                      <Highlighter className="w-8 h-8 text-[#8C867C] mx-auto mb-3" />
                      <h4 className="font-serif text-[#2D2A26] font-bold text-sm">Highlights Board Empty</h4>
                      <p className="text-[#8C867C] text-xs mt-1.5 max-w-xs mx-auto font-sans leading-relaxed">
                        To save highlights, click the "Highlight" badge next to any fact or analytical statement inside an active briefing page.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-5" id="highlights-clippings-ledger">
                      {highlights.map(hl => (
                        <div
                          key={hl.id}
                          className="bg-white border border-[#E8E4DF] rounded-2xl p-5 flex flex-col justify-between relative group/hl shadow-sm"
                        >
                          <div>
                            {/* Clipped Metadata */}
                            <div className="flex items-center justify-between text-[9px] font-mono text-[#8C867C] uppercase tracking-wider mb-3 font-semibold">
                              <span>Source node: <span className="text-[#5A5A40] font-bold">{hl.articleTitle || "SignalFeed Reference"}</span></span>
                              <span>{hl.createdAt.split('T')[0]}</span>
                            </div>

                            {/* Quote snippet text */}
                            <blockquote className="text-[#3C3836] text-xs font-sans pl-4 border-l-2 border-[#5A5A40] leading-relaxed italic pr-4 mb-4">
                              "{hl.text}"
                            </blockquote>

                            {/* User local Note annotations */}
                            {hl.note && (
                              <div className="bg-[#FAF8F5] border border-[#E8E4DF] rounded-lg px-3 py-2 text-[11px] text-[#3C3836] font-mono flex gap-2 items-start">
                                <span className="text-[#5A5A40] uppercase tracking-widest text-[8px] font-bold mt-0.5">NOTE:</span>
                                <span>{hl.note}</span>
                              </div>
                            )}
                          </div>

                          {/* Delete highlight control */}
                          <button
                            type="button"
                            onClick={() => handleDeleteHighlight(hl.id)}
                            className="absolute bottom-3 right-3 opacity-0 group-hover/hl:opacity-100 p-1.5 border border-[#E8E4DF] hover:border-red-300 bg-white text-[#8C867C] hover:text-red-650 rounded-xl cursor-pointer transition-all shadow-3xs"
                            title="Delete snippet"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                </div>
              )}

              {/* TAB 4: PERSONALIZE INTERESTS matrix */}
              {activeTab === 'personalize' && (
                <div id="tab-personalize" className="space-y-6 max-w-xl mx-auto">
                  <div className="border-b border-[#E8E4DF] pb-5">
                    <div className="text-[#5A5A40] font-mono text-[10px] uppercase tracking-widest font-bold font-semibold">Semantic Configuration</div>
                    <h2 className="font-serif font-bold text-2xl text-[#2D2A26] tracking-tight mt-1">Interests Vectors Management</h2>
                    <p className="text-[#3C3836] text-xs mt-1.5">Calibrate the intelligence feed focus. Adding or removing topics dynamically restructures your curated morning briefings.</p>
                  </div>

                  <PersonalizationPanel
                    interests={preferences.interests}
                    onSaveInterests={handleUpdateInterests}
                    onRegenerateFeed={handleRegenerateFeed}
                    isRegenerating={isRegenerating}
                    onResetFeed={handleResetFeed}
                  />
                </div>
              )}

            </div>
          )}

        </div>

        {/* ELEGANT MINIMAL FOOTER CREDIT RAIL */}
        <footer className="mt-16 pt-6 border-t border-[#E8E4DF] text-center text-[10px] font-mono text-[#8C867C] flex flex-col sm:flex-row justify-between items-center gap-3 w-full">
          <span>SignalFeed v1.0.5 • Standard Encryption Secure</span>
          <span>Crafted for high-signal morning intelligence</span>
        </footer>
      </main>

      {/* CORE MODAL TARGET DETAIL VIEW */}
      {selectedArticle && (
        <ArticleModal
          article={selectedArticle}
          onClose={() => setSelectedArticle(null)}
          readingMode={preferences.readingMode}
          onChangeReadingMode={handleUpdateReadingMode}
          isBookmarked={isBookmarked(selectedArticle.id)}
          onToggleBookmark={handleToggleBookmark}
          onAddHighlight={handleAddHighlight}
          highlights={highlights}
        />
      )}

    </div>
  );
}
