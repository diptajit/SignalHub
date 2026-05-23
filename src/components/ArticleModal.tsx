import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  ExternalLink, 
  Bookmark, 
  Highlighter, 
  Send, 
  Bot, 
  User, 
  HelpCircle, 
  ChevronRight, 
  BookOpen, 
  Sparkles,
  ArrowRight,
  Info 
} from 'lucide-react';
import { Article, Highlight, Message } from '../types';

interface ArticleModalProps {
  article: Article;
  onClose: () => void;
  readingMode: 'quick' | 'standard' | 'deep';
  onChangeReadingMode: (mode: 'quick' | 'standard' | 'deep') => void;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onAddHighlight: (articleId: string, articleTitle: string, text: string, note?: string) => void;
  highlights: Highlight[];
}

const CONVERSATION_SUGGESTIONS = [
  "Explain the underlying forces deeper",
  "How does this development affect India?",
  "What are the opposing views or criticisms?",
  "Summarize the technical background in simple language"
];

export default function ArticleModal({
  article,
  onClose,
  readingMode,
  onChangeReadingMode,
  isBookmarked,
  onToggleBookmark,
  onAddHighlight,
  highlights
}: ArticleModalProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState("");
  const [isAsking, setIsAsking] = useState(false);
  const [localNote, setLocalNote] = useState("");
  const [showNoteForm, setShowNoteForm] = useState<string | null>(null); // holds text to be highlighted
  const [highlightToast, setHighlightToast] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState<'article' | 'chat'>('article');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to bottom of chat
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAsking]);

  // Reset chat when switching articles
  useEffect(() => {
    setMessages([]);
    setUserInput("");
    setIsAsking(false);
    setShowNoteForm(null);
    setActiveMobileTab('article');
  }, [article.id]);

  useEffect(() => {
    // Lock body scroll when modal mounts, unlock when it unmounts
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalStyle;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleAskQuestion = async (question: string) => {
    if (!question.trim() || isAsking) return;

    const userMsg: Message = {
      id: "us-" + Date.now(),
      role: 'user',
      content: question,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setUserInput("");
    setIsAsking(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleId: article.id,
          messages: [...messages, userMsg],
          prompt: question
        })
      });

      if (!response.ok) {
        throw new Error("Intelligence network timed out");
      }

      const reply = await response.json();
      const modelMsg: Message = {
        id: "ai-" + Date.now(),
        role: 'model',
        content: reply.content,
        timestamp: reply.timestamp || new Date().toISOString()
      };
      setMessages(prev => [...prev, modelMsg]);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          id: "err-" + Date.now(),
          role: 'model',
          content: `⚠️ Failed to coordinate context. Details: ${err.message || 'Check your Gemini configurations.'}`,
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setIsAsking(false);
    }
  };

  const handleCreateHighlight = (textToHighlight: string) => {
    setShowNoteForm(textToHighlight);
    setLocalNote("");
  };

  const handleConfirmHighlight = () => {
    if (!showNoteForm) return;
    onAddHighlight(article.id, article.title, showNoteForm, localNote || undefined);
    setShowNoteForm(null);
    setLocalNote("");
    setHighlightToast(true);
    setTimeout(() => setHighlightToast(false), 2400);
  };

  const articleHighlights = highlights.filter(hl => hl.articleId === article.id);

  return (
    <div 
      className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4 bg-[#2D2A26]/50 backdrop-blur-sm cursor-pointer" 
      id="article-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div 
        className="bg-[#FDFCFB] border border-[#E8E4DF] w-full max-w-6xl h-[90vh] rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl relative cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Toast confirmation for saved highlight */}
        {highlightToast && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[60] bg-[#5A5A40] text-white font-mono text-[11px] px-4 py-2.5 rounded shadow-lg flex items-center gap-2">
            <Highlighter className="w-3.5 h-3.5 text-white" />
            Snippet compiled & added to highlight matrix.
          </div>
        )}

        {/* TOP HEADER / LOGO BAR ON MOBILE */}
        <div className="md:hidden flex flex-col bg-[#FAF8F5] border-b border-[#E8E4DF]">
          <div className="flex items-center justify-between p-4 bg-[#FAF8F5]">
            <span className="font-mono text-xs text-[#5A5A40] tracking-wider font-bold">BRIEFING CONTEXT</span>
            <button 
              type="button" 
              onClick={onClose} 
              className="text-[#3C3836] hover:text-red-700 cursor-pointer p-1 flex items-center gap-1 font-mono text-xs font-semibold"
            >
              <X className="w-4 h-4" />
              <span>Back</span>
            </button>
          </div>
          
          {/* Mobile Tab Switcher */}
          <div className="grid grid-cols-2 border-t border-[#E8E4DF] bg-white">
            <button
              type="button"
              onClick={() => setActiveMobileTab('article')}
              className={`py-3 text-xs font-mono uppercase tracking-wider font-bold text-center transition-all cursor-pointer ${
                activeMobileTab === 'article'
                  ? 'bg-white text-[#5A5A40] border-b-2 border-b-[#5A5A40]'
                  : 'text-[#8C867C] bg-[#FAF8F5] hover:text-[#5A5A40]'
              }`}
            >
              Briefing Synthesis
            </button>
            <button
              type="button"
              onClick={() => setActiveMobileTab('chat')}
              className={`py-3 text-xs font-mono uppercase tracking-wider font-bold text-center transition-all cursor-pointer ${
                activeMobileTab === 'chat'
                  ? 'bg-white text-[#5A5A40] border-b-2 border-b-[#5A5A40]'
                  : 'text-[#8C867C] bg-[#FAF8F5] hover:text-[#5A5A40]'
              }`}
            >
              AI Expert Chat
            </button>
          </div>
        </div>

        {/* LEFT COLUMN: Original Text Synthesis & Highlight Panel */}
        <div className={`flex-1 overflow-y-auto p-5 md:p-8 border-b md:border-b-0 md:border-r border-[#E8E4DF] flex flex-col justify-between ${
          activeMobileTab === 'article' ? 'flex' : 'hidden md:flex'
        }`}>
          <div>
            {/* Source publication and actions */}
            <div className="flex items-center justify-between mb-4">
              <span className="px-2.5 py-1 text-[10px] font-mono font-bold tracking-wider uppercase bg-[#FAF8F5] text-[#5A5A40] rounded border border-[#E8E4DF]">
                {article.source} • {article.publishedAt.split('T')[0]}
              </span>
              
              <div className="flex items-center space-x-3 font-semibold">
                <button
                  type="button"
                  onClick={() => onToggleBookmark(article.id)}
                  className={`flex items-center gap-1.5 font-mono text-xs cursor-pointer ${
                    isBookmarked ? 'text-[#5A5A40]' : 'text-[#8C867C] hover:text-[#5A5A40]'
                  }`}
                  title="Bookmark for Weekend Reading"
                >
                  <Bookmark className="w-4 h-4 fill-current" />
                  <span className="hidden sm:inline">{isBookmarked ? 'Saved' : 'Save'}</span>
                </button>
                <a
                  href={article.url}
                  target="_blank"
                  referrerPolicy="no-referrer"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[#8C867C] hover:text-[#5A5A40] font-mono text-xs cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Source</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="hidden md:block text-[#8C867C] hover:text-[#5A5A40] p-1 cursor-pointer"
                  title="Close panel"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Typography pair headline */}
            <h1 className="font-serif font-bold text-xl md:text-2xl text-[#2D2A26] tracking-tight leading-snug mb-5">
              {article.title}
            </h1>

            {/* Reading complexity factors / Reading Time */}
            <div className="flex items-center gap-4 py-2 px-3 bg-[#FAF8F5] rounded border border-[#E8E4DF] mb-6 text-[#3C3836] text-xs">
              <span className="flex items-center gap-1 font-mono text-[#5A5A40] font-semibold">
                <BookOpen className="w-3.5 h-3.5" />
                {article.readTime} reading time
              </span>
              <span className="text-[#D9D4CD] font-sans">•</span>
              <span className="font-mono text-[#5C5751]">
                Signal weight: <span className="font-bold text-[#2D2A26]">{article.importanceScore}%</span>
              </span>
              <span className="text-[#D9D4CD] font-sans">•</span>
              <span className="text-[#5C5751]">
                Category: <span className="capitalize text-[#2D2A26] font-mono font-semibold">{article.category}</span>
              </span>
            </div>

            {/* Reading Modes Panel */}
            <div className="mb-6">
              <div className="text-[#8C867C] font-mono text-[10px] uppercase tracking-wider mb-2 font-semibold">Adjust Narrative Density</div>
              <div className="grid grid-cols-3 gap-1 bg-[#FAF8F5] p-1 rounded border border-[#E8E4DF]">
                {(['quick', 'standard', 'deep'] as const).map(mode => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onChangeReadingMode(mode)}
                    className={`py-1.5 px-2 text-[10px] font-mono uppercase tracking-wider rounded cursor-pointer transition-all ${
                      readingMode === mode
                        ? 'bg-[#5A5A40] text-white font-medium shadow-sm'
                        : 'text-[#5C5751] hover:text-[#2D2A26] hover:bg-[#F0EEEB]'
                    }`}
                  >
                    {mode === 'quick' ? 'Quick (10m)' : mode === 'standard' ? 'Standard (20m)' : 'Deep (45m)'}
                  </button>
                ))}
              </div>
            </div>

            {/* Synthesis content */}
            <div className="space-y-6">
              
              {/* Key summary bullets (All Modes) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-[#2D2A26] font-serif font-bold text-sm flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#5A5A40]" />
                    Key Synthesis Facts
                  </h4>
                  <span className="text-[9px] font-mono text-[#8C867C] uppercase font-semibold">Interactive Highlight Mode Enabled</span>
                </div>
                        <ul className="space-y-3 pl-0">
                  {article.summaryPoints.slice(0, readingMode === 'quick' ? 1 : readingMode === 'standard' ? 2 : 3).map((point, idx) => (
                    <li key={idx} className="relative group/hl pl-5 text-[#3C3836] text-xs leading-relaxed font-sans list-none">
                      <ChevronRight className="w-4 h-4 text-[#5A5A40] absolute left-0 top-[2px] opacity-70" />
                      {point}
                      <button
                        type="button"
                        onClick={() => handleCreateHighlight(point)}
                        className="ml-2 inline-flex items-center gap-0.5 opacity-0 group-hover/hl:opacity-100 hover:text-[#5A5A40] text-[10px] font-mono text-[#8C867C] bg-[#FAF8F5] px-1.5 py-0.5 rounded border border-[#E8E4DF] cursor-pointer transition-all"
                        title="Highlight fact"
                      >
                        <Highlighter className="w-2.5 h-2.5" /> Highlight
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Why it Matters (Standard & Deep) */}
              {readingMode !== 'quick' && (
                <div className="border border-[#E8E4DF] bg-[#FAF8F5] rounded-xl p-4 relative group/hl">
                  <div className="flex items-center gap-2 mb-2">
                    <Info className="w-4 h-4 text-[#5A5A40]" />
                    <h4 className="text-[#5A5A40] font-sans font-bold text-xs uppercase tracking-wider">
                      Why it Matters
                    </h4>
                  </div>
                  <p className="text-[#3C3836] text-xs leading-relaxed font-serif italic text-pretty">
                    {article.whyItMatters}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCreateHighlight(article.whyItMatters)}
                    className="absolute bottom-2 right-2 flex items-center gap-1 opacity-0 group-hover/hl:opacity-100 hover:text-[#5A5A40] text-[10px] font-mono text-[#8C867C] bg-white px-2 py-0.5 rounded border border-[#E8E4DF] cursor-pointer transition-all"
                  >
                    <Highlighter className="w-2.5 h-2.5" /> Save Analysis
                  </button>
                </div>
              )}

              {/* Background context (Deep Only) */}
              {readingMode === 'deep' && (
                <div className="border border-[#E8E4DF] rounded-xl p-4 group/hl relative bg-[#FAF8F5]">
                  <h4 className="text-[#5A5A40] font-sans font-bold text-xs uppercase tracking-wider mb-2 flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-[#5A5A40]" />
                    Historical & Macro Context
                  </h4>
                  <p className="text-[#3C3836] text-xs leading-relaxed font-sans">
                    {article.backgroundContext}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCreateHighlight(article.backgroundContext)}
                    className="absolute bottom-2 right-2 flex items-center gap-1 opacity-0 group-hover/hl:opacity-100 hover:text-[#5A5A40] text-[10px] font-mono text-[#8C867C] bg-white px-2 py-0.5 rounded border border-[#E8E4DF] cursor-pointer transition-all"
                  >
                    <Highlighter className="w-2.5 h-2.5" /> Save Context
                  </button>
                </div>
              )}

            </div>
          </div>

          {/* Highlight note-taking compiler popup */}
          {showNoteForm && (
            <div className="mt-6 border border-[#E8E4DF] rounded-xl p-4 bg-[#FAF8F5] shadow-xs">
              <div className="text-xs font-mono text-[#5C5751] mb-1.5 flex items-center gap-1 font-semibold">
                <Highlighter className="w-3 h-3 text-[#5A5A40]" /> Annotate Highlight Group
              </div>
              <p className="text-[11px] text-[#8C867C] italic bg-[#F0EEEB] p-2 rounded-lg mb-3 line-clamp-2">
                "{showNoteForm}"
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Include dynamic notes, queries or tasks (Optional)..."
                  value={localNote}
                  onChange={(e) => setLocalNote(e.target.value)}
                  className="flex-1 text-[11px] bg-white border border-[#E8E4DF] rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#5A5A40] text-[#3C3836]"
                />
                <button
                  type="button"
                  onClick={handleConfirmHighlight}
                  className="bg-[#5A5A40] hover:bg-[#4C4C36] text-white px-3 font-mono text-xs rounded-lg hover:shadow-xs transition-colors cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setShowNoteForm(null)}
                  className="bg-[#E8E4DF] hover:bg-[#FAF8F5] text-[#5C5751] px-2.5 font-mono text-xs rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Key Entities & Tags */}
          <div className="mt-8 pt-4 border-t border-[#E8E4DF]">
            <div className="text-[#8C867C] font-mono text-[10px] uppercase tracking-wider mb-2 font-semibold">Identified Semantic Entities</div>
            <div className="flex flex-wrap gap-1.5">
              {article.keyEntities.map(ent => (
                <button
                  key={ent}
                  type="button"
                  onClick={() => handleAskQuestion(`Explain connection to: ${ent}`)}
                  className="text-[10px] font-mono font-medium rounded-full bg-[#FAF8F5] py-1 px-2.5 text-[#3C3836] border border-[#E8E4DF] hover:bg-[#F0EEEB] hover:text-[#2D2A26] cursor-pointer transition-colors"
                >
                  {ent}
                </button>
              ))}
            </div>
          </div>

          {/* Explicit Back / Close Control */}
          <div className="mt-10 pt-6 border-t border-[#E8E4DF] flex items-center justify-between">
            <span className="text-xs font-mono text-[#8C867C]">Finished reading?</span>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-[#5A5A40] hover:bg-[#4C4C36] text-white font-mono text-xs font-bold uppercase tracking-wider rounded-xl transition-all hover:shadow-md cursor-pointer flex items-center gap-2"
            >
              <span>← Back to Feed</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: AI Expert Conversation Layer */}
        <div className={`w-full md:w-[420px] bg-[#FAF8F5] border-t md:border-t-0 md:border-l border-[#E8E4DF] flex flex-col justify-between ${
          activeMobileTab === 'chat' ? 'flex flex-1' : 'hidden md:flex'
        }`}>
          
          {/* Conversational Header */}
          <div className="p-4 border-b border-[#E8E4DF] flex items-center justify-between bg-white">
            <div className="flex items-center space-x-2">
              <Bot className="w-4 h-4 text-[#5A5A40]" />
              <span className="font-display font-medium text-xs uppercase tracking-wider text-[#2D2A26] font-semibold">AI Conversation Layer</span>
            </div>
            <span className="h-2 w-2 rounded-full bg-[#5A5A40] animate-pulse" title="Expert network ready" />
          </div>

          {/* Chats panel */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            {/* Introduction memo */}
            <div className="text-[#3C3836] text-xs bg-[#F4F1EE] p-3.5 rounded-xl border border-[#E8E4DF] flex gap-2.5 items-start">
              <HelpCircle className="w-5 h-5 text-[#5A5A40] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#2D2A26] font-serif mb-1 text-xs">Examine Deep-Level Insights</p>
                Query our dynamic intelligence analyzer below regarding opposing viewpoints, historical analogs, or India-specific macro variables.
              </div>
            </div>

            {/* Chat History Messages */}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role !== 'user' && (
                  <div className="h-7 w-7 rounded-sm bg-white border border-[#E8E4DF] flex items-center justify-center shrink-0 shadow-2xs">
                    <Bot className="w-3.5 h-3.5 text-[#5A5A40]" />
                  </div>
                )}
                
                <div className={`max-w-[85%] rounded p-3 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#5A5A40] text-white shadow-2xs'
                    : 'bg-white text-[#3C3836] border border-[#E8E4DF] shadow-2xs'
                }`}>
                  <p className="whitespace-pre-line font-sans">{msg.content}</p>
                </div>

                {msg.role === 'user' && (
                  <div className="h-7 w-7 rounded-sm bg-[#4C4C36] flex items-center justify-center shrink-0 shadow-2xs">
                    <User className="w-3.5 h-3.5 text-white" />
                  </div>
                )}
              </div>
            ))}

            {/* Thinking / AI working state */}
            {isAsking && (
              <div className="flex gap-2.5 justify-start">
                <div className="h-7 w-7 rounded-sm bg-white border border-[#E8E4DF] flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5 text-[#5A5A40] animate-spin" />
                </div>
                <div className="bg-white border border-[#E8E4DF] text-[#8C867C] rounded p-3 text-xs italic font-mono flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5A5A40] animate-ping" />
                  Correlating semantic indices...
                </div>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* Suggestions and text input */}
          <div className="p-4 border-t border-[#E8E4DF] bg-white">
            {/* Quick action prompts */}
            {messages.length === 0 && (
              <div className="mb-3 space-y-1.5">
                <div className="text-[#8C867C] font-mono text-[9px] uppercase tracking-wider mb-1 font-semibold">Standard Intel Vectors</div>
                {CONVERSATION_SUGGESTIONS.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => handleAskQuestion(sug)}
                    className="w-full text-left p-2 rounded bg-[#FAF8F5] hover:bg-[#F0EEEB] border border-[#E8E4DF] text-[11px] text-[#3C3836] font-sans transition-colors flex items-center justify-between cursor-pointer shadow-3xs"
                  >
                    <span>{sug}</span>
                    <ArrowRight className="w-3 h-3 text-[#8C867C] shrink-0 ml-1" />
                  </button>
                ))}
              </div>
            )}

            {/* General input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAskQuestion(userInput);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Ask intelligence model about details..."
                disabled={isAsking}
                className="flex-1 text-xs bg-[#FAF8F5] border border-[#E8E4DF] text-[#3C3836] rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-[#5A5A40]/30"
              />
              <button
                type="submit"
                disabled={!userInput.trim() || isAsking}
                className="bg-[#5A5A40] hover:bg-[#4C4C36] text-white rounded-xl p-2.5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
