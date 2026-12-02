import { LANGUAGES, useI18n, type Language } from '@/i18n';
import { meService } from '@/services/me-service';
import { useSession } from '@/state/session';

/**
 * Changes the UI language. When signed in, also saves it on the account
 * (PATCH /api/me/profile) so e-mails come in the same language.
 */
export function useLanguageViewModel() {
  const { language, setLanguage } = useI18n();
  const { status } = useSession();
  const signedIn = status === 'onboarding' || status === 'active';

  const changeLanguage = (next: Language) => {
    if (next === language) return;
    setLanguage(next);
    if (signedIn) meService.updateLanguage(next).catch(() => undefined);
  };

  return { language, languages: LANGUAGES, changeLanguage };
}
