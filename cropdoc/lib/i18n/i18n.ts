import * as Localization from 'expo-localization';
import { I18n } from 'i18n-js';

import en from './en.json';
import tw from './tw.json';

const i18n = new I18n({
  en,
  tw,
});

// Set the locale once at the beginning of your app.
i18n.locale = Localization.getLocales()[0].languageCode || 'en';
i18n.enableFallback = true;

export default i18n;