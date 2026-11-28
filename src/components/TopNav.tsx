import React from 'react';
import {
  Award,
  Keyboard,
  Lightbulb,
  Maximize2,
  Minimize2,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SPRITE_ASSETS, ViewId } from '../types/game';

interface TopNavProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onTriggerHint: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenKeyHelp: () => void;
  onOpenProfile: () => void;
}

const NAV_ITEMS: Array<{ id: ViewId; label: string }> = [
  { id: 'game-arena', label: 'Game Arena' },
  { id: 'mission-setup', label: 'Mission Setup' },
  { id: 'dsa-learning-lab', label: 'DSA Learning Lab' },
  { id: 'leaderboard-and-records', label: 'Leaderboard & Records' },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeView,
  onNavigate,
  isMuted,
  onToggleMute,
  onTriggerHint,
  isFullscreen,
  onToggleFullscreen,
  onOpenKeyHelp,
  onOpenProfile,
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#0b1326]/95 border-b border-[#222a3d] shadow-[0_2px_16px_rgba(0,0,0,0.45)]">
      <div className="h-16 w-full max-w-[1720px] mx-auto px-4 lg:px-8 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Emblem & Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('game-arena')}
          className="flex items-center gap-3 shrink-0 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] rounded-lg"
        >
          <div className="w-9 h-9 rounded-full overflow-hidden border border-[#f59e0b]/40 bg-[#131b2e] shrink-0">
            <img
              src={SPRITE_ASSETS.mainAmber}
              alt="Tortoise Lake Emblem"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <span className="font-display text-lg lg:text-xl font-bold tracking-wide text-[#ffc174] uppercase">
              Tortoise Lake
            </span>
            <span className="hidden sm:inline-block text-[11px] font-mono text-[#a08e7a] tracking-widest uppercase">
              / DSA Min-Heap
            </span>
          </div>
        </button>

        {/* Zone 2: Primary Navigation Tabs */}
        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-1 bg-[#131b2e] px-1.5 py-1 rounded-full border border-[#222a3d]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-mono font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffc174] ${
                  isActive
                    ? 'bg-[#f59e0b] text-[#2a1700] shadow-[0_0_16px_rgba(245,158,11,0.3)]'
                    : 'text-[#d8c3ad] hover:bg-[#222a3d] hover:text-[#dae2fd]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Quick Controls & Profile Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1 bg-[#060e20] px-1.5 py-1 rounded-full border border-[#222a3d]">
            <button
              type="button"
              onClick={onToggleMute}
              title="Toggle Audio (M)"
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isMuted
                  ? 'text-[#ffb4ab] bg-[#93000a]/30'
                  : 'text-[#d8c3ad] hover:bg-[#222a3d] hover:text-[#dae2fd]'
              }`}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span className="text-[11px]">{isMuted ? 'MUTED' : 'M'}</span>
            </button>

            <button
              type="button"
              onClick={onTriggerHint}
              title="Quick Hint (H)"
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono text-[#d8c3ad] hover:bg-[#222a3d] hover:text-[#ffc174] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span className="text-[11px]">H</span>
            </button>

            <button
              type="button"
              onClick={onToggleFullscreen}
              title="Toggle Fullscreen (F)"
              className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono text-[#d8c3ad] hover:bg-[#222a3d] hover:text-[#dae2fd] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
              <span className="text-[11px]">F</span>
            </button>

            <button
              type="button"
              onClick={onOpenKeyHelp}
              title="Keyboard Shortcuts"
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono text-[#d8c3ad] hover:bg-[#222a3d] hover:text-[#dae2fd] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span className="text-[11px]">KEYS</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenProfile}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#04b4a2]/20 text-[#71f8e4] hover:bg-[#04b4a2]/30 text-[11px] font-mono font-semibold tracking-wide uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Award className="w-3.5 h-3.5 text-[#4fdbc8]" />
            <span>Level 4 Algorist</span>
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Open Algorist Profile"
            className="w-8 h-8 rounded-full bg-[#ffc174] text-[#472a00] flex items-center justify-center shrink-0 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            <User className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Compact Mobile/Tablet Navigation Strip */}
      <div className="xl:hidden border-t border-[#171f33] bg-[#0b1326] px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-3 py-1 rounded-full text-xs font-mono font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#f59e0b] text-[#2a1700]'
                  : 'text-[#d8c3ad] bg-[#131b2e] hover:bg-[#222a3d]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
};
