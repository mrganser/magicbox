'use client';

import { format } from 'date-fns';
import {
  Check,
  Copy,
  FileText,
  Film,
  Image,
  Link as LinkIcon,
  Music,
  TvMinimalPlay,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getMediaType } from '@/lib/media-utils';
import { cn } from '@/lib/utils';
import type { SharedLink } from '@/types/link';

interface LinkHistoryProps {
  links: SharedLink[];
  currentLink: string | null;
  onLinkClick: (link: string) => void;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Youtube: TvMinimalPlay,
  Music,
  FileText,
  Image,
  Film,
  Link: LinkIcon,
  X,
};

const colorMap: Record<string, string> = {
  Youtube: 'text-red-400',
  Music: 'text-green-400',
  FileText: 'text-cyan-400',
  Image: 'text-amber-400',
  Film: 'text-violet-400',
  Link: 'text-stone-400',
};

export function LinkHistory({
  links,
  currentLink,
  onLinkClick,
}: LinkHistoryProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyLink = async (item: SharedLink) => {
    try {
      await navigator.clipboard.writeText(item.link);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard needs a secure context and permission; nothing useful to do
    }
  };

  if (links.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 text-center">
        <div>
          <div className="w-12 h-12 rounded-xl bg-linear-to-br from-teal-500/10 to-violet-500/5 border border-white/5 flex items-center justify-center mx-auto mb-4">
            <LinkIcon className="w-5 h-5 text-stone-500" />
          </div>
          <p className="text-stone-500 text-sm">No links shared yet</p>
          <p className="text-stone-600 text-xs mt-1">
            Share something to get started
          </p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1">
      <ul className="p-2 space-y-1">
        {links.map((item) => {
          const mediaType = getMediaType(item.link);
          const IconComponent = iconMap[mediaType.icon] || LinkIcon;
          const iconColor = colorMap[mediaType.icon] || 'text-stone-400';
          const isActive = item.link === currentLink;

          return (
            <li
              key={item.id}
              className={cn(
                'px-3 py-3 rounded-xl cursor-pointer transition-all duration-300',
                'hover:bg-white/3',
                isActive &&
                  'bg-teal-500/10 border border-teal-500/20 glow-soft',
              )}
              onClick={() => onLinkClick(item.link)}
              onKeyDown={(e) => e.key === 'Enter' && onLinkClick(item.link)}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors',
                    isActive
                      ? 'bg-teal-500/20 border border-teal-500/30'
                      : 'bg-white/3 border border-white/5',
                  )}
                >
                  <IconComponent
                    className={cn(
                      'w-4 h-4',
                      isActive ? 'text-teal-400' : iconColor,
                    )}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={cn(
                      'text-sm font-medium truncate transition-colors',
                      isActive ? 'text-teal-200' : 'text-stone-300',
                    )}
                  >
                    {mediaType.type}
                  </p>
                  <p className="text-xs text-stone-600 truncate">
                    {format(new Date(item.createdAt), 'MMM d, HH:mm')}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Copy link"
                  title="Copy link"
                  onClick={(e) => {
                    e.stopPropagation();
                    copyLink(item);
                  }}
                  onKeyDown={(e) => e.stopPropagation()}
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-stone-500 hover:text-teal-300 hover:bg-white/5 transition-colors"
                >
                  {copiedId === item.id ? (
                    <Check className="w-4 h-4 text-teal-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </ScrollArea>
  );
}
