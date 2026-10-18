import type { EN } from '../en';
import type { Translations } from '../translations';
import { common } from './common';
import { home } from './home';
import { checkIn } from './checkIn';
import { access } from './access';
import { guide } from './guide';
import { services } from './services';
import { help } from './help';
import { errors } from './errors';

/** Albanian dictionary. Must provide every key of the English one. */
export const SQ: Translations<typeof EN> = {
  common,
  home,
  checkIn,
  access,
  guide,
  services,
  help,
  errors,
};
