import type { EN } from '../en';
import type { Translations } from '../translations';

/**
 * Spanish (español), written to read naturally in Spain and Latin America:
 * "tú", no vosotros, and words both understand ("teléfono" rather than
 * móvil/celular, "estacionamiento", "tomar una foto").
 */
export const ES: Translations<typeof EN> = {
  common: {
    skipToContent: 'Ir al contenido',
    loading: 'Cargando…',
    nav: {
      label: 'Principal',
      home: 'Inicio',
      checkIn: 'Check-in',
      access: 'Acceso',
      guide: 'Guía',
      help: 'Ayuda',
      actionNeeded: 'acción necesaria',
    },
    language: {
      label: 'Idioma',
    },
    languages: {
      en: 'inglés',
      sq: 'albanés',
    },
    actions: {
      retry: 'Reintentar',
      cancel: 'Cancelar',
      closeDialog: 'Cerrar ventana',
    },
    copy: {
      copy: 'Copiar',
      copied: 'Copiado',
      copiedMessage: 'Copiado en el portapapeles.',
      failed: 'No se pudo copiar. Mantén presionado el texto para copiarlo tú.',
    },
    validation: {
      prefix: 'Error:',
      required: 'Este campo es obligatorio.',
      requiredMarker: '(obligatorio)',
      email: 'Escribe un correo electrónico como nombre@ejemplo.com.',
      minLength_one: 'Usa al menos {count} carácter.',
      minLength_other: 'Usa al menos {count} caracteres.',
      maxLength_one: 'Usa como máximo {count} carácter.',
      maxLength_other: 'Usa como máximo {count} caracteres.',
      min: 'Escribe {min} o más.',
      max: 'Escribe {max} o menos.',
      pattern: 'Revisa el formato de este valor.',
      server: 'Este valor no se ha aceptado. Revísalo y vuelve a intentarlo.',
      invalid: 'Revisa este valor.',
      futureDate: 'Esta fecha no puede ser futura.',
    },
    counts: {
      nights_one: '{count} noche',
      nights_other: '{count} noches',
      adults_one: '{count} adulto',
      adults_other: '{count} adultos',
      children_one: '{count} niño',
      children_other: '{count} niños',
    },
    offline: 'No tienes conexión. Lo que ves puede no estar actualizado.',
    stale: 'No se pudo actualizar esta página. Estás viendo la última información que cargamos.',
    timeZone: 'Los horarios están en la hora local del alojamiento ({zone}).',
    simulated: {
      title: 'Demostración',
      text: 'Estas puertas son simuladas y no se controla ninguna cerradura real.',
      badge: 'Demostración',
    },
    newTab: '(se abre en una pestaña nueva)',
    hostLanguage: 'Tu anfitrión escribió esto en {language}.',
  },
  session: {
    opening: {
      title: 'Abriendo tu estancia',
      text: 'Un momento, estamos comprobando tu enlace…',
    },
    retry: {
      title: 'No pudimos abrir tu estancia',
      network:
        'Parece que tu teléfono no tiene conexión o la señal es débil. Compruébala y vuelve a intentarlo.',
      rate_limited:
        'Ha habido demasiados intentos desde esta conexión. Espera un minuto y vuelve a intentarlo.',
      server: 'Algo salió mal por nuestra parte. Vuelve a intentarlo en un momento.',
      cookies:
        'Tu navegador no aceptó las cookies de este sitio, y Hapu necesita una para mantener abierta tu estancia. Permite las cookies para este sitio y vuelve a intentarlo.',
    },
    problems: {
      link_invalid: {
        title: 'Este enlace no es válido',
        text: 'Comprueba que abriste el enlace completo que te envió tu anfitrión. Si sigue sin funcionar, pídele que te lo envíe de nuevo.',
      },
      link_expired: {
        title: 'Esta estancia ha terminado',
        text: 'El enlace de tu anfitrión funciona hasta el final de la estancia. Para otra reserva, usa el enlace que recibiste para ella.',
      },
      link_revoked: {
        title: 'Este enlace ya no está activo',
        text: 'Puede que tu anfitrión te haya enviado uno nuevo. Revisa tu correo y tus mensajes para encontrar el más reciente.',
      },
      session_ended: {
        title: 'Tu sesión ha caducado',
        text: 'Vuelve a abrir el enlace de tu anfitrión para continuar.',
      },
      no_session: {
        title: 'Abre el enlace de tu anfitrión',
        text: 'Para ver tu estancia, abre el enlace que tu anfitrión te envió por correo o por mensaje.',
      },
      signed_out: {
        title: 'Cerraste la sesión en este dispositivo',
        text: 'Abre el enlace de tu anfitrión cuando quieras volver.',
      },
      cookies_blocked: {
        title: 'Tu navegador bloquea las cookies',
        text: 'Hapu necesita una cookie para mantener abierta tu estancia en este teléfono. Permite las cookies para este sitio o sal de la navegación privada, y vuelve a abrir el enlace de tu anfitrión.',
      },
    },
    contactHint:
      '¿Necesitas ayuda? Contacta con tu anfitrión con los datos de tu confirmación de reserva.',
    notFound: {
      title: 'Página no encontrada',
      text: 'Esta página no existe.',
      action: 'Ir a tu estancia',
    },
  },
  home: {
    title: 'Tu estancia',
    greeting: 'Te damos la bienvenida, {name}',
    loadError: 'No pudimos cargar tu estancia',
    stayCard: {
      heading: 'Tu reserva',
      dates: 'Duración',
      checkIn: 'Llegada',
      checkOut: 'Salida',
      from: 'desde las {time}',
      until: 'antes de las {time}',
      guests: 'Huéspedes',
      reference: 'Código de reserva',
      address: 'Dirección',
      map: 'Ver en el mapa',
    },
    next: {
      heading: 'Siguiente paso',
      check_in: {
        title: 'Completa el check-in',
        text: 'Tu anfitrión necesita algunos datos de todos los huéspedes antes de tu llegada. Solo lleva unos minutos.',
        action: 'Completar el check-in',
        progress_one: 'Huéspedes listos: {done} de {count}',
        progress_other: 'Huéspedes listos: {done} de {count}',
      },
      changes_requested: {
        title: 'Actualiza tus datos',
        text: 'Tu anfitrión te pidió que cambies algo antes de poder aprobar tu check-in.',
        action: 'Actualizar datos',
      },
      rejected: {
        title: 'Tu anfitrión no pudo aceptar tu check-in',
        text: 'Contacta con tu anfitrión para resolverlo.',
        action: 'Contactar con el anfitrión',
      },
      reviewing: {
        title: 'Tu anfitrión está revisando tus datos',
        text: 'Por ahora no tienes que hacer nada. El acceso a las puertas aparecerá aquí en cuanto tu anfitrión lo apruebe.',
        accessFrom: 'Acceso a partir del {date} a las {time}.',
      },
      open: {
        title: 'Ya puedes entrar',
        text: 'Tus puertas se pueden abrir desde este teléfono.',
        action: 'Abrir puertas',
      },
      not_yet: {
        title: 'Acceso a partir del {date} a las {time}',
        text: 'Mientras tanto, la guía de llegada explica cómo encontrar el alojamiento.',
        action: 'Guía de llegada',
      },
      provisioning: {
        title: 'Estamos preparando tu código de la puerta',
        text: 'Estará listo antes de tu llegada.',
        action: 'Guía de llegada',
      },
      unavailable: {
        title: 'Ahora mismo no se pueden abrir las puertas desde tu teléfono',
        text: 'Las instrucciones de tu anfitrión explican cómo entrar.',
        action: 'Ver instrucciones',
      },
      ended: {
        title: 'Tu acceso ha terminado',
        text: 'Gracias por alojarte con nosotros.',
      },
      revoked: {
        title: 'Tu acceso a las puertas se ha detenido',
        text: 'Contacta con tu anfitrión si todavía necesitas entrar.',
        action: 'Contactar con el anfitrión',
      },
      no_doors: {
        title: 'Tu anfitrión te abrirá',
        text: 'La guía de llegada explica cómo entrar.',
        action: 'Guía de llegada',
      },
      cancelled: {
        title: 'Esta reserva se canceló',
        text: 'Si no lo esperabas, contacta con tu anfitrión.',
        action: 'Contactar con el anfitrión',
      },
      departed: {
        title: 'Gracias por tu estancia',
        text: 'Esperamos que lo hayas pasado genial.',
      },
    },
    steps: {
      heading: 'Tu progreso',
      keys: {
        check_in: 'Check-in online',
        approval: 'Revisión del anfitrión',
        access: 'Acceso a las puertas',
        stay: 'Tu estancia',
        check_out: 'Salida',
      },
      states: {
        done: 'Hecho',
        current: 'Ahora',
        upcoming: 'Próximamente',
        blocked: 'Requiere atención',
        skipped: 'No es necesario',
      },
    },
    checkOut: {
      title: 'Hoy es tu salida',
      text: 'Deja el alojamiento antes de las {time}. El acceso a las puertas termina con la salida.',
      action: 'Instrucciones de salida',
    },
    extras: {
      title: 'Servicios adicionales de tu anfitrión',
      text: 'Salida tardía, traslados y más.',
      action: 'Ver servicios',
    },
  },
  checkIn: {
    title: 'Check-in',
    loadError: 'No pudimos cargar tu check-in',
    intro: {
      all_guests:
        'Tu anfitrión necesita los datos de todos los huéspedes. Completa un formulario por huésped; cada uno se guarda a medida que avanzas.',
      lead_guest:
        'Tu anfitrión solo necesita los datos del huésped principal. El formulario se guarda a medida que avanzas.',
    },
    status: {
      submitted: {
        title: 'Check-in enviado',
        text: 'Tu anfitrión está revisando tus datos. El acceso a las puertas aparecerá en cuanto lo apruebe.',
      },
      approved: {
        title: 'Check-in aprobado',
        text: 'Tu anfitrión aprobó tu check-in. No tienes que hacer nada más.',
      },
      rejected: {
        title: 'Check-in no aceptado',
        text: 'Tu anfitrión no pudo aceptar tu check-in. Contacta con tu anfitrión para resolverlo.',
      },
      changes_requested: {
        title: 'Tu anfitrión pidió cambios',
        text: 'Lee el mensaje de abajo, actualiza los datos y vuelve a enviar tu check-in.',
      },
      locked: {
        title: 'El check-in ya no se puede cambiar en línea',
        text: 'Contacta con tu anfitrión si hay que cambiar algo.',
      },
    },
    hostMessage: 'Mensaje de tu anfitrión',
    guests: {
      heading: 'Huéspedes',
      expected: 'Tu reserva es para {guests}.',
      limit_one: 'Puede alojarse como máximo {count} huésped.',
      limit_other: 'Pueden alojarse como máximo {count} huéspedes.',
      lead: 'Huésped principal',
      adult: 'Adulto',
      child: 'Niño',
      unnamed: 'Huésped {number}',
      ready: 'Completo',
      notStarted: 'Sin empezar',
      missing_one: 'Falta {count} dato',
      missing_other: 'Faltan {count} datos',
      photoMissing: 'Falta la foto del documento',
      incomplete: 'Faltan datos',
      addAdult: 'Añadir un adulto',
      addChild: 'Añadir un niño',
      added: 'Huésped añadido. Ahora completa sus datos.',
      remove: 'Quitar',
      removeConfirm: {
        title: '¿Quitar a {name} del check-in?',
        text: 'Se eliminarán sus datos y las fotos de su documento.',
        action: 'Quitar huésped',
      },
      removed: 'Huésped quitado del check-in: {name}.',
    },
    progress_one: 'Huéspedes listos: {done} de {count}',
    progress_other: 'Huéspedes listos: {done} de {count}',
    continueWith: 'Continuar con {name}',
    reviewAction: 'Revisar y enviar',
    viewSubmitted: 'Ver los datos enviados',
    form: {
      title: 'Datos de {name}',
      intro: 'Escribe los datos exactamente como aparecen en el documento de viaje.',
      requiredNote: 'Los campos marcados con * son obligatorios.',
      save: 'Guardar y continuar',
      saved: 'Datos guardados.',
      notSaved: 'Tus cambios aún no se han guardado.',
      fix_one: 'Hay {count} campo que revisar. Mira el campo marcado.',
      fix_other: 'Hay {count} campos que revisar. Mira los campos marcados.',
      back: 'Todos los huéspedes',
      readOnly: 'Estos datos ya no se pueden cambiar en línea.',
      rejected:
        'Tu anfitrión no pudo aceptar estos datos. Corrígelos y vuelve a enviar tu check-in.',
      notFound: 'Este huésped ya no forma parte del check-in.',
    },
    fields: {
      firstName: 'Nombre(s)',
      lastName: 'Apellido(s)',
      sex: 'Sexo',
      dateOfBirth: 'Fecha de nacimiento',
      placeOfBirth: 'Lugar de nacimiento',
      nationality: 'Nacionalidad',
      documentType: 'Tipo de documento',
      documentNumber: 'Número del documento',
      documentIssuingCountry: 'País de expedición',
      documentIssueDate: 'Fecha de expedición',
      documentExpiryDate: 'Fecha de caducidad',
      residenceCountry: 'País de residencia',
      residenceCity: 'Ciudad de residencia',
      residenceAddress: 'Dirección de residencia',
      visaNumber: 'Número del visado o del permiso de residencia',
      visaIssueDate: 'Fecha de expedición del visado o del permiso',
      entryDate: 'Fecha de entrada en el país',
      entryPlace: 'Lugar de entrada en el país',
      email: 'Correo electrónico',
      phone: 'Número de teléfono',
    },
    hints: {
      firstName: 'Todos los nombres, como en el documento.',
      placeOfBirth: 'Ciudad o localidad, como en el documento.',
      documentNumber: 'Letras y números exactamente como aparecen impresos.',
      visaNumber: 'Solo si necesitaste un visado o permiso para entrar.',
      entryPlace: 'Paso fronterizo, aeropuerto o puerto.',
      residenceAddress: 'Calle y número.',
      phone: 'Con el prefijo del país, por ejemplo +34 612 345 678.',
    },
    options: {
      choose: 'Elige…',
      sex: {
        female: 'Femenino',
        male: 'Masculino',
        unspecified: 'Sin especificar (X)',
      },
      documentType: {
        passport: 'Pasaporte',
        id_card: 'Documento de identidad',
        residence_permit: 'Permiso de residencia',
        driving_licence: 'Permiso o licencia de conducir',
        other: 'Otro documento',
      },
    },
    documents: {
      heading: 'Fotos del documento',
      required: 'Tu anfitrión necesita una foto del documento.',
      optional: 'Opcional: una foto ayuda a tu anfitrión a comprobar los datos más rápido.',
      tip: 'Coloca el documento sobre una superficie oscura, evita los reflejos y deja las cuatro esquinas dentro de la foto.',
      chooseTypeFirst: 'Elige arriba el tipo de documento para ver qué fotos hacen falta.',
      privacy: 'Las fotos solo llegan a tu anfitrión y se guardan cifradas.',
      sides: {
        front: 'Anverso',
        back: 'Reverso',
        photo_page: 'Página con la foto',
      },
      take: 'Tomar una foto',
      choose: 'Elegir un archivo',
      retake: 'Sustituir',
      remove: 'Quitar',
      uploaded: 'Subida',
      notUploaded: 'Aún no hay foto',
      preparing: 'Preparando la foto…',
      uploading: 'Subiendo… {percent} %',
      uploadedMessage: 'Foto subida: {side}.',
      failed: 'No se pudo subir la foto.',
      tooLarge: 'Este archivo es demasiado grande. Usa una foto de menos de {size}.',
      wrongType: 'Usa una foto en formato JPEG, PNG o WebP.',
      limit_one: 'Puedes añadir hasta {count} foto por huésped.',
      limit_other: 'Puedes añadir hasta {count} fotos por huésped.',
      preview: 'Vista previa: {side}',
      removeConfirm: {
        title: '¿Quitar esta foto?',
        text: 'La foto se elimina de tu check-in. Después puedes añadir una nueva.',
        action: 'Quitar la foto',
      },
    },
    review: {
      title: 'Revisar y enviar',
      readOnlyTitle: 'Datos enviados',
      intro: 'Revisa los datos y después envíalos a tu anfitrión.',
      edit: 'Editar',
      notProvided: 'No indicado',
      photos_one: '{count} foto del documento',
      photos_other: '{count} fotos del documento',
      incomplete: 'A algunos huéspedes todavía les faltan datos.',
      complete: 'Completar los datos de {name}',
      privacy: {
        heading: 'Tus datos',
        who: 'Quién los recibe',
        why: 'Para qué se necesitan',
        howLong: 'Cuánto tiempo se conservan',
      },
      consents: {
        heading: 'Confirmaciones',
        readMore: 'Leer el texto completo',
        mustAccept: 'Marca esta casilla para continuar.',
      },
      arrival: {
        label: 'Hora prevista de llegada (opcional)',
        hint: 'Ayuda a tu anfitrión a organizarse. Hora local del alojamiento.',
      },
      submit: 'Enviar el check-in',
      fixGuests: 'Hay que revisar algunos datos antes de poder enviar tu check-in.',
    },
  },
  access: {
    title: 'Acceso',
    loadError: 'No pudimos cargar tus puertas',
    intro: 'Las puertas aparecen en el orden en que las encontrarás.',
    window: 'Acceso del {from} al {until}.',
    empty: {
      title: 'No hay puertas que abrir desde tu teléfono',
      text: 'Tu anfitrión te explicará cómo entrar. Consulta la guía de llegada.',
      action: 'Guía de llegada',
    },
    kinds: {
      building_entrance: 'Entrada del edificio',
      unit_door: 'Puerta del apartamento',
      gate: 'Portón',
      garage: 'Garaje',
      common_area: 'Zona común',
      other: 'Puerta',
    },
    states: {
      available: {
        label: 'Lista',
      },
      not_yet_available: {
        label: 'Aún cerrada',
        text: 'Se abre el {date} a las {time} ({relative}).',
        textNoTime: 'Se abre a la hora del check-in.',
      },
      awaiting_check_in: {
        label: 'Falta el check-in',
        text: 'Completa el check-in online para desbloquear esta puerta.',
        action: 'Completar el check-in',
      },
      awaiting_approval: {
        label: 'Esperando al anfitrión',
        text: 'Tu anfitrión está revisando tu check-in. Esta puerta se desbloqueará en cuanto lo apruebe.',
      },
      provisioning: {
        label: 'En preparación',
        text: 'Estamos preparando tu código. Estará listo antes de tu llegada.',
      },
      expired: {
        label: 'Acceso terminado',
        text: 'El acceso a esta puerta ha terminado.',
      },
      revoked: {
        label: 'Acceso terminado',
        text: 'El acceso a esta puerta se ha detenido. Contacta con tu anfitrión si todavía necesitas entrar.',
      },
      device_offline: {
        label: 'No disponible',
        text: 'Ahora mismo esta puerta no se puede abrir desde tu teléfono. Sigue las instrucciones de tu anfitrión o contacta con él.',
      },
      unavailable: {
        label: 'No disponible',
        text: 'Ahora mismo no es posible abrir esta puerta desde tu teléfono. Sigue las instrucciones de tu anfitrión o contacta con él.',
      },
    },
    open: {
      action: 'Abrir',
      sending: 'Enviando la orden a la puerta…',
      succeeded: 'Puerta desbloqueada. Empuja la puerta ahora.',
      unknown:
        'Enviamos la orden, pero no pudimos confirmarla. Prueba la puerta. Si sigue cerrada, espera unos segundos y vuelve a intentarlo.',
      failed: 'La puerta no se abrió.',
      failedAdvice:
        'Espera un momento y vuelve a intentarlo. Si sigue sin abrirse, contacta con tu anfitrión.',
      notSent: 'La puerta no se abrió.',
      retryIn: 'Puedes volver a intentarlo dentro de {time}.',
      simulated: 'Demostración: no se abrió ninguna puerta real.',
      verifyFirst:
        'Confirma primero el código del correo de arriba y después podrás abrir esta puerta.',
    },
    pin: {
      show: 'Mostrar el código',
      hide: 'Ocultar el código',
      label: 'Código de la puerta',
      validUntil: 'Válido hasta: {until}.',
      notReady: 'Estamos preparando tu código. Estará listo antes de tu llegada.',
    },
    manual: 'Sigue las instrucciones de tu anfitrión para esta puerta.',
    manualVerifyFirst:
      'Confirma primero el código del correo de arriba para ver cómo entrar por esta puerta.',
    instructions: 'Cómo entrar',
    verification: {
      title: 'Confirma que eres tú',
      text: 'Para proteger tus puertas, enviamos un código de 6 dígitos al correo electrónico de la reserva.',
      textGuide:
        'Para proteger la información de tu llegada, enviamos un código de 6 dígitos al correo electrónico de la reserva.',
      willSend: 'Lo enviaremos a {destination}.',
      sentTo: 'Enviamos un código a {destination}. Puede tardar un minuto en llegar.',
      send: 'Enviarme un código por correo',
      resend: 'Enviar un código nuevo',
      resendIn: 'Puedes pedir un código nuevo dentro de {time}.',
      resendReady: 'Ya puedes pedir un código nuevo.',
      code: 'Código del correo',
      codeHint: '6 dígitos',
      confirm: 'Confirmar',
      format: 'Escribe los 6 dígitos del correo.',
      invalid:
        'Ese código no es correcto o ha caducado. Revisa el correo más reciente o pide un código nuevo.',
      done: 'Gracias. Ya puedes abrir tus puertas.',
      doneGuide: 'Gracias. La guía ya muestra todo lo que compartió tu anfitrión.',
      noDestination:
        'No tenemos un correo electrónico para esta reserva. Contacta con tu anfitrión para abrir las puertas.',
    },
    help: {
      summary: '¿La puerta no se abrió?',
      general:
        'Comprueba que estás en la puerta correcta y vuelve a intentarlo una vez. Después del desbloqueo, empuja o tira de la puerta con firmeza: algunas cerraduras necesitan un momento.',
    },
  },
  guide: {
    title: 'Guía',
    loadError: 'No pudimos cargar la guía',
    welcome: 'Bienvenida',
    wifi: {
      heading: 'Wi-Fi',
      network: 'Red',
      password: 'Contraseña',
      noPassword: 'No hace falta contraseña.',
    },
    sections: {
      arrival: 'Llegada',
      wifi: 'Wi-Fi',
      house_rules: 'Normas de la casa',
      checkout: 'Salida',
      recommendations: 'Recomendaciones',
      transport: 'Cómo moverse',
      emergency: 'Emergencias',
      appliances: 'Electrodomésticos',
      parking: 'Estacionamiento',
      waste: 'Basura y reciclaje',
    },
    hidden:
      'Aquí aparecerá más información en cuanto tu anfitrión apruebe tu check-in: {sections}.',
    hiddenVerification:
      'Aquí aparecerá más información en cuanto confirmes el código del correo en la página Acceso: {sections}.',
    hiddenEnded: 'Tu acceso a las puertas ha terminado, así que esto ya no se muestra: {sections}.',
    hiddenUnavailable:
      'No se pudo cargar esto en este momento: {sections}. Inténtalo de nuevo en un momento.',
    hiddenOther: 'Esto no se muestra en este momento: {sections}.',
    verifyAction: 'Confirmar el código',
    recommendations: {
      heading: 'Recomendaciones',
      categories: {
        food: 'Comida',
        drinks: 'Bebidas',
        sight: 'Qué ver',
        beach: 'Playas',
        shopping: 'Compras',
        health: 'Salud',
        transport: 'Transporte',
        other: 'Otros',
      },
      website: 'Sitio web',
      map: 'Ver en el mapa',
    },
    empty: {
      title: 'Todavía no hay guía',
      text: 'Tu anfitrión aún no ha añadido una guía para este alojamiento. Contacta con tu anfitrión si tienes preguntas.',
    },
  },
  services: {
    title: 'Servicios adicionales',
    intro:
      'Servicios adicionales que ofrece tu anfitrión. Pagas directamente a tu anfitrión: Hapu no recibe pagos.',
    loadError: 'No pudimos cargar los servicios adicionales',
    empty: {
      title: 'No se ofrecen servicios adicionales',
      text: 'Tu anfitrión no ofrece servicios adicionales para esta estancia.',
    },
    pricing: {
      free: 'Gratis',
      fixed: '{price}',
      per_night: '{price} por noche',
      per_person: '{price} por persona',
      on_request: 'Precio a consultar',
    },
    request: {
      open: 'Solicitar',
      quantity: 'Cantidad',
      date: 'Fecha',
      note: 'Nota para tu anfitrión (opcional)',
      noteCount: '{count} de {max} caracteres',
      submit: 'Enviar la solicitud',
      sent: 'Solicitud enviada. Tu anfitrión la confirmará.',
    },
    requests: {
      heading: 'Tus solicitudes',
      quantity: 'Cantidad: {count}',
      date: 'Fecha: {date}',
      statuses: {
        requested: 'Esperando al anfitrión',
        confirmed: 'Confirmada',
        declined: 'Rechazada',
        cancelled: 'Cancelada',
      },
    },
  },
  help: {
    title: 'Ayuda',
    host: {
      heading: 'Tu anfitrión',
      call: 'Llamar',
      whatsapp: 'WhatsApp',
      email: 'Correo',
      availability: 'Disponible normalmente: {hours}',
      none: 'Tu anfitrión no ha indicado datos de contacto aquí. Usa los de tu confirmación de reserva.',
    },
    emergency: {
      heading: 'Emergencias',
      text: 'En caso de emergencia, llama primero a este número.',
      call: 'Llamar al {number}',
    },
    property: {
      heading: 'Dirección',
    },
    reference: {
      label: 'Código de reserva',
      text: 'Indícalo cuando contactes con tu anfitrión.',
    },
    door: {
      heading: '¿La puerta no se abrió?',
      text: 'Vuelve a intentarlo una vez y sigue las instrucciones de la página Acceso. Si sigues sin poder entrar, contacta con tu anfitrión.',
      action: 'Ir a Acceso',
    },
    privacy: {
      heading: 'Tus datos',
      notice: 'Leer el aviso de privacidad de tu anfitrión',
      device:
        'En este teléfono, Hapu solo guarda el idioma que elegiste. Tus datos se envían a tu anfitrión y no se guardan en este navegador.',
      loadError: 'No se pudo cargar la información de privacidad',
    },
    signOut: {
      heading: 'Este dispositivo',
      text: 'Al cerrar la sesión, tu estancia se elimina de este navegador. Tu check-in sigue con tu anfitrión, y con su enlace puedes volver cuando quieras.',
      action: 'Cerrar sesión en este dispositivo',
      confirm: {
        title: '¿Cerrar sesión en este dispositivo?',
        text: 'Para volver necesitarás el enlace de tu anfitrión.',
        action: 'Cerrar sesión',
      },
    },
  },
  errors: {
    network: 'No pudimos conectar. Comprueba tu conexión a internet y vuelve a intentarlo.',
    server: 'Algo salió mal por nuestra parte. Vuelve a intentarlo en un momento.',
    generic: 'No funcionó. Vuelve a intentarlo.',
    rateLimited: 'Ha habido demasiados intentos. Espera un minuto y vuelve a intentarlo.',
    notFound:
      'Esto ya no está disponible. Vuelve a cargar la página para ver la información actualizada.',
    conflict: 'Algo cambió mientras tanto. Vuelve a cargar la página e inténtalo de nuevo.',
    forbidden: 'Esto no está disponible para tu reserva.',
    reload: 'Hay que actualizar esta página. Vuelve a cargarla e inténtalo de nuevo.',
    validation: 'Hay que revisar algunos datos.',
    payloadTooLarge: 'Este archivo es demasiado grande.',
    unsupportedMediaType: 'Este tipo de archivo no se acepta.',
    checkInClosed: 'El check-in ya no se puede cambiar en línea. Contacta con tu anfitrión.',
    checkInIncomplete: 'A algunos huéspedes todavía les faltan datos.',
    consentRequired: 'Marca las confirmaciones obligatorias.',
    documentRejected:
      'Esta foto no se puede usar. Toma una foto más nítida, sin reflejos, y vuelve a intentarlo.',
    verificationInvalid:
      'Ese código no es correcto o ha caducado. Revisa el correo más reciente o pide un código nuevo.',
    verificationRequired: 'Confirma primero el código que te enviamos por correo.',
    verificationLocked:
      'Se han introducido demasiados códigos incorrectos con este enlace. Pide a tu anfitrión que te envíe un enlace nuevo.',
    accessNotAvailable:
      'Esta puerta no se puede abrir desde tu teléfono. Sigue las instrucciones de tu anfitrión.',
    accessNotYetActive: 'Esta puerta todavía no se abre. Comprueba a qué hora se abre.',
    accessEnded: 'El acceso a esta puerta ha terminado.',
    checkInRequired: 'Completa primero el check-in online.',
    approvalRequired: 'Tu anfitrión todavía no ha aprobado tu check-in.',
    deviceOffline:
      'La cerradura no está conectada ahora mismo, así que no se puede abrir desde tu teléfono. Sigue las instrucciones de tu anfitrión o contacta con él.',
    deviceBusy: 'La cerradura está ocupada. Espera unos segundos y vuelve a intentarlo.',
    unlockRateLimited:
      'Lo has intentado muchas veces. Espera unos minutos antes de volver a intentarlo, o contacta con tu anfitrión.',
  },
};
