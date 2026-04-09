import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import translations from '../locales/index.js';

const LanguageContext = createContext(null);

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(localStorage.getItem('erp_lang') || 'en');
  
  useEffect(() => {
    localStorage.setItem('erp_lang', language);
    const dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
    
    if (language === 'ar') {
      document.body.classList.add('font-arabic');
    } else {
      document.body.classList.remove('font-arabic');
    }
  }, [language]);

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ar' : 'en');
  };

  const t = useCallback((key, params) => {
    const val = translations[language]?.[key] || translations['en']?.[key] || key;
    if (!params) return val;
    return Object.entries(params).reduce((str, [k, v]) => str.replace(`{${k}}`, v), val);
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, isRTL: language === 'ar', t }}>
      {children}
    </LanguageContext.Provider>
  );
};
