import { tr, ERROR_MESSAGES_TR } from './tr';
import { ar, ERROR_MESSAGES_AR } from './ar';

export type SupportedLanguage = 'tr' | 'ar';
export type TranslationDict = typeof tr | typeof ar;

export function getTranslations(lang: SupportedLanguage): TranslationDict {
  return lang === 'ar' ? ar : tr;
}

export function getErrorMessage(
  code: string | undefined,
  lang: SupportedLanguage = 'tr',
): string {
  const dict = lang === 'ar' ? ERROR_MESSAGES_AR : ERROR_MESSAGES_TR;
  if (!code) return dict.UNKNOWN_ERROR;
  if (code in dict) {
    return dict[code as keyof typeof dict];
  }
  return dict.UNKNOWN_ERROR;
}
