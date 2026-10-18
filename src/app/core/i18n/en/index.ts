import { common } from './common';
import { home } from './home';
import { checkIn } from './checkIn';
import { access } from './access';
import { guide } from './guide';
import { services } from './services';
import { help } from './help';
import { errors } from './errors';

/**
 * English dictionary, one namespace per page. It defines the keys; every
 * other language must match it (checked by the compiler in ../sq/index.ts).
 */
export const EN = {
  common,
  home,
  checkIn,
  access,
  guide,
  services,
  help,
  errors,
} as const;
