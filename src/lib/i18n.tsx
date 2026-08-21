import React, { createContext, useContext, useState, useEffect } from 'react';
import { en, LocaleTranslations } from '../locales/en.js';
import { am } from '../locales/am.js';
import { ar } from '../locales/ar.js';

export type LanguageCode = 'en' | 'am' | 'ar';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  flag: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧', dir: 'ltr' },
  { code: 'am', name: 'Amharic', nativeName: 'አማርኛ', flag: '🇪🇹', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', dir: 'rtl' }
];

interface I18nContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: LocaleTranslations;
  dir: 'ltr' | 'rtl';
  isRTL: boolean;
  supportedLanguages: LanguageOption[];
}

const translationsMap: Record<LanguageCode, LocaleTranslations> = {
  en,
  am,
  ar
};

const I18nContext = createContext<I18nContextType>({
  language: 'en',
  setLanguage: () => {},
  t: en,
  dir: 'ltr',
  isRTL: false,
  supportedLanguages: SUPPORTED_LANGUAGES
});

export const I18nProvider: React.FC<{
  children: React.ReactNode;
  userLanguage?: string;
  onLanguagePersisted?: (lang: LanguageCode) => void;
}> = ({ children, userLanguage, onLanguagePersisted }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    // 1. User profile language
    if (userLanguage && (userLanguage === 'en' || userLanguage === 'am' || userLanguage === 'ar')) {
      return userLanguage as LanguageCode;
    }
    // 2. Local storage
    try {
      const saved = localStorage.getItem('cinematch_language');
      if (saved && (saved === 'en' || saved === 'am' || saved === 'ar')) {
        return saved as LanguageCode;
      }
    } catch {
      // ignore
    }
    return 'en';
  });

  // Sync if user profile changes language
  useEffect(() => {
    if (userLanguage && (userLanguage === 'en' || userLanguage === 'am' || userLanguage === 'ar')) {
      if (userLanguage !== language) {
        setLanguageState(userLanguage as LanguageCode);
      }
    }
  }, [userLanguage]);

  const dir: 'ltr' | 'rtl' = language === 'ar' ? 'rtl' : 'ltr';
  const isRTL = language === 'ar';

  // Apply RTL/LTR and language attributes to the document root
  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
    if (isRTL) {
      document.body.classList.add('rtl-layout');
    } else {
      document.body.classList.remove('rtl-layout');
    }
  }, [language, dir, isRTL]);

  const setLanguage = (newLang: LanguageCode) => {
    setLanguageState(newLang);
    try {
      localStorage.setItem('cinematch_language', newLang);
    } catch {
      // ignore
    }
    if (onLanguagePersisted) {
      onLanguagePersisted(newLang);
    }
  };

  const t = translationsMap[language] || en;

  return (
    <I18nContext.Provider
      value={{
        language,
        setLanguage,
        t,
        dir,
        isRTL,
        supportedLanguages: SUPPORTED_LANGUAGES
      }}
    >
      <div dir={dir} className={isRTL ? 'font-arabic' : ''}>
        {children}
      </div>
    </I18nContext.Provider>
  );
};

export const useI18n = () => useContext(I18nContext);
