// Landing page text (es-MX, trato de "tú"). Decisions and rationale: docs/research/LANDING_RESEARCH.md.
// Rule: nothing here may promise what the product does not do today (docs/PRODUCT_SPEC.md, CLAUDE.md §10).

export const landingCopy = {
  meta: {
    title: "AgendoMX — Tu negocio. Tu tiempo. En orden.",
    description:
      "Comparte un link y tus clientes reservan solos, sin cuenta ni mensajes de ida y vuelta. Tú ves tu día completo desde el celular. Gratis durante el piloto.",
  },
  nav: {
    how: "Cómo funciona",
    pilot: "Programa piloto",
    login: "Entrar",
    panel: "Ir a mi panel",
    start: "Empezar gratis",
  },
  hero: {
    // The H1 is the brand tagline. The last sentence is the italic accent.
    lines: ["Tu negocio.", "Tu tiempo."],
    accent: "En orden.",
    sub: "Comparte un link y tus clientes reservan solos, sin cuenta y sin mensajes de ida y vuelta. Tú ves tu día completo desde el celular.",
    cta: "Crear mi agenda gratis",
    ctaPanel: "Ir a mi panel",
    secondary: "Ver un perfil de ejemplo",
    perks: ["Gratis durante el piloto", "Listo en 5 minutos", "Sin tarjeta"],
    phoneLabel: "Ejemplo del perfil público de una barbería: servicios con precio y duración y el botón para agendar.",
  },
  problem: {
    eyebrow: "Hoy",
    title: "Tu agenda vive en el chat.",
    body: "Entre mensajes, audios y la libreta, cada cita se negocia varias veces. Y siempre llega alguien a las once de la noche.",
    chat: [
      { from: "client", text: "¿Tienes lugar mañana?" },
      { from: "client", text: "¿A qué hora cierras hoy?" },
      { from: "client", text: "Oye, ¿me cambias la cita al jueves?" },
      { from: "client", text: "Perdón, no voy a poder llegar" },
      { from: "client", text: "¿Cuánto cuesta el corte con barba?", time: "11:42 p. m." },
    ],
    closing: "Con AgendoMX cada cita cae en su lugar y tú ves el día completo.",
    mockLabel: "Ejemplo de mensajes de clientes pidiendo citas por chat.",
  },
  steps: {
    id: "como-funciona",
    eyebrow: "Cómo funciona",
    title: "De cero a tu primera cita en una tarde.",
    items: [
      { n: "1", title: "Configura en 5 minutos", body: "Tu negocio, tus servicios y tu horario. Desde el celular, sin instalar nada." },
      { n: "2", title: "Comparte tu link", body: "Ponlo en tu Instagram o en tu WhatsApp, o imprime tu QR. Tu link es agendomx.com/tu-negocio." },
      { n: "3", title: "Te reservan solos", body: "Tus clientes eligen servicio, día y una hora libre. Tú recibes el aviso y ves tu día en orden." },
    ],
  },
  themes: {
    id: "ejemplo",
    eyebrow: "Tu perfil, tu estilo",
    title: "Tu link es tu tarjeta de presentación.",
    body: "Tu foto, tus servicios con precio y duración, tu ubicación y el botón de agendar. Y se ve como tu negocio: elige entre 6 estilos.",
    linkLabel: "Tu link",
    linkExample: "agendomx.com/salon-lirio",
    names: ["Studio", "Noir", "Bloom", "Earth", "Coast", "Signal"],
    phoneLabel: "Ejemplo del perfil público de un salón de belleza con el estilo Bloom.",
  },
  booking: {
    eyebrow: "Para tus clientes",
    title: "Así reservan. Sin cuenta, sin descargar nada.",
    body: "Eligen el servicio, el día y una hora libre. Dejan su nombre y su celular, y reciben su confirmación.",
    rule: {
      title: "Una hora, una persona.",
      body: "Si dos clientes eligen la misma hora al mismo tiempo, solo uno la consigue y al otro se le ofrece otra. Nada de citas encimadas.",
    },
    mockLabel: "Ejemplo del paso para elegir día y hora al reservar, con una hora ya ocupada.",
  },
  panel: {
    eyebrow: "Para ti",
    title: "Tu día, en orden.",
    items: [
      { title: "Hoy", body: "Tus citas en una línea de tiempo, con los huecos libres a la vista." },
      { title: "Mañana", body: "Recuerda a cada cliente por WhatsApp con un toque: el mensaje ya va escrito." },
      { title: "Semana", body: "Mira cómo viene tu semana de un vistazo." },
      { title: "Cita manual", body: "Apunta lo que te llega por teléfono o en persona, y el horario se aparta." },
    ],
    mockLabel: "Ejemplo de la agenda del día con citas y un hueco libre.",
  },
  not: {
    eyebrow: "Lo que no hacemos",
    lines: ["Tus clientes no crean cuenta.", "Nada de citas encimadas.", "Ni expedientes ni notas clínicas.", "Ni gráficas que no vas a leer."],
  },
  audience: {
    title: "Para negocios que trabajan por cita.",
    items: ["Barberías", "Salones de belleza", "Uñas y pestañas", "Spa y masajes", "Tatuajes y piercing", "Entrenamiento personal"],
    more: "y cualquier negocio que trabaje con citas.",
  },
  pilot: {
    id: "piloto",
    eyebrow: "Programa piloto",
    title: "Estamos abriendo AgendoMX a los primeros negocios.",
    body: "Es gratis mientras dure el piloto. A cambio te pedimos que lo uses con tus clientes de verdad y nos cuentes qué mejorar. Quienes entran ahora tendrán precio preferente cuando termine.",
    included: ["Todo lo que ves en esta página", "Tu link y tu QR para compartir", "Los 6 estilos de perfil", "Recordatorio por WhatsApp con un toque y por correo"],
    // Terms of the preferential price (how much, for how long). Not defined yet: the page shows a visible
    // marker until this is set, and `landing.test.ts` blocks launch while it is null. Never invent a figure.
    priceTerms: null as string | null,
    priceTermsPending: "[POR DEFINIR] Condiciones del precio preferente",
    cta: "Crear mi agenda gratis",
  },
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { q: "¿Mis clientes necesitan crear una cuenta?", a: "No. Solo dejan su nombre y su celular; el correo es opcional. Reciben un link para ver o cancelar su cita." },
      { q: "¿Funciona desde mi celular?", a: "Sí, está pensado para el celular. Además puedes instalarla como app desde tu navegador y abrirla como cualquier otra." },
      { q: "¿Puedo aprobar cada cita antes de confirmarla?", a: "Sí. Por defecto las citas se confirman solas, pero puedes pedir que cada una pase primero por ti." },
      { q: "¿Qué pasa si un cliente cancela?", a: "Cancela desde el link de su cita, con la anticipación mínima que tú definas. El horario queda libre otra vez." },
      { q: "¿Cómo recuerdo a mis clientes?", a: "En «Mañana» tocas un botón y se abre WhatsApp con el recordatorio ya escrito. Además enviamos un recordatorio por correo a quien dejó el suyo." },
      { q: "¿Qué pasa con los datos de mis clientes?", a: "Solo los ve tu negocio. Puedes borrar los datos de un cliente o eliminar tu cuenta cuando quieras." },
      { q: "¿Cuánto cuesta?", a: "Nada durante el piloto. Quienes participan tendrán precio preferente después." },
    ],
  },
  closing: {
    title: "Tu primera cita puede llegar mañana.",
    body: "Crea tu agenda, comparte tu link y deja que tus clientes reserven solos.",
    cta: "Crear mi agenda gratis",
    note: "Gratis durante el piloto. Sin tarjeta.",
  },
  footer: {
    by: "Diseñado y desarrollado por FORMA/01.",
    rights: "© 2026 AgendoMX",
    terms: "Términos",
    privacy: "Privacidad",
  },
} as const;
