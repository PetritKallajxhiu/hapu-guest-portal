import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { type Dictionary, loadDictionary, provideDictionary } from './app/core/i18n/i18n';
import { DEFAULT_UI_LANGUAGE, PAGE_LANGUAGE, type UiLanguage } from './app/core/i18n/languages';
import { captureLinkToken } from './app/core/session/link-token';

/** Shown only when no dictionary could load, so it lives here rather than in one. */
const BOOT_ERROR: Readonly<Record<UiLanguage, string>> = {
  en: 'This page could not load. Check your connection, then reload the page.',
  sq: 'Kjo faqe nuk u ngarkua. Kontrolloni lidhjen me internetin dhe ringarkoni faqen.',
  de: 'Diese Seite konnte nicht geladen werden. Prüfen Sie Ihre Verbindung und laden Sie die Seite neu.',
  fr: 'Cette page n’a pas pu se charger. Vérifiez votre connexion, puis rechargez la page.',
  it: 'Impossibile caricare la pagina. Controlla la connessione, poi ricarica la pagina.',
  es: 'No se ha podido cargar esta página. Comprueba tu conexión y vuelve a cargarla.',
};

// First of all: take a guest-link secret out of the address bar and history.
captureLinkToken(window.location, window.history);

/** The page language's dictionary, else English, so a missing chunk never leaves a blank page. */
async function dictionary(): Promise<Dictionary> {
  try {
    return await loadDictionary(PAGE_LANGUAGE);
  } catch (error) {
    if (PAGE_LANGUAGE === DEFAULT_UI_LANGUAGE) throw error;
    return loadDictionary(DEFAULT_UI_LANGUAGE);
  }
}

dictionary()
  .then((loaded) =>
    bootstrapApplication(App, {
      ...appConfig,
      providers: [...appConfig.providers, provideDictionary(loaded)],
    }),
  )
  .catch((error: unknown) => {
    console.error(error);
    // Nothing else could load (offline on the very first visit): a plain, script-free message.
    const message = document.createElement('p');
    message.className = 'boot-error';
    message.textContent = BOOT_ERROR[PAGE_LANGUAGE];
    document.body.replaceChildren(message);
  });
