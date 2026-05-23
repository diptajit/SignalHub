import React, { useState } from 'react';
import { Sparkles, Plus, X, RefreshCw, Layers } from 'lucide-react';

interface PersonalizationPanelProps {
  interests: string[];
  onSaveInterests: (interests: string[]) => void;
  onRegenerateFeed: () => void;
  isRegenerating: boolean;
  onResetFeed: () => void;
}

const PRESET_INTERESTS = [
  "Semiconductor Geopolitics",
  "Theoretical Physics",
  "India Digital Infrastructure",
  "Neuroscience of Attention",
  "Generative Emergence",
  "Classical History & Philosophy",
  "Deep Space Exploration",
  "Macroeconomics",
  "Synthetic Biology",
  "Cryptographical Protocols"
];

export default function PersonalizationPanel({
  interests,
  onSaveInterests,
  onRegenerateFeed,
  isRegenerating,
  onResetFeed
}: PersonalizationPanelProps) {
  const [customInterest, setCustomInterest] = useState("");

  const handleToggleInterest = (topic: string) => {
    if (interests.includes(topic)) {
      onSaveInterests(interests.filter(i => i !== topic));
    } else {
      onSaveInterests([...interests, topic]);
    }
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customInterest.trim();
    if (clean && !interests.includes(clean)) {
      onSaveInterests([...interests, clean]);
      setCustomInterest("");
    }
  };

  return (
    <div className="bg-[#FAF8F5] border border-[#E8E4DF] rounded-2xl p-6 shadow-sm" id="personalization-panel">
      <div className="flex items-center space-x-2 mb-4 border-b border-[#E8E4DF] pb-3">
        <Sparkles className="w-5 h-5 text-[#5A5A40]" />
        <h3 className="font-display font-medium text-lg text-[#2D2A26]">Personalize Intelligence</h3>
      </div>

      <p className="text-[#5C5751] text-xs leading-relaxed mb-4 font-sans">
        Configure the semantic vectors driving your morning briefing. Our compiler utilizes live search grounding to synthesize custom analysis on these specific parameters.
      </p>

      {/* Selected tags */}
      <div className="mb-5">
        <div className="text-[#8C867C] font-mono text-[10px] uppercase tracking-wider mb-2 font-semibold">Active Interest Matrices</div>
        {interests.length === 0 ? (
          <div className="text-[#8C867C] text-xs italic py-2">No custom vectors declared. Using secondary global topics.</div>
        ) : (
          <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
            {interests.map(topic => (
              <span
                key={topic}
                className="inline-flex items-center px-2 py-1 text-xs font-mono font-medium rounded bg-[#F0EEEB] text-[#5A5A40] border border-[#E8E4DF]"
              >
                {topic}
                <button
                  type="button"
                  onClick={() => handleToggleInterest(topic)}
                  className="ml-1.5 hover:text-[#2D2A26] text-[#8C867C] transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Add custom interest form */}
      <form onSubmit={handleAddCustom} className="flex gap-2 mb-5">
        <input
          type="text"
          value={customInterest}
          onChange={(e) => setCustomInterest(e.target.value)}
          placeholder="e.g. Quantum Computing..."
          className="flex-1 text-xs bg-white border border-[#E8E4DF] text-[#3C3836] rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#5A5A40]/35"
        />
        <button
          type="submit"
          disabled={!customInterest.trim()}
          className="p-2 border border-[#E8E4DF] hover:border-[#8C867C] bg-white hover:bg-[#F0EEEB] text-[#3C3836] rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* Presets Grid */}
      <div className="mb-6">
        <div className="text-[#8C867C] font-mono text-[10px] uppercase tracking-wider mb-2 font-semibold">High-Signal Presets</div>
        <div className="grid grid-cols-2 gap-1.5">
          {PRESET_INTERESTS.map(topic => {
            const active = interests.includes(topic);
            return (
              <button
                key={topic}
                type="button"
                onClick={() => handleToggleInterest(topic)}
                className={`text-left p-1.5 rounded border text-[11px] font-mono transition-all text-ellipsis overflow-hidden whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#5A5A40] text-white border-transparent'
                    : 'bg-[#F0EEEB] text-[#3C3836] border-[#E8E4DF] hover:bg-[#FAF8F5]'
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action CTA */}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={onRegenerateFeed}
          disabled={isRegenerating}
          className="w-full bg-[#5A5A40] hover:bg-[#4C4C36] disabled:bg-[#8C867C] text-white font-mono text-xs rounded py-2.5 flex items-center justify-center gap-2 font-medium transition-all shadow-sm disabled:cursor-not-allowed cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
          {isRegenerating ? 'Compiling Live Feed...' : 'Compile Personal Feed'}
        </button>

        <button
          type="button"
          onClick={onResetFeed}
          className="w-full bg-white hover:bg-[#F0EEEB] border border-[#E8E4DF] text-[#8C867C] hover:text-[#5C5751] font-mono text-[10px] rounded py-1.5 transition-all text-center cursor-pointer"
        >
          Restore Standard Briefing
        </button>
      </div>
    </div>
  );
}
