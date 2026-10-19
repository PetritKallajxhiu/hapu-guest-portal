import type { EN } from '../en';
import type { Translations } from '../translations';

/**
 * French (français). Guests are addressed with "vous"; typography follows
 * French usage (narrow no-break space before ? ! : and %, typographic
 * apostrophe).
 */
export const FR: Translations<typeof EN> = {
  common: {
    skipToContent: 'Aller au contenu',
    loading: 'Chargement…',
    nav: {
      label: 'Principale',
      home: 'Accueil',
      checkIn: 'Enregistrement',
      access: 'Accès',
      guide: 'Guide',
      help: 'Aide',
      actionNeeded: 'action requise',
    },
    language: {
      label: 'Langue',
    },
    languages: {
      en: 'anglais',
      sq: 'albanais',
    },
    actions: {
      retry: 'Réessayer',
      cancel: 'Annuler',
      closeDialog: 'Fermer la fenêtre',
    },
    copy: {
      copy: 'Copier',
      copied: 'Copié',
      copiedMessage: 'Copié dans le presse-papiers.',
      failed: 'Impossible de copier. Appuyez longuement sur le texte pour le copier vous-même.',
    },
    validation: {
      prefix: 'Erreur\u202f:',
      required: 'Ce champ est obligatoire.',
      requiredMarker: '(obligatoire)',
      email: 'Saisissez une adresse e-mail comme nom@exemple.fr.',
      minLength_one: 'Utilisez au moins {count} caractère.',
      minLength_other: 'Utilisez au moins {count} caractères.',
      maxLength_one: 'Utilisez {count} caractère au maximum.',
      maxLength_other: 'Utilisez {count} caractères au maximum.',
      min: 'Saisissez {min} ou plus.',
      max: 'Saisissez {max} ou moins.',
      pattern: 'Vérifiez le format de cette valeur.',
      server: 'Cette valeur n’a pas été acceptée. Vérifiez-la et réessayez.',
      invalid: 'Vérifiez cette valeur.',
      futureDate: 'Cette date ne peut pas être dans le futur.',
    },
    counts: {
      nights_one: '{count} nuit',
      nights_other: '{count} nuits',
      adults_one: '{count} adulte',
      adults_other: '{count} adultes',
      children_one: '{count} enfant',
      children_other: '{count} enfants',
    },
    offline: 'Vous êtes hors ligne. Ce que vous voyez n’est peut-être plus à jour.',
    stale: 'Impossible d’actualiser cette page. Vous voyez les dernières informations chargées.',
    timeZone: 'Les horaires sont à l’heure locale du logement ({zone}).',
    simulated: {
      title: 'Démonstration',
      text: 'Ces portes sont simulées et aucune vraie serrure n’est commandée.',
      badge: 'Démonstration',
    },
    newTab: '(s’ouvre dans un nouvel onglet)',
    hostLanguage: 'Votre hôte a rédigé ce texte en {language}.',
  },
  session: {
    opening: {
      title: 'Ouverture de votre séjour',
      text: 'Un instant, nous vérifions votre lien…',
    },
    retry: {
      title: 'Impossible d’ouvrir votre séjour',
      network:
        'Votre téléphone semble hors ligne ou la connexion est faible. Vérifiez-la, puis réessayez.',
      rate_limited:
        'Trop de tentatives depuis cette connexion. Patientez une minute, puis réessayez.',
      server: 'Un problème est survenu de notre côté. Réessayez dans un instant.',
      cookies:
        'Votre navigateur n’a pas accepté les cookies de ce site, et Hapu en a besoin d’un pour garder votre séjour ouvert. Autorisez les cookies pour ce site, puis réessayez.',
    },
    problems: {
      link_invalid: {
        title: 'Ce lien n’est pas valide',
        text: 'Vérifiez que vous avez ouvert le lien complet envoyé par votre hôte. S’il ne fonctionne toujours pas, demandez à votre hôte de le renvoyer.',
      },
      link_expired: {
        title: 'Ce séjour est terminé',
        text: 'Le lien de votre hôte fonctionne jusqu’à la fin du séjour. Pour une autre réservation, utilisez le lien envoyé pour celle-ci.',
      },
      link_revoked: {
        title: 'Ce lien n’est plus actif',
        text: 'Votre hôte vous a peut-être envoyé un nouveau lien. Consultez vos e-mails et vos messages pour trouver le plus récent.',
      },
      session_ended: {
        title: 'Votre session a expiré',
        text: 'Ouvrez à nouveau le lien de votre hôte pour continuer.',
      },
      no_session: {
        title: 'Ouvrez le lien de votre hôte',
        text: 'Pour voir votre séjour, ouvrez le lien que votre hôte vous a envoyé par e-mail ou par message.',
      },
      signed_out: {
        title: 'Déconnexion effectuée sur cet appareil',
        text: 'Ouvrez le lien de votre hôte quand vous voulez revenir.',
      },
      cookies_blocked: {
        title: 'Votre navigateur bloque les cookies',
        text: 'Hapu a besoin d’un cookie pour garder votre séjour ouvert sur ce téléphone. Autorisez les cookies pour ce site ou quittez la navigation privée, puis rouvrez le lien de votre hôte.',
      },
    },
    contactHint:
      'Besoin d’aide\u202f? Contactez votre hôte avec les coordonnées figurant dans votre confirmation de réservation.',
    notFound: {
      title: 'Page introuvable',
      text: 'Cette page n’existe pas.',
      action: 'Aller à votre séjour',
    },
  },
  home: {
    title: 'Votre séjour',
    greeting: 'Bienvenue, {name}',
    loadError: 'Impossible de charger votre séjour',
    stayCard: {
      heading: 'Votre réservation',
      dates: 'Durée',
      checkIn: 'Arrivée',
      checkOut: 'Départ',
      from: 'à partir de {time}',
      until: 'avant {time}',
      guests: 'Voyageurs',
      reference: 'Référence de réservation',
      address: 'Adresse',
      map: 'Voir sur la carte',
    },
    next: {
      heading: 'Prochaine étape',
      check_in: {
        title: 'Terminez l’enregistrement',
        text: 'Votre hôte a besoin de quelques informations sur chaque voyageur avant votre arrivée. Cela ne prend que quelques minutes.',
        action: 'Terminer l’enregistrement',
        progress_one: 'Voyageur prêt\u202f: {done} sur {count}',
        progress_other: 'Voyageurs prêts\u202f: {done} sur {count}',
      },
      changes_requested: {
        title: 'Mettez à jour vos informations',
        text: 'Votre hôte vous demande de modifier quelque chose avant de pouvoir valider votre enregistrement.',
        action: 'Mettre à jour',
      },
      rejected: {
        title: 'Votre hôte n’a pas pu accepter votre enregistrement',
        text: 'Contactez votre hôte pour régler la situation.',
        action: 'Contacter votre hôte',
      },
      reviewing: {
        title: 'Votre hôte vérifie vos informations',
        text: 'Vous n’avez rien à faire pour l’instant. L’accès aux portes apparaîtra ici dès que votre hôte l’aura validé.',
        accessFrom: 'Accès à partir du {date} à {time}.',
      },
      open: {
        title: 'Vous pouvez entrer',
        text: 'Vos portes peuvent être ouvertes depuis ce téléphone.',
        action: 'Ouvrir les portes',
      },
      not_yet: {
        title: 'Accès à partir du {date} à {time}',
        text: 'D’ici là, le guide d’arrivée explique comment trouver le logement.',
        action: 'Guide d’arrivée',
      },
      provisioning: {
        title: 'Votre code de porte est en préparation',
        text: 'Il sera prêt avant votre arrivée.',
        action: 'Guide d’arrivée',
      },
      unavailable: {
        title: 'Les portes ne peuvent pas être ouvertes depuis votre téléphone pour le moment',
        text: 'Les instructions de votre hôte expliquent comment entrer.',
        action: 'Voir les instructions',
      },
      ended: {
        title: 'Votre accès est terminé',
        text: 'Merci d’avoir séjourné chez nous.',
      },
      revoked: {
        title: 'Votre accès aux portes a été arrêté',
        text: 'Contactez votre hôte si vous devez encore entrer.',
        action: 'Contacter votre hôte',
      },
      no_doors: {
        title: 'Votre hôte vous accueillera',
        text: 'Le guide d’arrivée explique comment entrer.',
        action: 'Guide d’arrivée',
      },
      cancelled: {
        title: 'Cette réservation a été annulée',
        text: 'Si c’est inattendu, contactez votre hôte.',
        action: 'Contacter votre hôte',
      },
      departed: {
        title: 'Merci pour votre séjour',
        text: 'Nous espérons que vous avez passé un excellent moment.',
      },
    },
    steps: {
      heading: 'Votre progression',
      keys: {
        check_in: 'Enregistrement en ligne',
        approval: 'Vérification par l’hôte',
        access: 'Accès aux portes',
        stay: 'Votre séjour',
        check_out: 'Départ',
      },
      states: {
        done: 'Terminé',
        current: 'En cours',
        upcoming: 'À venir',
        blocked: 'Action requise',
        skipped: 'Non nécessaire',
      },
    },
    checkOut: {
      title: 'Départ aujourd’hui',
      text: 'Merci de libérer le logement avant {time}. L’accès aux portes prend fin au départ.',
      action: 'Instructions de départ',
    },
    extras: {
      title: 'Services de votre hôte',
      text: 'Départ tardif, transferts et plus encore.',
      action: 'Voir les services',
    },
  },
  checkIn: {
    title: 'Enregistrement',
    loadError: 'Impossible de charger votre enregistrement',
    intro: {
      all_guests:
        'Votre hôte a besoin des informations de chaque voyageur. Remplissez un formulaire par voyageur\u202f; chacun est enregistré au fur et à mesure.',
      lead_guest:
        'Votre hôte n’a besoin que des informations du voyageur principal. Le formulaire est enregistré au fur et à mesure.',
    },
    status: {
      submitted: {
        title: 'Enregistrement envoyé',
        text: 'Votre hôte vérifie vos informations. L’accès aux portes apparaîtra dès qu’il les aura validées.',
      },
      approved: {
        title: 'Enregistrement validé',
        text: 'Votre hôte a validé votre enregistrement. Vous n’avez plus rien à faire.',
      },
      rejected: {
        title: 'Enregistrement refusé',
        text: 'Votre hôte n’a pas pu accepter votre enregistrement. Contactez votre hôte pour régler la situation.',
      },
      changes_requested: {
        title: 'Votre hôte demande des modifications',
        text: 'Lisez le message ci-dessous, mettez à jour les informations et envoyez à nouveau votre enregistrement.',
      },
      locked: {
        title: 'L’enregistrement ne peut plus être modifié en ligne',
        text: 'Contactez votre hôte si quelque chose doit être changé.',
      },
    },
    hostMessage: 'Message de votre hôte',
    guests: {
      heading: 'Voyageurs',
      expected: 'Votre réservation est pour {guests}.',
      limit_one: 'Jusqu’à {count} voyageur peut séjourner.',
      limit_other: 'Jusqu’à {count} voyageurs peuvent séjourner.',
      lead: 'Voyageur principal',
      adult: 'Adulte',
      child: 'Enfant',
      unnamed: 'Voyageur {number}',
      ready: 'Terminé',
      notStarted: 'Pas commencé',
      missing_one: '{count} information manquante',
      missing_other: '{count} informations manquantes',
      photoMissing: 'Photo du document manquante',
      incomplete: 'Informations manquantes',
      addAdult: 'Ajouter un adulte',
      addChild: 'Ajouter un enfant',
      added: 'Voyageur ajouté. Remplissez maintenant ses informations.',
      remove: 'Retirer',
      removeConfirm: {
        title: 'Retirer {name} de l’enregistrement\u202f?',
        text: 'Ses informations et les photos de son document seront supprimées.',
        action: 'Retirer le voyageur',
      },
      removed: 'Retiré de l’enregistrement\u202f: {name}.',
    },
    progress_one: 'Voyageur prêt\u202f: {done} sur {count}',
    progress_other: 'Voyageurs prêts\u202f: {done} sur {count}',
    continueWith: 'Continuer avec {name}',
    reviewAction: 'Vérifier et envoyer',
    viewSubmitted: 'Voir les informations envoyées',
    form: {
      title: 'Informations\u202f: {name}',
      intro: 'Saisissez les informations exactement comme sur le document de voyage.',
      requiredNote: 'Les champs marqués d’un * sont obligatoires.',
      save: 'Enregistrer et continuer',
      saved: 'Informations enregistrées.',
      notSaved: 'Vos modifications ne sont pas encore enregistrées.',
      fix_one: '{count} champ est à vérifier. Regardez le champ signalé.',
      fix_other: '{count} champs sont à vérifier. Regardez les champs signalés.',
      back: 'Tous les voyageurs',
      readOnly: 'Ces informations ne peuvent plus être modifiées en ligne.',
      rejected:
        'Votre hôte n’a pas pu accepter ces informations. Corrigez-les, puis envoyez à nouveau votre enregistrement.',
      notFound: 'Ce voyageur ne fait plus partie de l’enregistrement.',
    },
    fields: {
      firstName: 'Prénom(s)',
      lastName: 'Nom(s) de famille',
      sex: 'Sexe',
      dateOfBirth: 'Date de naissance',
      placeOfBirth: 'Lieu de naissance',
      nationality: 'Nationalité',
      documentType: 'Type de document',
      documentNumber: 'Numéro du document',
      documentIssuingCountry: 'Pays de délivrance',
      documentIssueDate: 'Date de délivrance',
      documentExpiryDate: 'Date d’expiration',
      residenceCountry: 'Pays de résidence',
      residenceCity: 'Ville de résidence',
      residenceAddress: 'Adresse de résidence',
      visaNumber: 'Numéro du visa ou du titre de séjour',
      visaIssueDate: 'Date de délivrance du visa ou du titre de séjour',
      entryDate: 'Date d’entrée dans le pays',
      entryPlace: 'Lieu d’entrée dans le pays',
      email: 'E-mail',
      phone: 'Numéro de téléphone',
    },
    hints: {
      firstName: 'Tous les prénoms, comme sur le document.',
      placeOfBirth: 'Ville ou commune, comme sur le document.',
      documentNumber: 'Lettres et chiffres exactement comme imprimés.',
      visaNumber: 'Uniquement si un visa ou un titre de séjour vous a été nécessaire pour entrer.',
      entryPlace: 'Poste-frontière, aéroport ou port.',
      residenceAddress: 'Rue et numéro.',
      phone: 'Avec l’indicatif du pays, par exemple +33 6 12 34 56 78.',
    },
    options: {
      choose: 'Choisissez…',
      sex: {
        female: 'Féminin',
        male: 'Masculin',
        unspecified: 'Non spécifié (X)',
      },
      documentType: {
        passport: 'Passeport',
        id_card: 'Carte d’identité',
        residence_permit: 'Titre de séjour',
        driving_licence: 'Permis de conduire',
        other: 'Autre document',
      },
    },
    documents: {
      heading: 'Photos du document',
      required: 'Votre hôte a besoin d’une photo du document.',
      optional:
        'Facultatif\u202f: une photo aide votre hôte à vérifier les informations plus vite.',
      tip: 'Posez le document sur une surface sombre, évitez les reflets et gardez les quatre coins dans le cadre.',
      chooseTypeFirst:
        'Choisissez le type de document ci-dessus pour voir quelles photos sont nécessaires.',
      privacy: 'Les photos ne sont envoyées qu’à votre hôte et sont conservées chiffrées.',
      sides: {
        front: 'Recto',
        back: 'Verso',
        photo_page: 'Page avec photo',
      },
      take: 'Prendre une photo',
      choose: 'Choisir un fichier',
      retake: 'Remplacer',
      remove: 'Retirer',
      uploaded: 'Envoyée',
      notUploaded: 'Pas encore de photo',
      preparing: 'Préparation de la photo…',
      uploading: 'Envoi… {percent}\u202f%',
      uploadedMessage: 'Photo envoyée\u202f: {side}.',
      failed: 'La photo n’a pas pu être envoyée.',
      tooLarge: 'Ce fichier est trop volumineux. Utilisez une photo de moins de {size}.',
      wrongType: 'Utilisez une photo au format JPEG, PNG ou WebP.',
      limit_one: 'Vous pouvez ajouter jusqu’à {count} photo par voyageur.',
      limit_other: 'Vous pouvez ajouter jusqu’à {count} photos par voyageur.',
      preview: 'Aperçu\u202f: {side}',
      removeConfirm: {
        title: 'Retirer cette photo\u202f?',
        text: 'La photo est supprimée de votre enregistrement. Vous pourrez en ajouter une nouvelle ensuite.',
        action: 'Retirer la photo',
      },
    },
    review: {
      title: 'Vérifier et envoyer',
      readOnlyTitle: 'Informations envoyées',
      intro: 'Vérifiez les informations, puis envoyez-les à votre hôte.',
      edit: 'Modifier',
      notProvided: 'Non renseigné',
      photos_one: '{count} photo du document',
      photos_other: '{count} photos du document',
      incomplete: 'Il manque encore des informations pour certains voyageurs.',
      complete: 'Compléter\u202f: {name}',
      privacy: {
        heading: 'Vos données',
        who: 'Qui les reçoit',
        why: 'Pourquoi elles sont nécessaires',
        howLong: 'Combien de temps elles sont conservées',
      },
      consents: {
        heading: 'Confirmations',
        readMore: 'Lire le texte complet',
        mustAccept: 'Cochez cette case pour continuer.',
      },
      arrival: {
        label: 'Heure d’arrivée prévue (facultatif)',
        hint: 'Aide votre hôte à s’organiser. Heure locale du logement.',
      },
      submit: 'Envoyer l’enregistrement',
      fixGuests:
        'Certaines informations sont à vérifier avant de pouvoir envoyer votre enregistrement.',
    },
  },
  access: {
    title: 'Accès',
    loadError: 'Impossible de charger vos portes',
    intro: 'Les portes sont listées dans l’ordre où vous les rencontrerez.',
    window: 'Accès du {from} au {until}.',
    empty: {
      title: 'Aucune porte à ouvrir depuis votre téléphone',
      text: 'Votre hôte vous expliquera comment entrer. Consultez le guide d’arrivée.',
      action: 'Guide d’arrivée',
    },
    kinds: {
      building_entrance: 'Entrée de l’immeuble',
      unit_door: 'Porte de l’appartement',
      gate: 'Portail',
      garage: 'Garage',
      common_area: 'Espace commun',
      other: 'Porte',
    },
    states: {
      available: {
        label: 'Prête',
      },
      not_yet_available: {
        label: 'Pas encore ouverte',
        text: 'Ouverture le {date} à {time} ({relative}).',
        textNoTime: 'Ouverture à l’heure d’arrivée.',
      },
      awaiting_check_in: {
        label: 'Enregistrement requis',
        text: 'Terminez l’enregistrement en ligne pour débloquer cette porte.',
        action: 'Terminer l’enregistrement',
      },
      awaiting_approval: {
        label: 'En attente de l’hôte',
        text: 'Votre hôte vérifie votre enregistrement. Cette porte sera débloquée dès qu’il sera validé.',
      },
      provisioning: {
        label: 'En préparation',
        text: 'Votre code est en préparation. Il sera prêt avant votre arrivée.',
      },
      expired: {
        label: 'Accès terminé',
        text: 'L’accès à cette porte est terminé.',
      },
      revoked: {
        label: 'Accès terminé',
        text: 'L’accès à cette porte a été arrêté. Contactez votre hôte si vous devez encore entrer.',
      },
      device_offline: {
        label: 'Indisponible',
        text: 'Cette porte ne peut pas être ouverte depuis votre téléphone pour le moment. Suivez les instructions de votre hôte ou contactez-le.',
      },
      unavailable: {
        label: 'Indisponible',
        text: 'L’ouverture de cette porte depuis votre téléphone n’est pas possible pour le moment. Suivez les instructions de votre hôte ou contactez-le.',
      },
    },
    open: {
      action: 'Ouvrir',
      sending: 'Envoi de la commande à la porte…',
      succeeded: 'Porte déverrouillée. Poussez la porte maintenant.',
      unknown:
        'Nous avons envoyé la commande, mais nous n’avons pas pu la confirmer. Essayez la porte. Si elle est toujours fermée, patientez quelques secondes et réessayez.',
      failed: 'La porte ne s’est pas ouverte.',
      failedAdvice:
        'Patientez un instant et réessayez. Si elle ne s’ouvre toujours pas, contactez votre hôte.',
      notSent: 'La porte n’a pas été ouverte.',
      retryIn: 'Vous pourrez réessayer dans {time}.',
      simulated: 'Démonstration\u202f: aucune vraie porte n’a été ouverte.',
      verifyFirst:
        'Confirmez d’abord le code reçu par e-mail ci-dessus, puis vous pourrez ouvrir cette porte.',
    },
    pin: {
      show: 'Afficher le code',
      hide: 'Masquer le code',
      label: 'Code de la porte',
      validUntil: 'Valable jusqu’au {until}.',
      notReady: 'Votre code est en préparation. Il sera prêt avant votre arrivée.',
    },
    manual: 'Suivez les instructions de votre hôte pour cette porte.',
    manualVerifyFirst:
      'Confirmez d’abord le code reçu par e-mail ci-dessus pour voir comment entrer par cette porte.',
    instructions: 'Comment entrer',
    verification: {
      title: 'Confirmez votre identité',
      text: 'Pour protéger vos portes, nous envoyons un code à 6 chiffres à l’adresse e-mail de la réservation.',
      textGuide:
        'Pour protéger vos informations d’arrivée, nous envoyons un code à 6 chiffres à l’adresse e-mail de la réservation.',
      willSend: 'Nous l’enverrons à {destination}.',
      sentTo: 'Nous avons envoyé un code à {destination}. Il peut mettre une minute à arriver.',
      send: 'M’envoyer un code par e-mail',
      resend: 'Envoyer un nouveau code',
      resendIn: 'Vous pourrez demander un nouveau code dans {time}.',
      resendReady: 'Vous pouvez maintenant demander un nouveau code.',
      code: 'Code reçu par e-mail',
      codeHint: '6 chiffres',
      confirm: 'Confirmer',
      format: 'Saisissez les 6 chiffres de l’e-mail.',
      invalid:
        'Ce code est incorrect ou a expiré. Consultez le dernier e-mail ou demandez un nouveau code.',
      done: 'Merci. Vous pouvez maintenant ouvrir vos portes.',
      doneGuide: 'Merci. Le guide affiche maintenant tout ce que votre hôte a partagé.',
      noDestination:
        'Nous n’avons pas d’adresse e-mail pour cette réservation. Contactez votre hôte pour ouvrir les portes.',
    },
    help: {
      summary: 'La porte ne s’ouvre pas\u202f?',
      general:
        'Vérifiez que vous êtes devant la bonne porte, puis réessayez une fois. Après le déverrouillage, poussez ou tirez la porte fermement\u202f: certaines serrures ont besoin d’un instant.',
    },
  },
  guide: {
    title: 'Guide',
    loadError: 'Impossible de charger le guide',
    welcome: 'Bienvenue',
    wifi: {
      heading: 'Wi-Fi',
      network: 'Réseau',
      password: 'Mot de passe',
      noPassword: 'Aucun mot de passe nécessaire.',
    },
    sections: {
      arrival: 'Arrivée',
      wifi: 'Wi-Fi',
      house_rules: 'Règlement intérieur',
      checkout: 'Départ',
      recommendations: 'Recommandations',
      transport: 'Se déplacer',
      emergency: 'Urgences',
      appliances: 'Équipements',
      parking: 'Stationnement',
      waste: 'Déchets et recyclage',
    },
    hidden:
      'D’autres informations apparaîtront ici dès que votre hôte aura validé votre enregistrement\u202f: {sections}.',
    hiddenVerification:
      'D’autres informations apparaîtront ici dès que vous aurez confirmé le code reçu par e-mail sur la page Accès\u202f: {sections}.',
    hiddenEnded:
      'Votre accès aux portes est terminé, ces informations ne sont donc plus affichées\u202f: {sections}.',
    hiddenUnavailable:
      'Ces informations n’ont pas pu être chargées pour le moment\u202f: {sections}. Réessayez dans un instant.',
    hiddenOther: 'Ces informations ne sont pas affichées pour le moment\u202f: {sections}.',
    verifyAction: 'Confirmer le code',
    recommendations: {
      heading: 'Recommandations',
      categories: {
        food: 'Restaurants',
        drinks: 'Boissons',
        sight: 'À visiter',
        beach: 'Plages',
        shopping: 'Shopping',
        health: 'Santé',
        transport: 'Transports',
        other: 'Autres',
      },
      website: 'Site web',
      map: 'Voir sur la carte',
    },
    empty: {
      title: 'Pas encore de guide',
      text: 'Votre hôte n’a pas encore ajouté de guide pour ce logement. Contactez votre hôte pour toute question.',
    },
  },
  services: {
    title: 'Services',
    intro:
      'Services proposés par votre hôte. Vous payez directement votre hôte\u202f: Hapu ne prend aucun paiement.',
    loadError: 'Impossible de charger les services',
    empty: {
      title: 'Aucun service proposé',
      text: 'Votre hôte ne propose pas de services pour ce séjour.',
    },
    pricing: {
      free: 'Gratuit',
      fixed: '{price}',
      per_night: '{price} par nuit',
      per_person: '{price} par personne',
      on_request: 'Prix sur demande',
    },
    request: {
      open: 'Demander',
      quantity: 'Quantité',
      date: 'Date',
      note: 'Message pour votre hôte (facultatif)',
      noteCount: '{count} caractères sur {max}',
      submit: 'Envoyer la demande',
      sent: 'Demande envoyée. Votre hôte la confirmera.',
    },
    requests: {
      heading: 'Vos demandes',
      quantity: 'Quantité\u202f: {count}',
      date: 'Date\u202f: {date}',
      statuses: {
        requested: 'En attente de l’hôte',
        confirmed: 'Confirmée',
        declined: 'Refusée',
        cancelled: 'Annulée',
      },
    },
  },
  help: {
    title: 'Aide',
    host: {
      heading: 'Votre hôte',
      call: 'Appeler',
      whatsapp: 'WhatsApp',
      email: 'E-mail',
      availability: 'Disponible en général\u202f: {hours}',
      none: 'Votre hôte n’a pas indiqué de coordonnées ici. Utilisez celles de votre confirmation de réservation.',
    },
    emergency: {
      heading: 'Urgences',
      text: 'En cas d’urgence, appelez d’abord ce numéro.',
      call: 'Appeler le {number}',
    },
    property: {
      heading: 'Adresse',
    },
    reference: {
      label: 'Référence de réservation',
      text: 'Indiquez-la lorsque vous contactez votre hôte.',
    },
    door: {
      heading: 'La porte ne s’ouvre pas\u202f?',
      text: 'Réessayez une fois et suivez les instructions de la page Accès. Si vous ne pouvez toujours pas entrer, contactez votre hôte.',
      action: 'Aller à Accès',
    },
    privacy: {
      heading: 'Vos données',
      notice: 'Lire la politique de confidentialité de votre hôte',
      device:
        'Sur ce téléphone, Hapu ne conserve que votre choix de langue. Vos informations sont transmises à votre hôte et ne sont pas enregistrées dans ce navigateur.',
      loadError: 'Impossible de charger les informations sur la confidentialité',
    },
    signOut: {
      heading: 'Cet appareil',
      text: 'La déconnexion retire votre séjour de ce navigateur. Votre enregistrement reste chez votre hôte, et son lien vous permet de revenir.',
      action: 'Se déconnecter de cet appareil',
      confirm: {
        title: 'Se déconnecter de cet appareil\u202f?',
        text: 'Vous aurez besoin du lien de votre hôte pour revenir.',
        action: 'Se déconnecter',
      },
    },
  },
  errors: {
    network: 'Connexion impossible. Vérifiez votre connexion Internet et réessayez.',
    server: 'Un problème est survenu de notre côté. Réessayez dans un instant.',
    generic: 'Cela n’a pas fonctionné. Réessayez.',
    rateLimited: 'Trop de tentatives. Patientez une minute, puis réessayez.',
    notFound:
      'Ce contenu n’est plus disponible. Rechargez la page pour voir les informations à jour.',
    conflict: 'Quelque chose a changé entre-temps. Rechargez la page et réessayez.',
    forbidden: 'Ce n’est pas disponible pour votre réservation.',
    reload: 'Cette page doit être actualisée. Rechargez-la et réessayez.',
    validation: 'Certaines informations sont à vérifier.',
    payloadTooLarge: 'Ce fichier est trop volumineux.',
    unsupportedMediaType: 'Ce type de fichier n’est pas accepté.',
    checkInClosed: 'L’enregistrement ne peut plus être modifié en ligne. Contactez votre hôte.',
    checkInIncomplete: 'Il manque encore des informations pour certains voyageurs.',
    consentRequired: 'Veuillez cocher les confirmations obligatoires.',
    documentRejected:
      'Cette photo n’est pas utilisable. Prenez une photo plus nette, sans reflets, et réessayez.',
    verificationInvalid:
      'Ce code est incorrect ou a expiré. Consultez le dernier e-mail ou demandez un nouveau code.',
    verificationRequired: 'Confirmez d’abord le code reçu par e-mail.',
    verificationLocked:
      'Trop de codes erronés ont été saisis avec ce lien. Demandez un nouveau lien à votre hôte.',
    accessNotAvailable:
      'Cette porte ne peut pas être ouverte depuis votre téléphone. Suivez les instructions de votre hôte.',
    accessNotYetActive: 'Cette porte ne s’ouvre pas encore. Vérifiez l’heure d’ouverture.',
    accessEnded: 'L’accès à cette porte est terminé.',
    checkInRequired: 'Terminez d’abord l’enregistrement en ligne.',
    approvalRequired: 'Votre hôte n’a pas encore validé votre enregistrement.',
    deviceOffline:
      'La serrure n’est pas connectée pour le moment et ne peut donc pas être ouverte depuis votre téléphone. Suivez les instructions de votre hôte ou contactez-le.',
    deviceBusy: 'La serrure est occupée. Patientez quelques secondes et réessayez.',
    unlockRateLimited:
      'Vous avez essayé de nombreuses fois. Patientez quelques minutes avant de réessayer, ou contactez votre hôte.',
  },
};
