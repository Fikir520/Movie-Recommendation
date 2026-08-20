import React from 'react';
import { GenreTheme } from '../lib/genreThemes.js';

interface AtmosphericBackgroundProps {
  theme: GenreTheme;
}

export const AtmosphericBackground: React.FC<AtmosphericBackgroundProps> = ({ theme }) => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none transition-colors duration-1000">
      {/* Dynamic Background Base Gradient */}
      <div
        className={`absolute inset-0 bg-gradient-to-b ${theme.backgroundGradient} transition-all duration-1000 opacity-90`}
      />

      {/* Ambient Blob 1 - Top Left */}
      <div
        className={`absolute -top-40 -left-40 w-[650px] h-[650px] rounded-full blur-[140px] ${theme.ambientBlob1} transition-all duration-1000 opacity-70`}
      />

      {/* Ambient Blob 2 - Center Right */}
      <div
        className={`absolute top-1/4 -right-40 w-[700px] h-[700px] rounded-full blur-[160px] ${theme.ambientBlob2} transition-all duration-1000 opacity-60`}
      />

      {/* Ambient Blob 3 - Bottom Left */}
      <div
        className={`absolute -bottom-40 left-1/3 w-[600px] h-[600px] rounded-full blur-[150px] ${theme.ambientBlob1} transition-all duration-1000 opacity-40`}
      />

      {/* Thematic Atmosphere Overlays based on atmosphereType */}
      {theme.atmosphereType === 'fog_darkness' && (
        <div className="absolute inset-0">
          {/* Eerie Horror Fog & Vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(5,1,2,0.9)_90%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(180,10,30,0.06),transparent_40%,rgba(0,0,0,0.85))]" />
          {/* Subtle mist drift animation */}
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top,rgba(225,29,72,0.15),transparent_70%)] animate-pulse duration-[8000ms]" />
        </div>
      )}

      {theme.atmosphereType === 'romantic_glow' && (
        <div className="absolute inset-0">
          {/* Soft Romantic Warmth */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(244,63,94,0.12),transparent_60%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(251,113,133,0.08),transparent_60%)]" />
        </div>
      )}

      {theme.atmosphereType === 'cosmic_stars' && (
        <div className="absolute inset-0">
          {/* Deep Space Cosmic Nebula */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.14),transparent_60%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(59,130,246,0.12),transparent_70%)]" />
          {/* Subtle star dust points */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `radial-gradient(2px 2px at 20px 30px, #06b6d4, rgba(0,0,0,0)),
                                radial-gradient(2px 2px at 40px 70px, #ffffff, rgba(0,0,0,0)),
                                radial-gradient(1px 1px at 90px 40px, #38bdf8, rgba(0,0,0,0)),
                                radial-gradient(2px 2px at 160px 120px, #ffffff, rgba(0,0,0,0)),
                                radial-gradient(1.5px 1.5px at 230px 190px, #06b6d4, rgba(0,0,0,0))`,
              backgroundSize: '300px 300px'
            }}
          />
        </div>
      )}

      {theme.atmosphereType === 'magical_stardust' && (
        <div className="absolute inset-0">
          {/* Fantasy Arcane Glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(168,85,247,0.16),transparent_60%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(234,179,8,0.08),transparent_50%)]" />
          {/* Golden Stardust */}
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage: `radial-gradient(2px 2px at 50px 50px, #facc15, rgba(0,0,0,0)),
                                radial-gradient(2.5px 2.5px at 120px 150px, #c084fc, rgba(0,0,0,0)),
                                radial-gradient(1.5px 1.5px at 220px 90px, #fef08a, rgba(0,0,0,0)),
                                radial-gradient(2px 2px at 300px 240px, #e879f9, rgba(0,0,0,0))`,
              backgroundSize: '350px 350px'
            }}
          />
        </div>
      )}

      {theme.atmosphereType === 'kinetic_ember' && (
        <div className="absolute inset-0">
          {/* Action Ember Glow */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(234,88,12,0.18),transparent_60%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(220,38,38,0.1),transparent_50%)]" />
        </div>
      )}

      {theme.atmosphereType === 'noir_shadows' && (
        <div className="absolute inset-0">
          {/* Noir Streetlight Glow & Heavy Vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(217,119,6,0.1),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(3,4,6,0.92)_95%)]" />
        </div>
      )}

      {theme.atmosphereType === 'nature_breeze' && (
        <div className="absolute inset-0">
          {/* Documentary Nature Canopy */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(5,150,105,0.14),transparent_60%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(2,132,199,0.1),transparent_60%)]" />
        </div>
      )}

      {theme.atmosphereType === 'vibrant_magic' && (
        <div className="absolute inset-0">
          {/* Animation Vivid Pop */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(236,72,153,0.16),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(139,92,246,0.16),transparent_50%)]" />
        </div>
      )}

      {/* Global Cinematic Vignette Layer */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.75)_100%)] pointer-events-none" />
    </div>
  );
};
