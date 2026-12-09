# Landing de AgendoMX — Plan de construcción por etapas

Estado: **propuesta, pendiente de tu confirmación** (CLAUDE.md §12). Sin código escrito.
Base: `LANDING_RESEARCH.md` (dirección creativa y decisiones). Rama de trabajo: `claude/busy-cray-xr5d1x`.

## Decisiones ya tomadas

H1 = "Tu negocio. Tu tiempo. En orden." · Gratis durante el piloto con **precio preferente** para pilotos · Fraunces solo en titulares (Plus Jakarta Sans para todo lo demás) · Salud omitida · Negocios de ejemplo ficticios: **barbería y salón de belleza** · Escena chat → agenda en la v1 · `/` es la landing para todos, con "Ir a mi panel" si hay sesión.

## Reglas de construcción (aplican a todas las etapas)

- Mobile-first a 375 px; después 768 y 1440. Cada etapa se revisa con capturas a 375 y 1440 (Playwright local) antes de dar la etapa por terminada.
- **Cero dependencias nuevas** salvo que una etapa lo justifique por escrito (CSS scroll timelines + IntersectionObserver + `requestAnimationFrame`). Nada de smooth-scroll que secuestre el scroll, ni GSAP/Three.js.
- La página es **estática** (sin trabajo de servidor por visita). Para "Ir a mi panel" se usa una isla cliente mínima que consulta la sesión; con ancho fijo para que no mueva el layout. *(Corrige la nota de `LANDING_RESEARCH.md` §8.5, que proponía decidirlo en el servidor: eso volvería dinámica la ruta más visitada y gastaría CPU del Worker.)*
- Textos en `src/lib/copy/landing.ts` (convención del repo). Código en inglés, UI en español de México.
- Animar solo `transform` y `opacity`. Todo bajo `@supports` y `prefers-reduced-motion`; sin JS la página se lee completa.
- Antes de cerrar cada etapa: `pnpm lint && pnpm typecheck && pnpm test`. Commits pequeños (Conventional Commits). No se abre PR si no lo pides.
- La demo de reserva **nunca** toca la base de datos ni crea citas.

## Estado

| Etapa | Estado |
|---|---|
| E0 Fundaciones | **Hecha** (9 dic 2026) |
| E1 Esqueleto estático con copy real | **Hecha**, pendiente de tu revisión de copy y jerarquía |
| E2–E7 | Pendientes |

Notas de lo construido en E0/E1 (desviaciones y detalles respecto al plan):
- Fraunces se aloja en el repo (`src/components/landing/fonts/`, licencia OFL incluida), subconjunto latino con eje `opsz`. La cursiva es una familia aparte y sin precarga, porque solo sirve a la palabra de acento.
- `/` vive en `src/app/(landing)/` (su propio árbol); `(marketing)` queda para los textos legales. Se eliminó `src/app/page.tsx`.
- **`/` es `force-dynamic`, no estática**: el pie muestra los enlaces legales según `LEGAL_PUBLISHED`, una variable de runtime, y una página prerenderizada la congelaría en el build. La página no consulta datos, así que el costo es bajo; se mide en E6 (alternativa: isla cliente para esos dos enlaces).
- El botón "Ir a mi panel" sí es una isla cliente (`session-switch.tsx`): no hay consulta a la base de datos por visita.
- `reveal` por scroll y la luz del puntero (`--mx/--my`) están definidos en `landing.css` pero **aún no se usan**; la primera animación real llega en E2.
- Los textos viven en `src/lib/copy/landing.ts`; `landing.test.ts` impide mencionar categorías de salud o prometer lo que el producto no hace, y bloquea el lanzamiento (`LANDING_LAUNCH=1`) mientras el precio preferente no esté definido.
- Los E2E de la landing se escriben en E6 (los existentes no tocan `/`).
- En desarrollo local, `/api/auth/get-session` responde 500 si falta `BETTER_AUTH_SECRET`; la página no se rompe (muestra la versión de visitante).

## Etapas

### E0 · Fundaciones (S)
- Cargar Fraunces con `next/font/local` (mismos criterios que Jakarta; archivos con licencia OFL dentro del repo; subconjunto latino, solo los pesos/ejes usados).
- Tokens de la landing (papel cálido, Charcoal, terracota) acotados a un scope propio para no alterar panel ni temas de negocio.
- Utilidades de movimiento en `globals.css` (reveal por scroll con `animation-timeline: view()` + fallback, variables `--mx/--my`, apagado con `prefers-reduced-motion`).
- Revisar `(marketing)/layout.tsx` y cómo conviven `/terminos` y `/privacidad` con la nueva portada.
- **Salida:** `/` sigue funcionando igual; la tipografía y los tokens existen y están probados; no hay regresiones en panel ni páginas públicas.

### E1 · Esqueleto estático con el copy real (M)
- Todas las secciones de `LANDING_RESEARCH.md` §4 sin animación: barra, hero, problema, 3 pasos, temas, reserva, panel, "lo que no hacemos", para quién, programa piloto, preguntas, cierre y pie.
- Botón de sesión (isla cliente), CTA "Crear mi agenda gratis" a `/registro`, metadatos básicos.
- Texto del programa piloto con **marcador visible** donde falta la condición exacta del precio preferente (ver "Necesito de ti").
- **Salida:** página completa, legible y utilizable a 375 px sin una sola animación. Aquí se revisa **copy y jerarquía**, que es lo más barato de cambiar.

### E2 · Hero y reacción al puntero (M)
- Titular que se acomoda en la rejilla de 15 min (una vez, al cargar).
- Teléfono con el perfil de la **barbería de ejemplo** dibujado en HTML con los componentes y tokens reales.
- Rejilla de fondo que ilumina la celda bajo el cursor; tilt del teléfono; CTA con efecto magnético leve. Todo solo con `(hover: hover) and (pointer: fine)`.
- Campo "nombre de tu negocio" → link `agendomx.com/tu-negocio` en vivo. **Por resolver en esta etapa:** cómo llega ese nombre al onboarding (propuesta: `localStorage` local hasta el paso 1, nunca al servidor; hay que confirmar que el flujo de registro y verificación de correo lo permita).
- **Salida:** hero se siente "vivo" en computadora y es igual de claro y rápido en celular; LCP = texto; sin salto de layout.

### E3 · Escena chat → agenda (L, la de mayor riesgo)
- Escena fija con scroll: los mensajes del chat de WhatsApp se vuelven bloques de la agenda y el chat se vacía. Estados discretos mapeados al progreso del scroll, no interpolación total.
- Versión de celular pensada primero (altura dinámica del viewport en iPhone/Android, barras del navegador).
- Fallback sin soporte o con movimiento reducido: secuencia estática de 3 cuadros.
- **Salida:** se prueba en un iPhone y un Android de gama media reales (no solo en el emulador); 60 fps; no atrapa el scroll. Si no cumple, se simplifica **aquí**, antes de construir lo demás encima.

### E4 · Temas y demo de reserva en vivo (L)
- Selector de los 6 temas sobre el **salón de belleza** de ejemplo (la barbería vive en el hero), con `ThemeScope` y los tokens `--t-*` reales; transición de color; en celular cambia al avanzar el scroll.
- Mini asistente servicio → día → hora con disponibilidad **simulada** (datos fijos). Primero se evalúa cuánto de `components/booking` y `components/public` se reutiliza con datos de ejemplo; si arrastra dependencias del servidor, se dibuja una versión ligera con el mismo aspecto.
- Hora "ocupada" → "Ese horario acaba de ocuparse, elige otro" (la regla de cero citas dobles contada sin tecnicismos); confirmación final con CTA de registro.
- **Salida:** completar la reserva de prueba toma menos de 15 s desde el celular; contraste AA en los 6 temas; peso de JS de la landing medido y dentro del presupuesto (propuesta: ≤ 120 kB gzip de JS en la primera carga).

### E5 · Resto de secciones con movimiento (M)
- Pasos con línea de progreso, panel "Hoy/Mañana" con línea "ahora" y botón de WhatsApp con la burbuja del mensaje, franja "Para quién", cierre con la rejilla que se llena.
- Programa piloto, preguntas frecuentes (`<details>`), pie con "Diseñado y desarrollado por FORMA/01.".
- **Salida:** ninguna sección con animación que no demuestre algo; densidades distintas entre secciones.

### E6 · Pulido y calidad (M)
- Auditoría de accesibilidad (axe a 375 px, teclado, lector de pantalla en lo esencial), movimiento reducido, contraste.
- Rendimiento: LCP, CLS, INP, peso total; prueba en red 4G lenta.
- E2E en `tests/e2e/` (a 375 px): CTA lleva a registro, botón "Ir a mi panel" con sesión, demo de reserva completa, sin desbordamiento horizontal. El E2E existente no debe romperse (hoy espera la redirección de `/`).
- SEO: metadatos, imagen Open Graph propia, JSON-LD `SoftwareApplication`, `sitemap`/`robots`.
- Medición: definir el evento de conversión (registro iniciado/terminado) sin cookies de seguimiento ni datos personales.
- **Salida:** auditorías limpias y pruebas en verde; revisión visual final contigo.

### E7 · Lanzamiento (S, depende de legal)
- Primero en **staging** (ahí `LEGAL_PUBLISHED` ya está encendida).
- A producción solo cuando legal esté publicado (ver abajo). Si quieres adelantar la landing sin abrir registros, la alternativa es publicarla con el CTA "Quiero ser piloto" a una lista de espera: **requeriría decidir dónde se guardan esos correos y su aviso de privacidad**, y hoy no existe ese flujo (fuera de alcance si no lo pides).
- Reemplazar la redirección actual de `/` y retirar el marcador del precio preferente.

## Qué necesito de ti (no bloquea E0–E2)

1. **Condiciones del precio preferente:** qué precio o descuento, por cuánto tiempo y desde cuándo (no inventaré cifras). También conviene que los términos incluyan una cláusula de "programa piloto" revisada por el abogado, porque es una promesa comercial.
2. **Nombres de los negocios de ejemplo** (propongo "Barbería Don Ruy" y un salón de nombre similar), o que los invente yo.
3. **WhatsApp o correo de contacto** del piloto para el pie y las preguntas frecuentes.
4. **Prueba en dispositivos reales:** en E3 y E6 necesito que pruebes en tu celular desde staging y me cuentes (o me mandes video) cómo se siente.
