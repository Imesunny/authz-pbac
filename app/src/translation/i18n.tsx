import i18next from "i18next";
import { initReactI18next } from "react-i18next";

import translationEnglish from "./languages/english.json";
import translationHindi from "./languages/hindi.json";
import translationMarathi from "./languages/marathi.json";

const resources = {
  en: {
    translation: translationEnglish,
  },
  hindi: {
    translation: translationHindi,
  },
  marathi: {
    translation: translationMarathi,
  },
};

i18next.use(initReactI18next).init({
  resources,
  lng: "en",
});

export const getTranslation = (key: string) => {
  return i18next.t(key);
};

export default i18next;
