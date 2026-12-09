# Landing de AgendoMX — Investigación y dirección creativa

Estado: **investigación y análisis** (sin código). Diciembre 2026.
Relacionado: `docs/BRAND.md` (marca), `CLAUDE.md` §2 y §10 (runtime y alcance).

> **Límite de la investigación.** Este entorno no puede abrir los sitios de la competencia (la red solo permite búsquedas web). Lo que sigue combina resultados de búsqueda, análisis de terceros de sus sistemas de diseño y conocimiento previo de esos sitios. Antes de construir conviene que alguien revise en vivo Fresha, Booksy, AgendaPro y Cal.com en un celular y confirme los detalles visuales marcados con *(verificar)*.

---

## 1. Panorama: quién vende lo mismo y cómo se presenta

### Globales de belleza y bienestar

| Plataforma | Cómo se presenta | Lo bueno | Lo que evitamos |
|---|---|---|---|
| **Fresha** | "Keep your chairs full". Hero ancho con gradiente radial y titular centrado, acento violeta `#6950f3`. Páginas por vertical (salón, uñas, mascotas). Fuerte en "sin suscripción". | Páginas por industria con copy específico; el producto aparece pronto. | Gradiente violeta centrado: es exactamente la "estética IA" que todos copian. Mucho texto de funciones. |
| **Booksy Biz** | Webflow, hecho por el estudio Elegant Seagulls. CTA "Start free now" junto al precio ($29.99). Sección "By the numbers" (340 mil profesionales, 38 M clientes). | Precio visible arriba; fotografía real de barberos y estilistas; números concretos. | Prueba social a escala que AgendoMX no tiene todavía; no la podemos imitar honestamente. |
| **Vagaro** | Todo en uno (POS, nómina, marketing). | — | Saturación: la antítesis de "calm productivity". |

### Generalistas de agenda (referencia de producto, no de mercado)

| Plataforma | Idea clave |
|---|---|
| **Cal.com** | **El producto es el anuncio.** Hero en rejilla 7/5: titular a la izquierda y un **widget de reserva real** a la derecha (duraciones 15/30/45, calendario). Fondo casi blanco `#f4f4f4`, tipografía propia (Cal Sans), sin ilustración ni gradiente. Toda la identidad es tipografía + producto. |
| **Calendly** | Azul corporativo, mockups de producto, mucha prueba social empresarial. Útil como lo que *no* somos (reuniones B2B). |

### Latinoamérica / México

| Plataforma | Cómo se presenta |
|---|---|
| **AgendaPro** | Líder regional. Una landing por vertical y por país (`/mx/barberia/software-para-barberias`, `/mx/peluqueria/…`): SEO por industria. Mensaje: todo en uno (reservas, ventas, pagos, comisiones), recordatorios por WhatsApp/SMS/correo, "más de 135 000 profesionales". Desde $299 MXN/mes, pero WhatsApp va por paquetes de 50 mensajes. Estética SaaS convencional *(verificar)*. |
| **Wellbloom** | Nutriólogos/psicólogos/fisios: $400 MXN/mes, 7 días gratis, sin comisión por cita. |
| **HuliPractice** | Consultorios médicos desde $490 MXN + IVA; WhatsApp incluido. |
| **Agendara** | Agenda por WhatsApp con IA, desde $250 MXN, solo México. |

### Lectura del mercado

1. **Todos venden "todo en uno".** Pagos, POS, comisiones, marketing, IA. La categoría es ruidosa y técnica. **El espacio libre es la calma**: "lo que necesitas y nada más", exactamente el concepto de marca.
2. **WhatsApp es el campo de batalla en México.** Todos prometen recordatorios por WhatsApp (casi siempre con costo extra o paquetes). AgendoMX hoy recuerda con un toque (`wa.me`) desde el panel: hay que contarlo como *"tú decides cuándo y cómo, sin cobrarte por mensaje"*, sin prometer automatización que no existe (post-MVP).
3. **Nadie muestra el perfil público como protagonista.** Hablan de "tu agenda"; AgendoMX además le da al negocio **su tarjeta de presentación con link propio (`agendomx.com/tu-negocio`) y 6 temas**. Ese es el gancho que el dueño del producto eligió y casi nadie lo enseña bien.
4. **Las landings por industria funcionan** (Fresha, AgendaPro). Para el MVP basta una landing; dejar la arquitectura lista para `/para/barberias`, `/para/unas`… después.

---

## 2. Qué hace que una landing se vea "vibecodeada" (y nuestras reglas en contra)

Coinciden varias guías de 2026 sobre "AI slop" en landings:

- Gradiente violeta-azul o violeta-rosa de fondo + badge + titular centrado + rejilla de 3 tarjetas.
- Tarjetas `rounded-2xl` en filas de tres, todas iguales; bento grid sin motivo.
- Inter/Geist por defecto; grises genéricos.
- Blobs 3D, orbes difuminados, ilustración isométrica de stock.
- Todas las secciones con la misma altura y el mismo padding (densidad uniforme).
- Copy intercambiable ("Lleva tu negocio al siguiente nivel"). Prueba: **tapa el logo; si la página podría ser de otras tres empresas, falló.**
- Badge "Más popular" en precios, muro de logos falso.

**Reglas para AgendoMX**

1. Cero gradientes de fondo violeta/azul. La paleta manda: Charcoal + terracota `#D76C52` + neutros cálidos. El color fuerte se gana, no se reparte.
2. Ritmo editorial: secciones de densidades distintas (una casi vacía con una sola frase enorme, otra densa con producto). Rejilla asimétrica.
3. El producto real, dibujado en HTML/SVG (no capturas PNG): nítido, ligero, tematizable y animable.
4. Ilustración propia: ya existe el sistema "bloques de tiempo" (`components/illustrations/illustration.tsx`). Es un motivo que nadie más tiene; la landing debe construirse alrededor de él.
5. Copy concreto y mexicano: "¿Tienes lugar mañana a las 5?" vale más que "Optimiza tu agenda".
6. Nada de prueba social inventada. Hasta tener pilotos, la prueba es el producto funcionando en vivo.

---

## 3. Concepto creativo: **"Del chat al orden"**

La historia que todo dueño reconoce: su agenda hoy es un chat de WhatsApp, una libreta y la memoria. La landing convierte ese caos en bloques de tiempo ordenados **mientras el usuario hace scroll**. La interacción no decora: *es* la promesa de la marca ("Tu negocio. Tu tiempo. En orden.").

Motivo visual único: **la rejilla de 15 minutos.** Es la unidad del producto (los slots son de 15 min). Aparece como textura sutil de fondo, como lo que reacciona al puntero, y como la forma en que se acomodan las cosas.

---

## 4. Estructura propuesta (orden de secciones)

| # | Sección | Contenido | Movimiento / interacción |
|---|---|---|---|
| 0 | **Barra** | Logotipo, "Cómo funciona", "Precios", "Entrar", CTA "Crear mi agenda". | Se compacta al bajar; fondo con blur solo al despegarse del tope. |
| 1 | **Hero** | Titular grande con la tagline (o variante: *"Tus citas, en orden. Tus clientes reservan solos."*), subtítulo de una línea, CTA primario + secundario "Ver un perfil de ejemplo". A la derecha (abajo en celular): **un perfil público real en un teléfono dibujado en HTML**, de un negocio ficticio (p. ej. "Barbería Don Ruy"). | El titular entra palabra por palabra **acomodándose como bloques en la rejilla**. En escritorio, el teléfono hace un tilt leve siguiendo el puntero (±4°) y la rejilla de fondo ilumina la celda de 15 min bajo el cursor. |
| 2 | **El problema** (sticky) | Un chat de WhatsApp verosímil: "¿tienes lugar mañana?", "¿a qué hora cierras?", "perdón, no voy a poder llegar", audios, mensajes a las 11 pm. | **Escena fija con scroll**: al bajar, cada mensaje se convierte en un bloque de la agenda y el chat se vacía. Al final queda un día limpio. Es la pieza central de la página. |
| 3 | **Cómo funciona en 3 pasos** | 1) Configuras en 5 minutos desde tu celular, 2) Compartes tu link, 3) Te reservan solos. | Línea de progreso que se llena con el scroll; cada paso muestra una mini pantalla real (onboarding, tarjeta para compartir con QR, confirmación). Nada de tres tarjetas iguales: un layout que avanza en diagonal. |
| 4 | **Tu perfil, tu estilo** (el gancho) | El mismo perfil en los **6 temas** (Studio, Noir, Bloom, Earth, Coast, Signal) y con giros distintos (barbería, uñas, fisio). Link `agendomx.com/tu-negocio` en grande. | Selector de tema: al elegir (o al bajar, en celular) la página entera de esa sección **se re-viste con transición de color**, reutilizando los tokens `--t-*` reales de `globals.css`. Campo "escribe el nombre de tu negocio" que actualiza el slug y el nombre en vivo. |
| 5 | **Reserva en vivo** | Mini asistente funcional (servicio → día → hora) con disponibilidad simulada en el navegador; al confirmar muestra la pantalla de "¡Listo!". Texto: "Así reservan tus clientes. Sin cuenta, sin descargar nada." | Es el "Cal.com move" adaptado a nosotros: el visitante prueba el producto. Elegir una hora "ocupada" muestra el mensaje real "Ese horario acaba de ocuparse": cuenta la regla de **cero citas dobles** sin tecnicismos. |
| 6 | **Tu día, en el panel** | Pantalla "Hoy" (línea de tiempo con huecos "Libre · 30 min"), "Mañana" con **Recordar por WhatsApp**, Semana. | Línea de tiempo que avanza con el scroll ("ahora" se mueve); el botón de WhatsApp abre una burbuja con el mensaje prellenado. |
| 7 | **Lo que no hacemos** | Breve y con personalidad: sin comisión por cita, sin que tu cliente cree cuenta, sin funciones que no vas a usar, sin expedientes. | Sección casi vacía, tipografía grande: respiro visual (rompe la densidad uniforme). |
| 8 | **Para quién** | Barberías, uñas, estilistas, spa, fisio, psicología, nutrición… | Cinta horizontal que avanza con el scroll (no un marquee infinito); cada giro con su tema. *Ojo:* si salud sigue fuera del lanzamiento (`HEALTH_CATEGORIES_ENABLED`), no mostrar esas categorías. |
| 9 | **Programa piloto** | Gratis durante el piloto: qué incluye, qué pedimos, qué pasa después (ver §8.1). Sin badge "Más popular". | Sin animación: aquí se lee. |
| 10 | **Preguntas** | ¿Mis clientes necesitan cuenta? ¿Funciona en mi celular? ¿Y si me cancelan? ¿Qué pasa con mis datos? | Acordeón accesible nativo (`<details>`). |
| 11 | **Cierre** | Frase grande + CTA. Footer con legal, contacto y "Diseñado y desarrollado por FORMA/01." | La rejilla se "llena" por completo: el día terminado y en orden. |

---

## 5. Sistema de movimiento

Principio: **cada animación demuestra algo del producto o guía la lectura.** Si solo decora, se quita. Tono "calm": suave, corto, con física amortiguada; nada de rebotes ni parallax mareador.

| Técnica | Dónde | Notas |
|---|---|---|
| Animaciones ligadas al scroll (CSS `animation-timeline: view()/scroll()`) | Revelados, línea de progreso, cinta de giros, línea "ahora" | Chrome/Edge desde 115, Safari 26.0. Firefox: reportes contradictorios sobre si ya está activo por defecto (verificar en MDN). Siempre dentro de `@supports`; sin soporte, el contenido se ve completo y estático. |
| Escena fija ("sticky storytelling") | Chat → agenda (sección 2) | La pieza más cara: hacerla una sola vez y bien. Progreso del scroll mapeado a estados discretos (no interpolar todo). |
| Reacción al puntero | Rejilla de 15 min, tilt del teléfono, foco de luz suave sobre tarjetas, CTA con leve efecto magnético | **Solo con `(hover: hover) and (pointer: fine)`**. Una sola variable CSS (`--mx/--my`) actualizada con `requestAnimationFrame`; nada de re-render de React por movimiento del mouse. |
| En celular (la mayoría) | Sin hover: el equivalente es el scroll y el toque. | El tema cambia al hacer scroll por la sección 4; la demo de reserva es la interacción táctil. No usar giroscopio (iOS pide permiso). |
| Tipografía cinética | Titular del hero y cierre | Palabras que caen en su "slot". Una vez, al cargar; nunca en bucle. |
| Transiciones de color/tema | Sección 4 | Interpolar variables CSS; opcionalmente View Transitions si el soporte se confirma. |

**Accesibilidad y rendimiento (no negociables)**

- `prefers-reduced-motion`: todo queda en su estado final, sin escena fija animada (el patrón ya existe en `globals.css`).
- El contenido y los CTA son legibles sin JS; las animaciones son mejora progresiva.
- Mobile-first a 375px; objetivos de 44px; contraste AA (incluido en los 6 temas de la demo).
- Animar solo `transform` y `opacity`; LCP = titular de texto (no imagen); sin video en el hero.
- La landing se renderiza estática; nada de CPU por request en el Worker.

---

## 6. Dirección visual

- **Base:** fondo papel cálido (no blanco puro), Charcoal para texto, terracota como único acento de marca. Los colores de los temas solo aparecen dentro de la demo del perfil: así se entiende que "tu negocio conserva su personalidad".
- **Tipografía:** Plus Jakarta Sans (marca). Para no caer en lo genérico, el carácter sale de **escala y peso**: titulares muy grandes, tracking apretado, contraste fuerte con texto de lectura pequeño. *Decisión abierta:* ¿una display de apoyo solo para titulares? (ver §8).
- **Textura:** la rejilla de 15 min como trama sutil; grano muy leve opcional sobre las superficies oscuras (Noir/cierre).
- **Fotografía:** si se usa, real y local (manos de barbero, mostrador de un salón mexicano), nunca stock genérico. Para el MVP, la ilustración "bloques de tiempo" + UI real bastan.
- **Formas:** radios del sistema (`rounded-card` 20px, `rounded-control` 12px) y sombras `shadow-card/lift`, para que landing y producto se sientan la misma marca.

---

## 7. Consideraciones técnicas (para cuando toque construir)

- Vive en `src/app/(marketing)/` y reemplaza la redirección actual de `/` (hoy: con sesión → `/app`, sin sesión → `/login`). Decidir si un dueño con sesión ve la landing con "Ir a mi panel" o se redirige.
- Preferir CSS (scroll timelines + `@supports`) e IntersectionObserver. Si hace falta una librería para la escena fija o resortes, evaluar una sola y ligera (p. ej. Motion) y medir el peso; no meter GSAP + Lenis + Three.js "por si acaso". No usar smooth-scroll que secuestre el scroll nativo (rompe accesibilidad y se siente mal en iPhone).
- La demo de reserva usa disponibilidad simulada en el cliente (o el motor puro `availability.ts` con datos fijos): **nunca** pega a la base ni crea citas.
- Los teléfonos/pantallas se componen con los componentes reales (`ThemeScope`, tokens `th-*`), así la landing nunca se desfasa del producto.
- SEO: metadatos, Open Graph con imagen propia, JSON-LD `SoftwareApplication`. Dejar preparada la ruta para landings por industria.
- Medición: definir el evento de conversión (registro iniciado/terminado) antes de lanzar.

---

## 8. Decisiones tomadas (9 dic 2026)

| # | Tema | Decisión |
|---|---|---|
| 1 | Precios | **Gratis durante el piloto.** La sección "Precios" pasa a ser **"Programa piloto"**: el objetivo es que el visitante se registre ya. Ver §8.1. |
| 2 | Titular | **"Tu negocio. Tu tiempo. En orden."** es el H1. La promesa concreta ("tus clientes reservan solos") va de subtítulo. |
| 3 | Tipografía | Plus Jakarta Sans para interfaz y lectura; **una display de apoyo solo para titulares**. Propuesta: Fraunces (ver §8.2). |
| 4 | Salud | **Omitir** de la landing hasta que estén activas (ver §8.3). |
| 5 | Negocio de ejemplo | **Ficticio** ("Barbería Don Ruy" u otro; ver §8.4). |
| 6 | Escena chat → agenda | **Entra en la primera versión.** |
| 7 | `/` con sesión | **Landing con botón "Ir a mi panel"** (ver §8.5). |

### 8.1 El piloto como motor de registro

- CTA principal en todas partes: **"Crear mi agenda gratis"** (barra, hero, tras la demo de reserva, cierre). Secundario: "Ver un perfil de ejemplo".
- Sección "Programa piloto" en lugar de precios: qué incluye (todo lo del MVP), qué pedimos a cambio (que lo uses de verdad y nos cuentes qué mejorar) y qué pasa después. **El texto de "qué pasa después" lo tienes que definir tú**: no afirmaré cosas que no sean ciertas (precio de lanzamiento, "gratis para siempre", cupo limitado). Si de verdad habrá un beneficio para pilotos (p. ej. precio preferente, contacto directo contigo), es el mejor argumento de conversión; si el cupo es limitado, decir el número real.
- Reducir fricción: "5 minutos desde tu celular", "sin tarjeta", "tus clientes no necesitan cuenta". Un solo campo de arranque en el hero (nombre del negocio → se ve su link y su perfil en vivo) y que el botón lleve a `/registro` con ese nombre ya puesto.
- Acompañamiento humano como diferenciador del piloto: línea directa por WhatsApp contigo (FORMA/01). Eso no lo ofrece ninguna plataforma grande.

### 8.2 Tipografía display

Criterio: cálida (acompaña papel + terracota), con carácter propio, que se pueda alojar localmente con `next/font/local` y que funcione en Workers. **Propuesta: Fraunces** (variable, con eje "soft" para suavizar), usada solo en titulares y cifras grandes, con una palabra en cursiva como acento. Alternativas a comparar en una hoja de pruebas antes de decidir: Bricolage Grotesque (más moderna) e Instrument Serif (más editorial, pero ya muy vista). Se decide mirándolas con el copy real, no en abstracto.

### 8.3 Salud

Recomendación: **omitirla**, no poner "próximamente". Razones: (a) están apagadas por revisión legal pendiente (`HEALTH_CATEGORIES_ENABLED`), y anunciarlas en una página pública adelanta algo que aún no se puede cumplir; (b) un "próximamente" invita a registrarse a quienes hoy no podrán usarlo; (c) agregarlas después es trivial. La franja "Para quién" usa barberías, uñas, estilistas, spa, pestañas y cierra con "y cualquier negocio que trabaje con citas". Cuando se activen, se suman con su copy revisado por legal.

### 8.4 Negocio ficticio

Se inventa uno, y se rotulará discretamente como **"Ejemplo"** (en la demo y en el perfil de muestra) para no hacerlo pasar por un cliente real. Nada de reseñas, cifras de uso ni logos inventados.

### 8.5 Qué pasa en `/`

La PWA ya abre en `/app` (`start_url` del manifest), así que quien la instaló **no** pasa por la landing. Por eso `/` puede ser la landing para todos; con sesión, el botón de la barra y del hero cambia a **"Ir a mi panel"**. Esto también ayuda al SEO y a compartir el link. El botón se resuelve en una isla cliente mínima (la página queda estática; decidirlo en el servidor volvería dinámica la ruta más visitada). Ver `LANDING_PLAN.md`.

### Pendientes para la siguiente ronda

1. Texto de "qué pasa después del piloto" y si hay cupo limitado (§8.1).
2. Confirmar la tipografía display viendo una hoja de pruebas (§8.2).
3. Nombre y giro del negocio ficticio (propongo barbería: es el caso más reconocible y fotografiable).
4. Los enlaces legales del pie (`/terminos`, `/privacidad`) están detrás de `LEGAL_PUBLISHED`: la landing no debe salir a producción antes de que el legal esté publicado, o el pie debe omitirlos mientras tanto.

---

## Fuentes

- Fresha: [página para salones](https://www.fresha.com/for-business/salon), [precios](https://fresha.com/pricing), [referencia de estilo (Refero)](https://styles.refero.design/style/066625ba-0d8d-472e-8240-4026ed7bb94e), [G2](https://www.g2.com/products/fresha/discuss)
- Booksy: [biz.booksy.com](https://biz.booksy.com/), [caso de estudio Elegant Seagulls](https://elegantseagulls.com/case-studies/booksy), [Made in Webflow](https://webflow.com/made-in-webflow/website/booksy-biz)
- AgendaPro: [software para barberías MX](https://agendapro.com/mx/barberia/software-para-barberias), [software para agendar citas](https://agendapro.com/mx/software-para-agendar-citas), [agenda online](https://agendapro.com/mx/agenda-online)
- Precios MX: [Kosmo, apps de recordatorios por WhatsApp](https://kosmo.com.mx/blog/apps-recordatorios-citas-whatsapp), [Wellbloom](https://wellbloom.org/mx/software-para-nutriologos), [HuliPractice](https://www.hulipractice.com/mx/productos/recordatorios-citas), [Agendara](https://agendara.app/)
- Cal.com: [análisis de su sistema de diseño (shadcn.io)](https://www.shadcn.io/design/cal), [webdesignhot DESIGN.md](https://www.webdesignhot.com/design.md/cal-com/), [Pixelean, ejemplos SaaS 2026](https://pixelean.com/blog/saas-website-examples/)
- Tendencias y anti-"slop": [SaaSFrame, tendencias 2026](https://www.saasframe.io/blog/10-saas-landing-page-trends-for-2026-with-real-examples), [Framer, mejores sitios SaaS](https://www.framer.com/blog/best-saas-websites/), [Veza Digital](https://vezadigital.com/post/best-saas-homepage-design-examples), [Design+Code, evitar AI slop](https://designcode.io/articles/avoid-ai-slop-vibe-coded-landing-pages), [Superdesign, 6 señales](https://superdesign.dev/blog/fix-generic-ai-landing-page), [Unslop UI, fuentes y colores](https://unslopui.org/blog/best-fonts-colors-avoid-ai-look-saas-landing-page)
- Soporte de navegadores: [WebKit, Interop 2026](https://webkit.org/blog/17818/announcing-interop-2026/), [uicookies](https://uicookies.com/css-scroll-driven-animations/), [refracttools](https://refracttools.com/blog/css-techniques/scroll-driven-animations-css/)
