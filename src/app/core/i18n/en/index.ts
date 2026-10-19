import { access } from './access';
import { checkIn } from './checkIn';
import { common } from './common';
import { errors } from './errors';
import { guide } from './guide';
import { help } from './help';
import { home } from './home';
import { services } from './services';
import { session } from './session';

/**
 * English dictionary, one namespace per page. It defines the keys; every
 * other language must match it exactly (checked by the compiler through
 * `Translations<typeof EN>`, and for placeholders and plural forms by
 * dictionaries.spec.ts).
 */
export const EN = {
  common,
  session,
  home,
  checkIn,
  access,
  guide,
  services,
  help,
  errors,
} as const;
