import type { EN } from '../en';
import type { Translations } from '../translations';

/** German (Deutsch). Guests are addressed formally (Sie). */
export const DE: Translations<typeof EN> = {
  common: {
    skipToContent: 'Zum Inhalt springen',
    loading: 'Wird geladen…',
    nav: {
      label: 'Hauptmenü',
      home: 'Start',
      checkIn: 'Check-in',
      access: 'Zugang',
      guide: 'Gästeinfo',
      help: 'Hilfe',
      actionNeeded: 'Aktion erforderlich',
    },
    language: {
      label: 'Sprache',
    },
    languages: {
      en: 'Englisch',
      sq: 'Albanisch',
    },
    actions: {
      retry: 'Erneut versuchen',
      cancel: 'Abbrechen',
      closeDialog: 'Dialog schließen',
    },
    copy: {
      copy: 'Kopieren',
      copied: 'Kopiert',
      copiedMessage: 'In die Zwischenablage kopiert.',
      failed: 'Kopieren nicht möglich. Halten Sie den Text gedrückt, um ihn selbst zu kopieren.',
    },
    validation: {
      prefix: 'Fehler:',
      required: 'Dieses Feld ist erforderlich.',
      requiredMarker: '(erforderlich)',
      email: 'Geben Sie eine E-Mail-Adresse wie name@beispiel.de ein.',
      minLength_one: 'Verwenden Sie mindestens {count} Zeichen.',
      minLength_other: 'Verwenden Sie mindestens {count} Zeichen.',
      maxLength_one: 'Verwenden Sie höchstens {count} Zeichen.',
      maxLength_other: 'Verwenden Sie höchstens {count} Zeichen.',
      min: 'Geben Sie {min} oder mehr ein.',
      max: 'Geben Sie {max} oder weniger ein.',
      pattern: 'Prüfen Sie das Format dieses Werts.',
      server: 'Dieser Wert wurde nicht akzeptiert. Prüfen Sie ihn und versuchen Sie es erneut.',
      invalid: 'Prüfen Sie diesen Wert.',
      futureDate: 'Dieses Datum darf nicht in der Zukunft liegen.',
    },
    counts: {
      nights_one: '{count} Nacht',
      nights_other: '{count} Nächte',
      adults_one: '{count} Erwachsener',
      adults_other: '{count} Erwachsene',
      children_one: '{count} Kind',
      children_other: '{count} Kinder',
    },
    offline: 'Sie sind offline. Was Sie sehen, ist möglicherweise nicht aktuell.',
    stale:
      'Diese Seite konnte nicht aktualisiert werden. Sie sehen die zuletzt geladenen Informationen.',
    timeZone: 'Alle Zeiten sind Ortszeit der Unterkunft ({zone}).',
    simulated: {
      title: 'Vorführung',
      text: 'Diese Türen sind simuliert, es wird kein echtes Schloss gesteuert.',
      badge: 'Vorführung',
    },
    newTab: '(öffnet in einem neuen Tab)',
    hostLanguage: 'Ihr Gastgeber hat dies auf {language} verfasst.',
  },
  session: {
    opening: {
      title: 'Ihr Aufenthalt wird geöffnet',
      text: 'Einen Moment, wir prüfen Ihren Link…',
    },
    retry: {
      title: 'Ihr Aufenthalt konnte nicht geöffnet werden',
      network:
        'Ihr Telefon scheint offline zu sein oder die Verbindung ist schwach. Prüfen Sie sie und versuchen Sie es dann erneut.',
      rate_limited:
        'Von dieser Verbindung gab es zu viele Versuche. Warten Sie eine Minute und versuchen Sie es dann erneut.',
      server: 'Bei uns ist etwas schiefgelaufen. Versuchen Sie es gleich noch einmal.',
      cookies:
        'Ihr Browser hat die Cookies dieser Seite nicht angenommen, Hapu braucht aber eines, damit Ihr Aufenthalt geöffnet bleibt. Erlauben Sie Cookies für diese Seite und versuchen Sie es dann erneut.',
    },
    problems: {
      link_invalid: {
        title: 'Dieser Link ist ungültig',
        text: 'Prüfen Sie, ob Sie den vollständigen Link Ihres Gastgebers geöffnet haben. Funktioniert er weiterhin nicht, bitten Sie Ihren Gastgeber, ihn erneut zu senden.',
      },
      link_expired: {
        title: 'Dieser Aufenthalt ist beendet',
        text: 'Der Link Ihres Gastgebers gilt bis zum Ende des Aufenthalts. Für eine andere Buchung verwenden Sie bitte den Link, den Sie dafür erhalten haben.',
      },
      link_revoked: {
        title: 'Dieser Link ist nicht mehr aktiv',
        text: 'Ihr Gastgeber hat Ihnen möglicherweise einen neuen geschickt. Suchen Sie in Ihren E-Mails und Nachrichten nach dem neuesten Link.',
      },
      session_ended: {
        title: 'Ihre Sitzung ist abgelaufen',
        text: 'Öffnen Sie den Link Ihres Gastgebers erneut, um fortzufahren.',
      },
      no_session: {
        title: 'Öffnen Sie den Link Ihres Gastgebers',
        text: 'Um Ihren Aufenthalt zu sehen, öffnen Sie den Link, den Ihr Gastgeber Ihnen per E-Mail oder Nachricht geschickt hat.',
      },
      signed_out: {
        title: 'Sie haben sich auf diesem Gerät abgemeldet',
        text: 'Öffnen Sie den Link Ihres Gastgebers, wann immer Sie zurückkehren möchten.',
      },
      cookies_blocked: {
        title: 'Ihr Browser blockiert Cookies',
        text: 'Hapu braucht ein Cookie, damit Ihr Aufenthalt auf diesem Telefon geöffnet bleibt. Erlauben Sie Cookies für diese Seite oder verlassen Sie den privaten Modus, und öffnen Sie dann den Link Ihres Gastgebers erneut.',
      },
    },
    contactHint:
      'Brauchen Sie Hilfe? Wenden Sie sich mit den Angaben aus Ihrer Buchungsbestätigung an Ihren Gastgeber.',
    notFound: {
      title: 'Seite nicht gefunden',
      text: 'Diese Seite gibt es nicht.',
      action: 'Zu Ihrem Aufenthalt',
    },
  },
  home: {
    title: 'Ihr Aufenthalt',
    greeting: 'Willkommen, {name}',
    loadError: 'Ihr Aufenthalt konnte nicht geladen werden',
    stayCard: {
      heading: 'Ihre Buchung',
      dates: 'Dauer',
      checkIn: 'Anreise',
      checkOut: 'Abreise',
      from: 'ab {time}',
      until: 'bis {time}',
      guests: 'Gäste',
      reference: 'Buchungsnummer',
      address: 'Adresse',
      map: 'In Karten öffnen',
    },
    next: {
      heading: 'Nächster Schritt',
      check_in: {
        title: 'Check-in abschließen',
        text: 'Ihr Gastgeber benötigt vor Ihrer Ankunft einige Angaben zu allen Gästen. Das dauert nur wenige Minuten.',
        action: 'Check-in abschließen',
        progress_one: '{done} von {count} Gast fertig',
        progress_other: '{done} von {count} Gästen fertig',
      },
      changes_requested: {
        title: 'Angaben aktualisieren',
        text: 'Ihr Gastgeber bittet Sie, etwas zu ändern, bevor er Ihren Check-in bestätigen kann.',
        action: 'Angaben aktualisieren',
      },
      rejected: {
        title: 'Ihr Gastgeber konnte Ihren Check-in nicht annehmen',
        text: 'Wenden Sie sich an Ihren Gastgeber, um das zu klären.',
        action: 'Gastgeber kontaktieren',
      },
      reviewing: {
        title: 'Ihr Gastgeber prüft Ihre Angaben',
        text: 'Sie müssen gerade nichts tun. Der Zugang zu den Türen erscheint hier, sobald Ihr Gastgeber zustimmt.',
        accessFrom: 'Zugang ab {date} um {time}.',
      },
      open: {
        title: 'Sie können jetzt hinein',
        text: 'Ihre Türen lassen sich mit diesem Telefon öffnen.',
        action: 'Türen öffnen',
      },
      not_yet: {
        title: 'Zugang ab {date} um {time}',
        text: 'Bis dahin erklärt die Anreiseinfo, wie Sie die Unterkunft finden.',
        action: 'Anreiseinfo',
      },
      provisioning: {
        title: 'Ihr Türcode wird vorbereitet',
        text: 'Er ist vor Ihrer Ankunft bereit.',
        action: 'Anreiseinfo',
      },
      unavailable: {
        title: 'Die Türen lassen sich gerade nicht per Telefon öffnen',
        text: 'Die Hinweise Ihres Gastgebers erklären, wie Sie hineinkommen.',
        action: 'Hinweise ansehen',
      },
      ended: {
        title: 'Ihr Zugang ist beendet',
        text: 'Danke, dass Sie bei uns waren.',
      },
      revoked: {
        title: 'Ihr Zugang zu den Türen wurde beendet',
        text: 'Wenden Sie sich an Ihren Gastgeber, wenn Sie noch hineinmüssen.',
        action: 'Gastgeber kontaktieren',
      },
      no_doors: {
        title: 'Ihr Gastgeber lässt Sie hinein',
        text: 'Die Anreiseinfo erklärt, wie Sie hineinkommen.',
        action: 'Anreiseinfo',
      },
      cancelled: {
        title: 'Diese Buchung wurde storniert',
        text: 'Falls das unerwartet ist, wenden Sie sich an Ihren Gastgeber.',
        action: 'Gastgeber kontaktieren',
      },
      departed: {
        title: 'Danke für Ihren Aufenthalt',
        text: 'Wir hoffen, Sie hatten eine schöne Zeit.',
      },
    },
    steps: {
      heading: 'Ihr Fortschritt',
      keys: {
        check_in: 'Online-Check-in',
        approval: 'Prüfung durch den Gastgeber',
        access: 'Zugang zu den Türen',
        stay: 'Ihr Aufenthalt',
        check_out: 'Check-out',
      },
      states: {
        done: 'Erledigt',
        current: 'Jetzt',
        upcoming: 'Folgt',
        blocked: 'Aktion erforderlich',
        skipped: 'Nicht nötig',
      },
    },
    checkOut: {
      title: 'Heute ist Abreise',
      text: 'Bitte verlassen Sie die Unterkunft bis {time}. Der Zugang zu den Türen endet mit dem Check-out.',
      action: 'Hinweise zum Check-out',
    },
    extras: {
      title: 'Zusatzleistungen Ihres Gastgebers',
      text: 'Später Check-out, Transfers und mehr.',
      action: 'Zusatzleistungen ansehen',
    },
  },
  checkIn: {
    title: 'Check-in',
    loadError: 'Ihr Check-in konnte nicht geladen werden',
    intro: {
      all_guests:
        'Ihr Gastgeber benötigt die Angaben aller Gäste. Füllen Sie für jeden Gast ein Formular aus; jedes wird laufend gespeichert.',
      lead_guest:
        'Ihr Gastgeber benötigt nur die Angaben des Hauptgasts. Das Formular wird laufend gespeichert.',
    },
    status: {
      submitted: {
        title: 'Check-in gesendet',
        text: 'Ihr Gastgeber prüft Ihre Angaben. Der Zugang zu den Türen erscheint, sobald er zustimmt.',
      },
      approved: {
        title: 'Check-in bestätigt',
        text: 'Ihr Gastgeber hat Ihren Check-in bestätigt. Sie müssen nichts weiter tun.',
      },
      rejected: {
        title: 'Check-in nicht angenommen',
        text: 'Ihr Gastgeber konnte Ihren Check-in nicht annehmen. Wenden Sie sich an Ihren Gastgeber, um das zu klären.',
      },
      changes_requested: {
        title: 'Ihr Gastgeber bittet um Änderungen',
        text: 'Lesen Sie die Nachricht unten, aktualisieren Sie die Angaben und senden Sie Ihren Check-in erneut.',
      },
      locked: {
        title: 'Der Check-in lässt sich online nicht mehr ändern',
        text: 'Wenden Sie sich an Ihren Gastgeber, wenn etwas geändert werden muss.',
      },
    },
    hostMessage: 'Nachricht Ihres Gastgebers',
    guests: {
      heading: 'Gäste',
      expected: 'Ihre Buchung gilt für {guests}.',
      limit_one: 'Höchstens {count} Gast kann übernachten.',
      limit_other: 'Höchstens {count} Gäste können übernachten.',
      lead: 'Hauptgast',
      adult: 'Erwachsene Person',
      child: 'Kind',
      unnamed: 'Gast {number}',
      ready: 'Fertig',
      notStarted: 'Noch nicht begonnen',
      missing_one: '{count} Angabe fehlt',
      missing_other: '{count} Angaben fehlen',
      photoMissing: 'Foto des Ausweisdokuments fehlt',
      incomplete: 'Angaben fehlen',
      addAdult: 'Erwachsene Person hinzufügen',
      addChild: 'Kind hinzufügen',
      added: 'Gast hinzugefügt. Füllen Sie als Nächstes die Angaben aus.',
      remove: 'Entfernen',
      removeConfirm: {
        title: '{name} aus dem Check-in entfernen?',
        text: 'Die Angaben und Dokumentfotos dieses Gasts werden gelöscht.',
        action: 'Gast entfernen',
      },
      removed: '{name} wurde aus dem Check-in entfernt.',
    },
    progress_one: '{done} von {count} Gast fertig',
    progress_other: '{done} von {count} Gästen fertig',
    continueWith: 'Weiter mit {name}',
    reviewAction: 'Prüfen und senden',
    viewSubmitted: 'Gesendete Angaben ansehen',
    form: {
      title: 'Angaben zu {name}',
      intro: 'Geben Sie die Daten genau so ein, wie sie im Reisedokument stehen.',
      requiredNote: 'Mit * markierte Felder sind erforderlich.',
      save: 'Speichern und weiter',
      saved: 'Angaben gespeichert.',
      notSaved: 'Ihre Änderungen sind noch nicht gespeichert.',
      fix_one: '{count} Feld muss geprüft werden. Sehen Sie sich das markierte Feld an.',
      fix_other: '{count} Felder müssen geprüft werden. Sehen Sie sich die markierten Felder an.',
      back: 'Alle Gäste',
      readOnly: 'Diese Angaben lassen sich online nicht mehr ändern.',
      rejected:
        'Ihr Gastgeber konnte diese Angaben nicht akzeptieren. Korrigieren Sie sie und senden Sie Ihren Check-in dann erneut.',
      notFound: 'Dieser Gast gehört nicht mehr zum Check-in.',
    },
    fields: {
      firstName: 'Vorname(n)',
      lastName: 'Nachname(n)',
      sex: 'Geschlecht',
      dateOfBirth: 'Geburtsdatum',
      placeOfBirth: 'Geburtsort',
      nationality: 'Staatsangehörigkeit',
      documentType: 'Dokumentart',
      documentNumber: 'Dokumentnummer',
      documentIssuingCountry: 'Ausstellungsland',
      documentIssueDate: 'Ausstellungsdatum',
      documentExpiryDate: 'Gültig bis',
      residenceCountry: 'Wohnsitzland',
      residenceCity: 'Wohnort',
      residenceAddress: 'Wohnadresse',
      visaNumber: 'Nummer des Visums oder Aufenthaltstitels',
      visaIssueDate: 'Ausstellungsdatum des Visums oder Aufenthaltstitels',
      entryDate: 'Datum der Einreise ins Land',
      entryPlace: 'Ort der Einreise ins Land',
      email: 'E-Mail',
      phone: 'Telefonnummer',
    },
    hints: {
      firstName: 'Alle Vornamen, wie im Dokument.',
      placeOfBirth: 'Ort, wie im Dokument angegeben.',
      documentNumber: 'Buchstaben und Ziffern genau wie aufgedruckt.',
      visaNumber: 'Nur wenn Sie für die Einreise ein Visum oder einen Aufenthaltstitel brauchten.',
      entryPlace: 'Grenzübergang, Flughafen oder Hafen.',
      residenceAddress: 'Straße und Hausnummer.',
      phone: 'Mit Ländervorwahl, zum Beispiel +49 151 23456789.',
    },
    options: {
      choose: 'Bitte wählen…',
      sex: {
        female: 'Weiblich',
        male: 'Männlich',
        unspecified: 'Unbestimmt (X)',
      },
      documentType: {
        passport: 'Reisepass',
        id_card: 'Personalausweis',
        residence_permit: 'Aufenthaltstitel',
        driving_licence: 'Führerschein',
        other: 'Anderes Dokument',
      },
    },
    documents: {
      heading: 'Fotos des Dokuments',
      required: 'Ihr Gastgeber benötigt ein Foto des Dokuments.',
      optional: 'Freiwillig: Ein Foto hilft Ihrem Gastgeber, die Angaben schneller zu prüfen.',
      tip: 'Legen Sie das Dokument auf eine dunkle Unterlage, vermeiden Sie Spiegelungen und achten Sie darauf, dass alle vier Ecken zu sehen sind.',
      chooseTypeFirst: 'Wählen Sie oben die Dokumentart, um zu sehen, welche Fotos nötig sind.',
      privacy: 'Die Fotos gehen nur an Ihren Gastgeber und werden verschlüsselt gespeichert.',
      sides: {
        front: 'Vorderseite',
        back: 'Rückseite',
        photo_page: 'Seite mit Lichtbild',
      },
      take: 'Foto aufnehmen',
      choose: 'Datei auswählen',
      retake: 'Ersetzen',
      remove: 'Entfernen',
      uploaded: 'Hochgeladen',
      notUploaded: 'Noch kein Foto',
      preparing: 'Foto wird vorbereitet…',
      uploading: 'Wird hochgeladen… {percent} %',
      uploadedMessage: 'Foto hochgeladen: {side}.',
      failed: 'Das Foto konnte nicht hochgeladen werden.',
      tooLarge: 'Diese Datei ist zu groß. Verwenden Sie ein Foto unter {size}.',
      wrongType: 'Verwenden Sie ein Foto im Format JPEG, PNG oder WebP.',
      limit_one: 'Sie können bis zu {count} Foto pro Gast hinzufügen.',
      limit_other: 'Sie können bis zu {count} Fotos pro Gast hinzufügen.',
      preview: 'Vorschau: {side}',
      removeConfirm: {
        title: 'Dieses Foto entfernen?',
        text: 'Das Foto wird aus Ihrem Check-in gelöscht. Danach können Sie ein neues hinzufügen.',
        action: 'Foto entfernen',
      },
    },
    review: {
      title: 'Prüfen und senden',
      readOnlyTitle: 'Gesendete Angaben',
      intro: 'Prüfen Sie die Angaben und senden Sie sie dann an Ihren Gastgeber.',
      edit: 'Bearbeiten',
      notProvided: 'Nicht angegeben',
      photos_one: '{count} Dokumentfoto',
      photos_other: '{count} Dokumentfotos',
      incomplete: 'Bei einigen Gästen fehlen noch Angaben.',
      complete: 'Angaben vervollständigen: {name}',
      privacy: {
        heading: 'Ihre Daten',
        who: 'Wer sie erhält',
        why: 'Wozu sie benötigt werden',
        howLong: 'Wie lange sie gespeichert werden',
      },
      consents: {
        heading: 'Bestätigungen',
        readMore: 'Vollständigen Text lesen',
        mustAccept: 'Setzen Sie dieses Häkchen, um fortzufahren.',
      },
      arrival: {
        label: 'Voraussichtliche Ankunftszeit (freiwillig)',
        hint: 'Hilft Ihrem Gastgeber bei der Planung. Ortszeit der Unterkunft.',
      },
      submit: 'Check-in senden',
      fixGuests: 'Einige Angaben müssen geprüft werden, bevor Sie Ihren Check-in senden können.',
    },
  },
  access: {
    title: 'Zugang',
    loadError: 'Ihre Türen konnten nicht geladen werden',
    intro: 'Die Türen sind in der Reihenfolge aufgeführt, in der Sie zu ihnen gelangen.',
    window: 'Zugang von {from} bis {until}.',
    empty: {
      title: 'Keine Türen zum Öffnen per Telefon',
      text: 'Ihr Gastgeber erklärt Ihnen, wie Sie hineinkommen. Siehe Anreiseinfo.',
      action: 'Anreiseinfo',
    },
    kinds: {
      building_entrance: 'Hauseingang',
      unit_door: 'Wohnungstür',
      gate: 'Tor',
      garage: 'Garage',
      common_area: 'Gemeinschaftsbereich',
      other: 'Tür',
    },
    states: {
      available: {
        label: 'Bereit',
      },
      not_yet_available: {
        label: 'Noch nicht offen',
        text: 'Öffnet am {date} um {time} ({relative}).',
        textNoTime: 'Öffnet zur Check-in-Zeit.',
      },
      awaiting_check_in: {
        label: 'Check-in nötig',
        text: 'Schließen Sie den Online-Check-in ab, um diese Tür freizuschalten.',
        action: 'Check-in abschließen',
      },
      awaiting_approval: {
        label: 'Wartet auf Gastgeber',
        text: 'Ihr Gastgeber prüft Ihren Check-in. Diese Tür wird freigeschaltet, sobald er bestätigt ist.',
      },
      provisioning: {
        label: 'Wird vorbereitet',
        text: 'Ihr Code wird vorbereitet. Er ist vor Ihrer Ankunft bereit.',
      },
      expired: {
        label: 'Zugang beendet',
        text: 'Der Zugang zu dieser Tür ist beendet.',
      },
      revoked: {
        label: 'Zugang beendet',
        text: 'Der Zugang zu dieser Tür wurde beendet. Wenden Sie sich an Ihren Gastgeber, wenn Sie noch hineinmüssen.',
      },
      device_offline: {
        label: 'Nicht verfügbar',
        text: 'Diese Tür lässt sich gerade nicht per Telefon öffnen. Folgen Sie den Hinweisen Ihres Gastgebers oder kontaktieren Sie ihn.',
      },
      unavailable: {
        label: 'Nicht verfügbar',
        text: 'Das Öffnen dieser Tür per Telefon ist gerade nicht möglich. Folgen Sie den Hinweisen Ihres Gastgebers oder kontaktieren Sie ihn.',
      },
    },
    open: {
      action: 'Öffnen',
      sending: 'Befehl wird an die Tür gesendet…',
      succeeded: 'Tür entriegelt. Drücken Sie die Tür jetzt auf.',
      unknown:
        'Wir haben den Befehl gesendet, konnten ihn aber nicht bestätigen. Versuchen Sie es an der Tür. Ist sie noch verschlossen, warten Sie einige Sekunden und versuchen Sie es erneut.',
      failed: 'Die Tür hat sich nicht geöffnet.',
      failedAdvice:
        'Warten Sie einen Moment und versuchen Sie es erneut. Öffnet sie sich immer noch nicht, kontaktieren Sie Ihren Gastgeber.',
      notSent: 'Die Tür wurde nicht geöffnet.',
      retryIn: 'Sie können es in {time} erneut versuchen.',
      simulated: 'Vorführung: Es wurde keine echte Tür geöffnet.',
      verifyFirst:
        'Bestätigen Sie oben den Code aus Ihrer E-Mail, dann können Sie diese Tür öffnen.',
    },
    pin: {
      show: 'Code anzeigen',
      hide: 'Code ausblenden',
      label: 'Türcode',
      validUntil: 'Gültig bis {until}.',
      notReady: 'Ihr Code wird vorbereitet. Er ist vor Ihrer Ankunft bereit.',
    },
    manual: 'Folgen Sie für diese Tür den Hinweisen Ihres Gastgebers.',
    manualVerifyFirst:
      'Bestätigen Sie oben den Code aus Ihrer E-Mail, um zu sehen, wie Sie durch diese Tür hineinkommen.',
    instructions: 'So kommen Sie hinein',
    verification: {
      title: 'Bestätigen Sie, dass Sie es sind',
      text: 'Zum Schutz Ihrer Türen senden wir einen 6-stelligen Code an die E-Mail-Adresse der Buchung.',
      textGuide:
        'Zum Schutz Ihrer Anreiseinformationen senden wir einen 6-stelligen Code an die E-Mail-Adresse der Buchung.',
      willSend: 'Wir senden ihn an {destination}.',
      sentTo: 'Wir haben einen Code an {destination} gesendet. Das kann eine Minute dauern.',
      send: 'Code per E-Mail senden',
      resend: 'Neuen Code senden',
      resendIn: 'Sie können in {time} einen neuen Code anfordern.',
      resendReady: 'Sie können jetzt einen neuen Code anfordern.',
      code: 'Code aus der E-Mail',
      codeHint: '6 Ziffern',
      confirm: 'Bestätigen',
      format: 'Geben Sie die 6 Ziffern aus der E-Mail ein.',
      invalid:
        'Dieser Code stimmt nicht oder ist abgelaufen. Prüfen Sie die neueste E-Mail oder fordern Sie einen neuen Code an.',
      done: 'Danke. Sie können Ihre Türen jetzt öffnen.',
      doneGuide: 'Danke. Die Gästeinfo zeigt jetzt alles, was Ihr Gastgeber teilt.',
      noDestination:
        'Für diese Buchung haben wir keine E-Mail-Adresse. Wenden Sie sich an Ihren Gastgeber, um die Türen zu öffnen.',
    },
    help: {
      summary: 'Tür geht nicht auf?',
      general:
        'Prüfen Sie, ob Sie an der richtigen Tür sind, und versuchen Sie es noch einmal. Drücken oder ziehen Sie die Tür nach dem Entriegeln kräftig: Manche Schlösser brauchen einen Moment.',
    },
  },
  guide: {
    title: 'Gästeinfo',
    loadError: 'Die Gästeinfo konnte nicht geladen werden',
    welcome: 'Willkommen',
    wifi: {
      heading: 'WLAN',
      network: 'Netzwerk',
      password: 'Passwort',
      noPassword: 'Kein Passwort nötig.',
    },
    sections: {
      arrival: 'Anreise',
      wifi: 'WLAN',
      house_rules: 'Hausregeln',
      checkout: 'Check-out',
      recommendations: 'Empfehlungen',
      transport: 'Unterwegs',
      emergency: 'Notfall',
      appliances: 'Geräte',
      parking: 'Parken',
      waste: 'Müll und Recycling',
    },
    hidden:
      'Weitere Informationen erscheinen hier, sobald Ihr Gastgeber Ihren Check-in bestätigt: {sections}.',
    hiddenVerification:
      'Weitere Informationen erscheinen hier, sobald Sie auf der Seite „Zugang“ den Code aus Ihrer E-Mail bestätigt haben: {sections}.',
    hiddenEnded:
      'Ihr Zugang zu den Türen ist beendet, daher wird Folgendes nicht mehr angezeigt: {sections}.',
    hiddenUnavailable:
      'Folgendes konnte gerade nicht geladen werden: {sections}. Versuchen Sie es gleich noch einmal.',
    hiddenOther: 'Folgendes wird im Moment nicht angezeigt: {sections}.',
    verifyAction: 'Code bestätigen',
    recommendations: {
      heading: 'Empfehlungen',
      categories: {
        food: 'Essen',
        drinks: 'Getränke',
        sight: 'Sehenswürdigkeiten',
        beach: 'Strände',
        shopping: 'Einkaufen',
        health: 'Gesundheit',
        transport: 'Verkehr',
        other: 'Sonstiges',
      },
      website: 'Website',
      map: 'In Karten öffnen',
    },
    empty: {
      title: 'Noch keine Gästeinfo',
      text: 'Ihr Gastgeber hat für diese Unterkunft noch keine Gästeinfo angelegt. Wenden Sie sich bei Fragen an Ihren Gastgeber.',
    },
  },
  services: {
    title: 'Zusatzleistungen',
    intro:
      'Zusatzleistungen Ihres Gastgebers. Sie bezahlen direkt beim Gastgeber: Hapu nimmt keine Zahlungen entgegen.',
    loadError: 'Die Zusatzleistungen konnten nicht geladen werden',
    empty: {
      title: 'Keine Zusatzleistungen',
      text: 'Ihr Gastgeber bietet für diesen Aufenthalt keine Zusatzleistungen an.',
    },
    pricing: {
      free: 'Kostenlos',
      fixed: '{price}',
      per_night: '{price} pro Nacht',
      per_person: '{price} pro Person',
      on_request: 'Preis auf Anfrage',
    },
    request: {
      open: 'Anfragen',
      quantity: 'Anzahl',
      date: 'Datum',
      note: 'Nachricht an Ihren Gastgeber (freiwillig)',
      noteCount: '{count} von {max} Zeichen',
      submit: 'Anfrage senden',
      sent: 'Anfrage gesendet. Ihr Gastgeber bestätigt sie.',
    },
    requests: {
      heading: 'Ihre Anfragen',
      quantity: 'Anzahl: {count}',
      date: 'Datum: {date}',
      statuses: {
        requested: 'Wartet auf Gastgeber',
        confirmed: 'Bestätigt',
        declined: 'Abgelehnt',
        cancelled: 'Storniert',
      },
    },
  },
  help: {
    title: 'Hilfe',
    host: {
      heading: 'Ihr Gastgeber',
      call: 'Anrufen',
      whatsapp: 'WhatsApp',
      email: 'E-Mail',
      availability: 'In der Regel erreichbar: {hours}',
      none: 'Ihr Gastgeber hat hier keine Kontaktdaten hinterlegt. Verwenden Sie die Angaben aus Ihrer Buchungsbestätigung.',
    },
    emergency: {
      heading: 'Notfall',
      text: 'Rufen Sie im Notfall zuerst diese Nummer an.',
      call: '{number} anrufen',
    },
    property: {
      heading: 'Adresse',
    },
    reference: {
      label: 'Buchungsnummer',
      text: 'Nennen Sie sie, wenn Sie Ihren Gastgeber kontaktieren.',
    },
    door: {
      heading: 'Tür geht nicht auf?',
      text: 'Versuchen Sie es noch einmal und folgen Sie den Hinweisen auf der Seite Zugang. Kommen Sie weiterhin nicht hinein, kontaktieren Sie Ihren Gastgeber.',
      action: 'Zum Zugang',
    },
    privacy: {
      heading: 'Ihre Daten',
      notice: 'Datenschutzhinweise Ihres Gastgebers lesen',
      device:
        'Auf diesem Telefon speichert Hapu nur Ihre Sprachauswahl. Ihre Angaben gehen an Ihren Gastgeber und werden nicht in diesem Browser gespeichert.',
      loadError: 'Die Datenschutzinformationen konnten nicht geladen werden',
    },
    signOut: {
      heading: 'Dieses Gerät',
      text: 'Wenn Sie sich abmelden, wird Ihr Aufenthalt aus diesem Browser entfernt. Ihr Check-in bleibt bei Ihrem Gastgeber, und mit dessen Link kommen Sie jederzeit zurück.',
      action: 'Auf diesem Gerät abmelden',
      confirm: {
        title: 'Auf diesem Gerät abmelden?',
        text: 'Um zurückzukehren, brauchen Sie den Link Ihres Gastgebers.',
        action: 'Abmelden',
      },
    },
  },
  errors: {
    network:
      'Keine Verbindung möglich. Prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.',
    server: 'Bei uns ist etwas schiefgelaufen. Versuchen Sie es gleich noch einmal.',
    generic: 'Das hat nicht funktioniert. Versuchen Sie es erneut.',
    rateLimited:
      'Es gab zu viele Versuche. Warten Sie eine Minute und versuchen Sie es dann erneut.',
    notFound:
      'Das ist nicht mehr verfügbar. Laden Sie die Seite neu, um die aktuellen Informationen zu sehen.',
    conflict:
      'Inzwischen hat sich etwas geändert. Laden Sie die Seite neu und versuchen Sie es erneut.',
    forbidden: 'Das ist für Ihre Buchung nicht verfügbar.',
    reload: 'Diese Seite muss aktualisiert werden. Laden Sie sie neu und versuchen Sie es erneut.',
    validation: 'Einige Angaben müssen geprüft werden.',
    payloadTooLarge: 'Diese Datei ist zu groß.',
    unsupportedMediaType: 'Dieser Dateityp wird nicht akzeptiert.',
    checkInClosed:
      'Der Check-in lässt sich online nicht mehr ändern. Wenden Sie sich an Ihren Gastgeber.',
    checkInIncomplete: 'Bei einigen Gästen fehlen noch Angaben.',
    consentRequired: 'Bitte setzen Sie die erforderlichen Häkchen.',
    documentRejected:
      'Dieses Foto ist nicht verwendbar. Machen Sie ein schärferes Foto ohne Spiegelungen und versuchen Sie es erneut.',
    verificationInvalid:
      'Dieser Code stimmt nicht oder ist abgelaufen. Prüfen Sie die neueste E-Mail oder fordern Sie einen neuen Code an.',
    verificationRequired: 'Bestätigen Sie zuerst den Code aus Ihrer E-Mail.',
    verificationLocked:
      'Mit diesem Link wurden zu viele falsche Codes eingegeben. Bitten Sie Ihren Gastgeber um einen neuen Link.',
    accessNotAvailable:
      'Diese Tür lässt sich nicht per Telefon öffnen. Folgen Sie den Hinweisen Ihres Gastgebers.',
    accessNotYetActive: 'Diese Tür öffnet noch nicht. Sehen Sie nach, ab wann sie öffnet.',
    accessEnded: 'Der Zugang zu dieser Tür ist beendet.',
    checkInRequired: 'Schließen Sie zuerst den Online-Check-in ab.',
    approvalRequired: 'Ihr Gastgeber hat Ihren Check-in noch nicht bestätigt.',
    deviceOffline:
      'Das Schloss ist gerade nicht verbunden und lässt sich daher nicht per Telefon öffnen. Folgen Sie den Hinweisen Ihres Gastgebers oder kontaktieren Sie ihn.',
    deviceBusy:
      'Das Schloss ist gerade beschäftigt. Warten Sie einige Sekunden und versuchen Sie es erneut.',
    unlockRateLimited:
      'Sie haben es sehr oft versucht. Warten Sie einige Minuten, bevor Sie es erneut versuchen, oder kontaktieren Sie Ihren Gastgeber.',
  },
};
