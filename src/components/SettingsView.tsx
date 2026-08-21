import React, { useState } from 'react';
import {
  User,
  Globe,
  Palette,
  Shield,
  Check,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Lock,
  Mail,
  Sliders,
  Trash2,
  SlidersHorizontal,
  Compass,
  ArrowRight,
  RefreshCw,
  Eye,
  Clock,
  Layers
} from 'lucide-react';
import { UserProfile } from '../types.js';
import { updateProfile, clearWatchHistory } from '../lib/api.js';
import { COUNTRIES, ALL_GENRES, ALL_LANGUAGES } from '../data/movies.js';
import { useI18n, LanguageCode } from '../lib/i18n.js';
import { GenreTheme } from '../lib/genreThemes.js';

interface SettingsViewProps {
  currentUser: UserProfile | null;
  onProfileUpdated: (updatedUser: UserProfile) => void;
  onOpenColdStart: () => void;
  onOpenAuth?: (mode: 'signin' | 'signup') => void;
  activeTheme?: GenreTheme;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  onProfileUpdated,
  onOpenColdStart,
  onOpenAuth,
  activeTheme
}) => {
  const { t, language, setLanguage, isRTL, supportedLanguages } = useI18n();

  const isGuest = !currentUser || currentUser.id === 'guest';

  const [activeTab, setActiveTab] = useState<'account' | 'preferences' | 'appearance' | 'privacy'>('preferences');
  
  // Form State
  const [name, setName] = useState(currentUser?.name || currentUser?.username || '');
  const [selectedCountry, setSelectedCountry] = useState(currentUser?.country || 'Ethiopia');
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>(language);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [themeMode, setThemeMode] = useState<'cinematic' | 'dark' | 'amoled'>(currentUser?.themeMode || 'cinematic');
  const [personalization, setPersonalization] = useState<boolean>(currentUser?.recommendationPersonalization ?? true);
  const [historyTracking, setHistoryTracking] = useState<boolean>(currentUser?.historyTracking ?? true);
  
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isClearingHistory, setIsClearingHistory] = useState(false);

  const handleLanguageChange = (langCode: LanguageCode) => {
    setSelectedLanguage(langCode);
    setLanguage(langCode);
    if (!isGuest && currentUser) {
      updateProfile({
        userId: currentUser.id,
        language: langCode
      }).then((updated) => {
        onProfileUpdated(updated);
      }).catch(console.error);
    }
  };

  const handleCountryChange = (countryName: string) => {
    setSelectedCountry(countryName);
    if (!isGuest && currentUser) {
      updateProfile({
        userId: currentUser.id,
        country: countryName
      }).then((updated) => {
        onProfileUpdated(updated);
      }).catch(console.error);
    }
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    if (isGuest) {
      if (onOpenAuth) onOpenAuth('signup');
      return;
    }

    if (!name.trim()) {
      setErrorMsg('Display Name cannot be empty.');
      return;
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        setErrorMsg('New password must be at least 6 characters.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
    }

    setIsSaving(true);
    try {
      const updated = await updateProfile({
        userId: currentUser.id,
        name: name.trim(),
        newPassword: newPassword || undefined,
        language: selectedLanguage,
        country: selectedCountry,
        themeMode,
        recommendationPersonalization: personalization,
        historyTracking
      });
      onProfileUpdated(updated);
      setSuccessMsg(t.settings.savedSuccess);
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save settings.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearHistory = async () => {
    if (isGuest) return;
    if (!window.confirm('Are you sure you want to clear your entire viewing and trailer history?')) {
      return;
    }

    setIsClearingHistory(true);
    try {
      const res = await clearWatchHistory(currentUser.id);
      if (res.user) {
        onProfileUpdated(res.user);
      }
      setSuccessMsg(t.settings.historyCleared);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to clear history.');
    } finally {
      setIsClearingHistory(false);
    }
  };

  const toggleGenre = async (genre: string) => {
    if (isGuest || !currentUser) {
      if (onOpenAuth) onOpenAuth('signin');
      return;
    }
    const current = currentUser.preferredGenres || [];
    const updatedGenres = current.includes(genre)
      ? current.filter((g) => g !== genre)
      : [...current, genre];

    try {
      const updated = await updateProfile({
        userId: currentUser.id,
        preferredGenres: updatedGenres
      });
      onProfileUpdated(updated);
    } catch (err) {
      console.error('Failed to toggle genre:', err);
    }
  };

  const tabs = [
    { id: 'preferences', label: t.settings.tabPreferences, icon: <Globe className="w-4 h-4" /> },
    { id: 'account', label: t.settings.tabAccount, icon: <User className="w-4 h-4" /> },
    { id: 'appearance', label: t.settings.tabAppearance, icon: <Palette className="w-4 h-4" /> },
    { id: 'privacy', label: t.settings.tabPrivacy, icon: <Shield className="w-4 h-4" /> }
  ] as const;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-widest">
          <Sparkles className="w-3.5 h-3.5" />
          <span>CineMatch PRO Settings</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white font-serif tracking-tight">
          {t.settings.title}
        </h1>
        <p className="text-xs sm:text-sm text-neutral-400 max-w-2xl leading-relaxed">
          {t.settings.subtitle}
        </p>
      </div>

      {/* Guest Notice if unauthenticated */}
      {isGuest && (
        <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">Guest Session Mode</div>
              <div className="text-xs text-neutral-300">
                Language changes apply immediately. Sign in to permanently save your country focus and hybrid recommendation vectors.
              </div>
            </div>
          </div>
          <button
            onClick={() => onOpenAuth && onOpenAuth('signup')}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:opacity-95 text-black font-black text-xs shadow-lg transition-all whitespace-nowrap cursor-pointer"
          >
            Create Free Account
          </button>
        </div>
      )}

      {/* Status Alerts */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center gap-3 text-xs text-rose-200 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center gap-3 text-xs text-emerald-200 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Settings Navigation & Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-3 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 no-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`settings-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer text-left ${
                  isActive
                    ? 'bg-white text-black shadow-lg shadow-white/10'
                    : 'bg-neutral-900/80 text-neutral-400 hover:text-white hover:bg-neutral-800 border border-white/10'
                }`}
              >
                <div className={isActive ? 'text-black' : 'text-neutral-400'}>
                  {tab.icon}
                </div>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Panel */}
        <div className="lg:col-span-9 bg-neutral-900/70 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6">
          {/* TAB 1: PREFERENCES (Language & Country Focus) */}
          {activeTab === 'preferences' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div>
                <h3 className="text-xl font-black text-white font-serif">
                  {t.settings.preferencesTitle}
                </h3>
                <p className="text-xs text-neutral-400 mt-1">
                  {t.settings.preferencesDesc}
                </p>
              </div>

              {/* 1. Language Selector Card */}
              <div className="p-5 rounded-2xl bg-neutral-950/80 border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                      <Globe className="w-4 h-4 text-amber-400" />
                      <span>{t.settings.appLanguage}</span>
                    </div>
                    <div className="text-xs text-neutral-400 mt-0.5">
                      {t.settings.appLanguageDesc}
                    </div>
                  </div>
                  {isRTL && (
                    <span className="px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-mono font-bold">
                      RTL Active
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  {supportedLanguages.map((lang) => {
                    const isSelected = language === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        id={`select-language-${lang.code}`}
                        onClick={() => handleLanguageChange(lang.code)}
                        className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/15 border-amber-500/50 shadow-lg shadow-amber-500/10'
                            : 'bg-neutral-900 hover:bg-neutral-800/90 border-white/10 text-neutral-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{lang.flag}</span>
                          <div className="text-left">
                            <div className="text-xs font-bold text-white">
                              {lang.nativeName}
                            </div>
                            <div className="text-[10px] text-neutral-400">
                              {lang.name} ({lang.dir.toUpperCase()})
                            </div>
                          </div>
                        </div>
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-amber-400 text-black flex items-center justify-center">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Country / Region Focus */}
              <div className="p-5 rounded-2xl bg-neutral-950/80 border border-white/10 space-y-4">
                <div>
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <Compass className="w-4 h-4 text-violet-400" />
                    <span>{t.settings.primaryCountry}</span>
                  </div>
                  <div className="text-xs text-neutral-400 mt-0.5">
                    {t.settings.primaryCountryDesc}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pt-2">
                  {COUNTRIES.map((c) => {
                    const isSelected = selectedCountry.toLowerCase() === c.name.toLowerCase();
                    return (
                      <button
                        key={c.code}
                        type="button"
                        id={`select-country-${c.code}`}
                        onClick={() => handleCountryChange(c.name)}
                        className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all text-xs font-bold cursor-pointer ${
                          isSelected
                            ? 'bg-gradient-to-r from-amber-500/20 to-violet-500/20 border-amber-400 text-white shadow-md'
                            : 'bg-neutral-900 hover:bg-neutral-800 border-white/10 text-neutral-300'
                        }`}
                      >
                        <span className="text-lg shrink-0">{c.flag}</span>
                        <span className="truncate">{c.name}</span>
                        {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 ml-auto shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Preferred Genres Taste Selector */}
              <div className="p-5 rounded-2xl bg-neutral-950/80 border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-rose-400" />
                      <span>{t.settings.preferredGenres}</span>
                    </div>
                    <div className="text-xs text-neutral-400 mt-0.5">
                      {t.settings.preferredGenresDesc}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenColdStart}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-neutral-200 text-xs font-bold transition-all cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5 text-amber-400" />
                    <span>{t.settings.customizeGenres}</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {ALL_GENRES.map((genre) => {
                    const isSelected = (currentUser?.preferredGenres || []).includes(genre);
                    return (
                      <button
                        key={genre}
                        type="button"
                        onClick={() => toggleGenre(genre)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-amber-400 text-black border-amber-400 shadow-md shadow-amber-400/20'
                            : 'bg-neutral-900 border-white/10 text-neutral-400 hover:text-white hover:bg-neutral-800'
                        }`}
                      >
                        <span>{genre}</span>
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ACCOUNT (Profile & Security) */}
          {activeTab === 'account' && (
            <form onSubmit={handleSaveAccount} className="space-y-6 animate-in fade-in duration-200">
              <div>
                <h3 className="text-xl font-black text-white font-serif">
                  {t.settings.accountTitle}
                </h3>
                <p className="text-xs text-neutral-400 mt-1">
                  {t.settings.accountDesc}
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
                    {t.settings.displayName}
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Samuel Bekele"
                      className="w-full bg-neutral-950 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
                    {t.settings.emailAddress}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                    <input
                      type="email"
                      disabled
                      value={currentUser?.email || 'guest@cinematch.ai'}
                      className="w-full bg-neutral-950/50 border border-white/5 rounded-xl pl-10 pr-4 py-2.5 text-sm text-neutral-500 cursor-not-allowed"
                    />
                  </div>
                  <div className="text-[10px] text-neutral-500 mt-1">
                    Email address is uniquely bound to your user session.
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
                      {t.settings.newPassword}
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full bg-neutral-950 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
                      {t.settings.confirmPassword}
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full bg-neutral-950 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white hover:bg-neutral-200 text-black text-xs font-bold transition-all shadow-lg cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{t.settings.saveChanges}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: APPEARANCE (Atmosphere & Theme) */}
          {activeTab === 'appearance' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div>
                <h3 className="text-xl font-black text-white font-serif">
                  {t.settings.appearanceTitle}
                </h3>
                <p className="text-xs text-neutral-400 mt-1">
                  {t.settings.appearanceDesc}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                {/* 1. Cinematic Dynamic */}
                <button
                  type="button"
                  onClick={() => setThemeMode('cinematic')}
                  className={`p-5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                    themeMode === 'cinematic'
                      ? 'bg-gradient-to-br from-indigo-950/80 via-neutral-900 to-black border-indigo-400 shadow-xl'
                      : 'bg-neutral-950 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-500 mb-3 shadow-lg" />
                  <div className="text-sm font-bold text-white">{t.settings.themeCinematic}</div>
                  <div className="text-[11px] text-neutral-400 mt-1 leading-relaxed">
                    {t.settings.themeCinematicDesc}
                  </div>
                  {themeMode === 'cinematic' && (
                    <div className="absolute top-4 right-4 w-5 h-5 rounded-full bg-indigo-400 text-black flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </button>

                {/* 2. Dark Obsidian */}
                <button
                  type="button"
                  onClick={() => setThemeMode('dark')}
                  className={`p-5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                    themeMode === 'dark'
                      ? 'bg-neutral-900 border-neutral-300 shadow-xl'
                      : 'bg-neutral-950 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-neutral-800 border border-neutral-700 mb-3 shadow-lg" />
                  <div className="text-sm font-bold text-white">{t.settings.themeDark}</div>
                  <div className="text-[11px] text-neutral-400 mt-1 leading-relaxed">
                    {t.settings.themeDarkDesc}
                  </div>
                  {themeMode === 'dark' && (
                    <div className="absolute top-4 right-4 w-5 h-5 rounded-full bg-white text-black flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </button>

                {/* 3. Pure AMOLED */}
                <button
                  type="button"
                  onClick={() => setThemeMode('amoled')}
                  className={`p-5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                    themeMode === 'amoled'
                      ? 'bg-black border-amber-400 shadow-xl shadow-amber-400/10'
                      : 'bg-neutral-950 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-black border border-amber-400/50 mb-3 shadow-lg" />
                  <div className="text-sm font-bold text-white">{t.settings.themeAmoled}</div>
                  <div className="text-[11px] text-neutral-400 mt-1 leading-relaxed">
                    {t.settings.themeAmoledDesc}
                  </div>
                  {themeMode === 'amoled' && (
                    <div className="absolute top-4 right-4 w-5 h-5 rounded-full bg-amber-400 text-black flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: PRIVACY & DATA (Recommendations & History) */}
          {activeTab === 'privacy' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div>
                <h3 className="text-xl font-black text-white font-serif">
                  {t.settings.privacyTitle}
                </h3>
                <p className="text-xs text-neutral-400 mt-1">
                  {t.settings.privacyDesc}
                </p>
              </div>

              {/* Toggles */}
              <div className="space-y-4">
                {/* 1. Personalized Recommendations */}
                <div className="p-5 rounded-2xl bg-neutral-950/80 border border-white/10 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-400" />
                      <span>{t.settings.personalizationToggle}</span>
                    </div>
                    <div className="text-xs text-neutral-400 max-w-lg">
                      {t.settings.personalizationDesc}
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={personalization}
                      onChange={(e) => setPersonalization(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-neutral-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                  </label>
                </div>

                {/* 2. Track History */}
                <div className="p-5 rounded-2xl bg-neutral-950/80 border border-white/10 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                      <Clock className="w-4 h-4 text-emerald-400" />
                      <span>{t.settings.historyToggle}</span>
                    </div>
                    <div className="text-xs text-neutral-400 max-w-lg">
                      {t.settings.historyDesc}
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={historyTracking}
                      onChange={(e) => setHistoryTracking(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-neutral-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                  </label>
                </div>

                {/* 3. Clear History Action Card */}
                <div className="p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold text-rose-300">
                      Viewing & Trailer History
                    </div>
                    <div className="text-xs text-neutral-400 mt-0.5">
                      Permanently wipe your recorded trailer plays and movie discovery logs.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    disabled={isClearingHistory || isGuest}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-xs font-bold transition-all whitespace-nowrap cursor-pointer disabled:opacity-40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.settings.clearHistoryBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
