import React from 'react';
import { 
  Compass, 
  Bookmark, 
  Highlighter, 
  Sliders, 
  Radio, 
  Map,
  BookOpen,
  Calendar,
  Clock
} from 'lucide-react';

interface SidebarProps {
  activeTab: 'morning-feed' | 'bookmarks' | 'highlights' | 'personalize';
  onTabChange: (tab: 'morning-feed' | 'bookmarks' | 'highlights' | 'personalize') => void;
  bookmarksCount: number;
  highlightsCount: number;
  interestsCount: number;
}

export default function Sidebar({
  activeTab,
  onTabChange,
  bookmarksCount,
  highlightsCount,
  interestsCount
}: SidebarProps) {
  // Current local time May 23, 2026
  const formattedDate = "May 23, 2026";

  return (
    <aside className="w-full lg:w-64 bg-[#FAF8F5] border-b lg:border-b-0 lg:border-r border-[#E8E4DF] p-5 flex flex-col justify-between shrink-0" id="apps-sidebar">
      <div>
        {/* SignalFeed logo branding */}
        <div className="flex items-center space-x-2.5 mb-8">
          <div className="h-6.5 w-6.5 rounded-sm bg-[#5A5A40] flex items-center justify-center shadow-lg shadow-[#5A5A40]/10">
            <Radio className="w-3.5 h-3.5 text-white animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-base tracking-tight text-[#2D2A26] leading-tight">SignalFeed</span>
            <span className="text-[9px] font-mono text-[#5A5A40] tracking-wider uppercase font-semibold">Morning Intelligence</span>
          </div>
        </div>

        {/* Date / Status Bar */}
        <div className="mb-6 p-3 bg-[#F0EEEB] rounded border border-[#E8E4DF] flex items-center space-x-2.5">
          <Calendar className="w-4 h-4 text-[#5A5A40] shrink-0" />
          <div className="flex flex-col min-w-0">
            <span className="text-[#3C3836] font-sans text-xs font-semibold truncate">{formattedDate}</span>
            <span className="text-[9px] font-mono text-[#8C867C] flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5A5A40]" />
              Intelligence Brief Active
            </span>
          </div>
        </div>

        {/* Menu Navigation items */}
        <div className="space-y-1.5">
          <div className="text-[#8C867C] font-mono text-[9px] uppercase tracking-wider px-3 mb-2">Primary Modules</div>
          
          <button
            type="button"
            onClick={() => onTabChange('morning-feed')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded font-mono text-xs transition-all cursor-pointer ${
              activeTab === 'morning-feed'
                ? 'bg-[#5A5A40] text-white font-medium shadow-sm'
                : 'text-[#5C5751] hover:text-[#2D2A26] hover:bg-[#F0EEEB]'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <Compass className="w-4 h-4" />
              <span>Morning Briefing</span>
            </div>
            <span className={`text-[9px] px-1.5 py-0.5 rounded ${
              activeTab === 'morning-feed' ? 'bg-[#4C4C36] text-white' : 'bg-[#E8E4DF] text-[#5C5751]'
            }`}>Daily</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('bookmarks')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded font-mono text-xs transition-all cursor-pointer ${
              activeTab === 'bookmarks'
                ? 'bg-[#5A5A40] text-white font-medium shadow-sm'
                : 'text-[#5C5751] hover:text-[#2D2A26] hover:bg-[#F0EEEB]'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <Bookmark className="w-4 h-4" />
              <span>Weekend Reading</span>
            </div>
            {bookmarksCount > 0 && (
              <span className={`text-[9px] px-1.5 py-0.5 rounded font-semibold ${
                activeTab === 'bookmarks' ? 'bg-[#4C4C36] text-white' : 'bg-[#F0EEEB] text-[#5A5A40] border border-[#E8E4DF]'
              }`}>{bookmarksCount}</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onTabChange('highlights')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded font-mono text-xs transition-all cursor-pointer ${
              activeTab === 'highlights'
                ? 'bg-[#5A5A40] text-white font-medium shadow-sm'
                : 'text-[#5C5751] hover:text-[#2D2A26] hover:bg-[#F0EEEB]'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <Highlighter className="w-4 h-4" />
              <span>Highlight Bank</span>
            </div>
            {highlightsCount > 0 && (
              <span className={`text-[9px] px-1.5 py-0.5 rounded font-semibold ${
                activeTab === 'highlights' ? 'bg-[#4C4C36] text-white' : 'bg-[#F0EEEB] text-[#5A5A40] border border-[#E8E4DF]'
              }`}>{highlightsCount}</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onTabChange('personalize')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded font-mono text-xs transition-all cursor-pointer ${
              activeTab === 'personalize'
                ? 'bg-[#5A5A40] text-white font-medium shadow-sm'
                : 'text-[#5C5751] hover:text-[#2D2A26] hover:bg-[#F0EEEB]'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <Sliders className="w-4 h-4" />
              <span>Personal Vectors</span>
            </div>
            {interestsCount > 0 && (
              <span className="text-[10px] font-mono text-[#8C867C]">{interestsCount} act</span>
            )}
          </button>
        </div>
      </div>

      {/* Aesthetic pairing instructions context */}
      <div className="mt-8 pt-4 border-t border-[#E8E4DF] hidden lg:block">
        <div className="text-[#5A5A40] font-mono text-[8px] uppercase tracking-wider mb-2 font-semibold">Consumption Clock</div>
        <div className="flex items-center space-x-2 text-[#8C867C]">
          <Clock className="w-3.5 h-3.5 text-[#8C867C] shrink-0" />
          <span className="text-[10px] font-mono">20-30 min session</span>
        </div>
        <p className="text-[10px] font-sans text-[#8C867C] mt-2.5 leading-relaxed">
          SignalFeed compiles high-value nodes once daily, optimizing cognitive focus. Built for depth, not dopamine.
        </p>
      </div>
    </aside>
  );
}
