import { watch } from 'vue';
import { createI18n } from 'vue-i18n';
import es from './locales/es.json';
import en from './locales/en.json';
import { readLocale, saveLocale } from './shared/infrastructure/locale-preferences.js';

const i18n = createI18n({ legacy: false, locale: readLocale(), fallbackLocale: 'en-US',
  messages: { 'en-US': en, 'es-419': es } });
watch(i18n.global.locale, value => {
  if (typeof document !== 'undefined') document.documentElement.lang = value;
  saveLocale(value);
}, { immediate: true });
export default i18n;
