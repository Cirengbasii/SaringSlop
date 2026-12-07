import type { Locale } from '@/types/spec';
import { EN_COPY } from '@/lib/i18nEn';
import { ID_COPY } from '@/lib/i18nId';

export type { AppCopy, ProjectTypeCopy } from '@/lib/i18nTypes';

export function getCopy(locale: Locale) {
  return locale === 'id' ? ID_COPY : EN_COPY;
}
