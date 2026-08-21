import React from 'react';
import { Globe, ArrowRight, Compass } from 'lucide-react';
import { COUNTRIES } from '../data/movies.js';
import { Movie } from '../types.js';
import { useI18n } from '../lib/i18n.js';

interface BrowseByCountryRowProps {
  allMovies: Movie[];
  onSelectCountry: (countryName: string) => void;
}

export const BrowseByCountryRow: React.FC<BrowseByCountryRowProps> = ({
  allMovies,
  onSelectCountry
}) => {
  const { t, isRTL } = useI18n();

  // Compute movie counts per country
  const countryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of allMovies) {
      if (m.country) {
        counts[m.country] = (counts[m.country] || 0) + 1;
      }
    }
    return counts;
  }, [allMovies]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-4 space-y-4">
      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-widest">
            <Compass className="w-3.5 h-3.5" />
            <span>{t.home.browseByCountry}</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white font-serif tracking-tight">
            {t.home.browseByCountry}
          </h3>
          <p className="text-xs text-neutral-400 max-w-xl">
            {t.home.browseByCountrySubtitle}
          </p>
        </div>

        <button
          onClick={() => onSelectCountry('all')}
          className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
        >
          <span>{t.discover.title}</span>
          <ArrowRight className={`w-3.5 h-3.5 ${isRTL ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Interactive Country Grid / Carousel */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pt-1">
        {COUNTRIES.slice(0, 12).map((c) => {
          const count = countryCounts[c.name] || 0;
          return (
            <button
              key={c.code}
              id={`home-country-card-${c.code}`}
              onClick={() => onSelectCountry(c.name)}
              className="group p-4 rounded-2xl bg-neutral-900/80 hover:bg-neutral-800/90 border border-white/10 hover:border-amber-400/50 transition-all duration-300 transform-gpu hover:-translate-y-1 hover:shadow-xl text-left flex flex-col justify-between min-h-[90px] cursor-pointer relative overflow-hidden backdrop-blur-md"
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-3xl group-hover:scale-110 transition-transform">{c.flag}</span>
                <span className="px-2 py-0.5 rounded-md bg-white/5 group-hover:bg-amber-400/20 text-[10px] font-bold text-neutral-400 group-hover:text-amber-300 border border-white/5 transition-colors">
                  {count > 0 ? `${count} films` : 'Explore'}
                </span>
              </div>
              <div className="pt-2">
                <div className="text-xs font-black text-white group-hover:text-amber-300 transition-colors truncate">
                  {c.name}
                </div>
                {c.nativeName && c.nativeName !== c.name && (
                  <div className="text-[10px] text-neutral-400 truncate">
                    {c.nativeName}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
