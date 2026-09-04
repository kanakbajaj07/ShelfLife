import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import translationEN from './locales/en/translation.json';
import translationHI from './locales/hi/translation.json';
import translationBN from './locales/bn/translation.json';
import translationFR from './locales/fr/translation.json';
import translationGU from './locales/gu/translation.json';
import translationKN from './locales/kn/translation.json';
import translationML from './locales/ml/translation.json';
import translationMR from './locales/mr/translation.json';
import translationPA from './locales/pa/translation.json';
import translationTA from './locales/ta/translation.json';
import translationTE from './locales/te/translation.json';

const resources = {
  en: { translation: translationEN },
  hi: { translation: translationHI },
  bn: { translation: translationBN },
  fr: { translation: translationFR },
  gu: { translation: translationGU },
  kn: { translation: translationKN },
  ml: { translation: translationML },
  mr: { translation: translationMR },
  pa: { translation: translationPA },
  ta: { translation: translationTA },
  te: { translation: translationTE },
};

const supportedLngs = ['en', 'hi', 'bn', 'fr', 'gu', 'kn', 'ml', 'mr', 'pa', 'ta', 'te'];
let savedLanguage = localStorage.getItem('i18nextLng') || 'en';
if (!supportedLngs.includes(savedLanguage)) {
  savedLanguage = 'en';
  localStorage.setItem('i18nextLng', 'en');
}

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: savedLanguage, // use saved language or default to en
    fallbackLng: 'en',
    supportedLngs: supportedLngs,
    interpolation: {
      escapeValue: false, // react already safes from xss
    },
  });

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('i18nextLng', lng);
});

export default i18n;
