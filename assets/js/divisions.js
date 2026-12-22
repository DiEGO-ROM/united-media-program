/* ==========================================================================
   UCMP — Registro de divisiones
   Cada división es un registro. Para sumar una nueva (004, 005…) basta con
   agregar un objeto a este arreglo: la colección, el detalle y el contacto
   se generan solos.

   Campos marcados con `pending: true` son datos que el cliente aún no
   confirma; se muestran como "pendiente de asignación" en el sitio.
   ========================================================================== */

window.UCMP = {
  org: {
    name: 'United Culture Media Programs',
    short: 'UCMP',
    slogan: 'Cultural Intelligence',
    intro: 'Introducing your new agency with cultural intelligence as a main act of performative action.',
    // PENDIENTE: correo general de UCMP. Mientras sea null, el contacto se
    // enruta por división.
    email: null,
  },

  divisions: [
    {
      id: 'argonauta',
      no: '001',
      name: 'Argonauta',
      mark: '®',
      role: 'Cultural Intelligence',
      field: 'Strategy · Campaigns · Production',
      slogan: "Don't get any big ideas.",
      copy: "Stop looking for us, we're only known by recommendation.",
      description: [
        'We turn cultural analysis into strategy, and strategy into work that shifts how brands behave, communicate, and exist. We study people, contexts, and tensions.',
        'We identify what is changing, why it matters, and how brands can move with relevance — not noise.',
        'We design ideas, systems, and narratives that take brands beyond their status quo. Not to look different, but to mean something.',
      ],
      process: ['Research', 'Interpret', 'Design', 'Activate'],
      manifesto: "We don't advertise, we create culture.",
      services: [
        'Brand Intelligence Development',
        'Monthly Content Development',
        'Digital Campaign Development, Design, Art Direction & Audiovisual Production',
        'Design Asset Development, Motion Graphics, AI-Powered Animation, Social Media Content & Promotional Materials',
      ],
      servicesNote: 'Whatever your vision inspires you to explore, we have the creative intelligence to bring it to life.',
      stats: [
        { label: 'Brands', value: 40, suffix: '+' },
        { label: 'Views', value: 32, suffix: 'M' },
        { label: 'Creatives', value: 10, suffix: '+' },
      ],
      territory: 'US · MX · Central America · Europe',
      contact: {
        email: 'control@argonauta.company',
        // PENDIENTE: el brief dice +52 473 144 5394 y el salespress +52 477 735 94 84.
        phone: '+52 473 144 5394',
        phonePending: true,
      },
      cta: 'Request a project',
      theme: { ink: '#0a0a0a', paper: '#0a0a0a', accent: '#e10600', text: '#f2f2f2' },
    },

    {
      id: 'visual-specimens',
      no: '002',
      name: 'Visual Specimens',
      mark: '™',
      role: 'Creative Laboratory',
      field: 'Identity · Experimentation · Web',
      slogan: 'Beautiful is not enough.',
      copy: 'Build beyond visual nature.',
      description: [
        'Visual Specimens is a creative and independent laboratory that uses cultural research, strategic thinking and visual experimentation to create new territories of identity and brand behavior in experimental projects.',
        'We observe, and then we design. Identities are built as species — catalogued and released into ecosystems of specific behavior.',
      ],
      process: ['Observe', 'Research', 'Experiment', 'Release'],
      manifesto: 'We do not reproduce visual formulas.',
      services: [
        'Brand Intelligence Development',
        'Monthly Content Systems',
        'Conceptual Project Development',
        'Web Development — user and digital experience on platforms, apps and systems',
      ],
      stats: [
        { label: 'Services', value: 4, pad: 2 },
        { label: 'Specimens', value: 6, pad: 2, suffix: '+' },
        { label: 'Languages', value: 2, pad: 2 },
      ],
      territory: 'visualspecimens.com',
      contact: {
        // PENDIENTE: correo de contacto de Visual Specimens.
        email: null,
        url: 'https://visualspecimens.com/contact',
        urlLabel: 'visualspecimens.com',
      },
      cta: 'Request an experimental project',
      theme: { ink: '#1c2419', paper: '#e8e5dd', accent: '#2f3b2b', text: '#1c2419' },
    },

    {
      id: 'union-de-libros-libres',
      no: '003',
      name: 'Unión de Libros Libres',
      shortName: 'U.L.L.',
      mark: '®',
      role: 'United Printing Program',
      field: 'Print · Editorial · Production',
      slogan: 'Impriman más libros.',
      copy: 'Creemos en el valor de lo tangible también.',
      description: [
        'United Printing Program is an initiative dedicated to materializing ideas through printing and graphic production.',
        'A space where design, print culture and fabrication processes converge to bring independent projects, brands and creative proposals to life.',
      ],
      process: ['Design', 'Proof', 'Print', 'Bind'],
      manifesto: 'We believe in the value of the tangible, too.',
      // PENDIENTE: catálogo de servicios (los de Imprenta Rayo).
      services: null,
      stats: [
        { label: 'Program', text: 'UPP' },
        { label: 'Format', text: 'Print' },
        { label: 'Tangible', value: 100, suffix: '%' },
      ],
      territory: 'United Printing Program',
      contact: {
        // PENDIENTE: correo de contacto de Unión de Libros Libres.
        email: null,
      },
      cta: 'Request a print project',
      theme: { ink: '#2b2a4a', paper: '#8483ae', accent: '#f4f1ea', text: '#f4f1ea' },
    },
  ],

  // Plazas abiertas de la colección: muestran que el sistema crece.
  vacancies: 1,
};
