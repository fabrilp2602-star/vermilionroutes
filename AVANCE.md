## [2026-12-12] - Vermilion - Codex
**Qué se hizo:** Se preparó un commit con los cambios pendientes del sitemap, `package.json` y la carpeta `automation/`, y se configuró como destino `fabrilp2602-star/vermilionroutes`.
**Resultado:** El commit local quedó listo, pero GitHub rechazó el push con HTTP 403 porque la cuenta autenticada no tiene permisos sobre el repositorio destino.
**Skills usadas/modificadas:** registrar-avance.
**Próximos pasos:** Autenticar una cuenta con acceso al repositorio o agregar la cuenta actual como colaborador y ejecutar el push.
**Archivos modificados:** C:/dev/proyectos/vermilion/app/sitemap.ts; C:/dev/proyectos/vermilion/package.json; C:/dev/proyectos/vermilion/automation/; C:/dev/proyectos/vermilion/AVANCE.md

## [2026-12-16] - Vermilion - Codex
**Qué se hizo:** Se analizaron seis PDF de viajes de estudios a Ecuador, en español y chino, y se creó un mapa comparativo de modalidades, itinerarios, precios, inclusiones, exclusiones y discrepancias.
**Resultado:** Quedaron documentadas las tres modalidades históricas de 22 días y las alertas que deben verificarse antes de publicar o vender el contenido.
**Skills usadas/modificadas:** pdf; registrar-avance.
**Próximos pasos:** Verificar precios, disponibilidad, operadores y discrepancias del original antes de convertirlo en contenido comercial.
**Archivos modificados:** C:/dev/proyectos/vermilion/docs/mapa-estudios-ecuador-pdfs.md; C:/dev/proyectos/vermilion/AVANCE.md

## [2026-12-16] - Vermilion - Codex
**Qué se hizo:** Se rediseñaron los selectores y descargas de la página de estudios con la paleta del hero, sin precios en los botones, Premium sobre fondo claro con icono negro y CTA de descarga centrado. El itinerario dejó de agrupar días por zona y ahora muestra una línea de tiempo con animación reversible, imágenes relacionadas con cada día o icono de fallback.
**Resultado:** `/es/estudios-ecuador` y `/es/tours/ecuador-galapagos-12days` conservan el flujo de itinerario individual; las imágenes ya no se estiran para igualar el texto ni se repite una foto genérica. Lint de los archivos tocados y `npm run build` con Turbopack (540 páginas) pasaron.
**Skills usadas/modificadas:** modularidad-archivos; registrar-avance.
**Próximos pasos:** Revisar el render en el navegador y ajustar detalles visuales adicionales según feedback de Pablo.
**Archivos modificados:** C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/EstudiosHero.tsx; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/EstudiosProgram.tsx; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/ItinerarioDias.tsx; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/ItinerarioTimeline.tsx; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/DescargasPdf.tsx; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_lib/ui.ts; C:/dev/proyectos/vermilion/components/tours/itinerary/TourItineraryDay.tsx; C:/dev/proyectos/vermilion/components/tours/itinerary/itineraryImages.ts; C:/dev/proyectos/vermilion/AVANCE.md

## [2026-12-16] - Vermilion - Codex
**Qué se hizo:** Se refinó la composición final del programa: precio inferior a la derecha, VIP con icono negro sin recuadro, bloque PDF con texto a la izquierda y tres botones compactos a la derecha, e imágenes únicas centradas verticalmente en el timeline.
**Resultado:** Los botones PDF redujeron su altura, los días pueden mostrar hasta dos imágenes pertinentes sin repetir recursos ya usados y el fallback sigue siendo un icono. Lint y build Turbopack con 540 páginas pasaron.
**Skills usadas/modificadas:** modularidad-archivos; registrar-avance.
**Próximos pasos:** Esperar revisión visual de Pablo.
**Archivos modificados:** C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/EstudiosProgram.tsx; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/DescargasPdf.tsx; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/ItinerarioResumen.tsx; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/ItinerarioTimeline.tsx; C:/dev/proyectos/vermilion/components/tours/itinerary/TourItineraryDay.tsx; C:/dev/proyectos/vermilion/AVANCE.md

## [2026-12-16] - Vermilion - Codex
**Qué se hizo:** Se eliminó la barra horizontal del hero y se organizaron sus cuatro acciones en una cuadrícula 2×2: reservar, WhatsApp, ver el programa y agendar una llamada mediante la agenda pública de Google Calendar. Se añadió al popup de reserva un botón para volver a consultar las tres modalidades y sus precios, y las imágenes múltiples de un día ahora se apilan verticalmente.
**Resultado:** El hero ya no desborda horizontalmente, la agenda queda disponible para viajeros que no usan WhatsApp, el popup ofrece acceso directo a los precios y dos imágenes del mismo día respetan la composición una sobre otra. Lint dirigido y `npm run build` con Turbopack (540 páginas) pasaron.
**Skills usadas/modificadas:** modularidad-archivos; registrar-avance.
**Próximos pasos:** Esperar revisión visual de Pablo.
**Archivos modificados:** C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/EstudiosHero.tsx; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/ReservaEstudioModal.tsx; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/ItinerarioTimeline.tsx; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_lib/ui.ts; C:/dev/proyectos/vermilion/AVANCE.md

## [2026-12-16] - Vermilion - Codex
**Qué se hizo:** Se añadieron fotografías específicas de El Panecillo y la Mitad del Mundo con atribución visible, proporciones nativas y licencias Creative Commons enlazadas. Se corrigió el SEO de la página de estudios para eliminar el año obsoleto 2023, retirar meta keywords y enriquecer el JSON-LD con WebPage, WebSite, BreadcrumbList y las tres ofertas de viaje.
**Resultado:** El timeline identifica visualmente los dos lugares del itinerario, conserva los créditos debajo de cada foto y la página comunica a buscadores y asistentes de IA un programa vigente 2026–2027 con URL canónica, hreflang, precios e itinerarios estructurados. Lint y `npm run build` con Turbopack (540 páginas) pasaron.
**Skills usadas/modificadas:** modularidad-archivos; registrar-avance.
**Próximos pasos:** Publicar el commit en el remoto autorizado y revisar la página en producción.
**Archivos modificados:** C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/ItinerarioTimeline.tsx; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_lib/ui.ts; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_lib/jsonld.ts; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/page.tsx; C:/dev/proyectos/vermilion/public/images/tours/landmarks/el-panecillo-quito.jpg; C:/dev/proyectos/vermilion/public/images/tours/landmarks/mitad-del-mundo.jpg; C:/dev/proyectos/vermilion/docs/estudios-image-attributions.md; C:/dev/proyectos/vermilion/AVANCE.md

## [2026-12-16] - Vermilion - Codex
**Qué se hizo:** Se separaron las actividades de estudios por horario y continuación cuando corresponden a lugares distintos; cada tarjeta conserva el orden título, imagen, texto y servicios. Se agregó i18n de interfaz y metadatos para los ocho idiomas, se retiraron las fechas históricas de los datos visibles y se corrigió el título de Baños en la modalidad Valor. El generador conserva la justificación de párrafos y ahora sirve tres opciones PDF por modalidad e idioma soportado por los textos fuente.
**Resultado:** Se regeneraron los tres PDF chinos y se eliminaron los seis PDF duplicados antiguos. `npm run build` terminó con código 0 y generó 540 páginas; Turbopack reportó advertencias de trazado dinámico de archivos para la ruta PDF. La compilación salta la validación de tipos; siguen pendientes tres errores previos de tipos en los datos localizados. La interfaz cubre los ocho idiomas, pero los itinerarios completos solo tienen textos fuente en español, inglés y chino; francés, alemán, italiano, portugués y japonés usan el texto inglés.
**Skills usadas/modificadas:** pdf-profesional-verificado; registrar-avance.
**Próximos pasos:** Completar traducciones editoriales del itinerario para los cinco idiomas que hoy muestran texto inglés y revisar el diseño móvil en navegador.
**Archivos modificados:** C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/DescargasPdf.tsx; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/DiaFila.tsx; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/ItinerarioTimeline.tsx; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_lib/data.ts; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_lib/i18n.ts; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_lib/jsonld.ts; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_lib/types.ts; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_lib/ui.ts; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/page.tsx; C:/dev/proyectos/vermilion/app/api/estudios-pdf/[modalidad]/route.ts; C:/dev/proyectos/vermilion/data/estudios/ecuador-2023/dias-economico.json; C:/dev/proyectos/vermilion/data/estudios/ecuador-2023/dias-lujo.json; C:/dev/proyectos/vermilion/data/estudios/ecuador-2023/dias-valor.json; C:/dev/proyectos/vermilion/public/estudios; C:/dev/proyectos/vermilion/scripts/estudios/prepare-study-pdf.ts; C:/dev/proyectos/vermilion/scripts/generate-all-pdfs.ts; C:/dev/proyectos/vermilion/scripts/generate-estudios-pdfs.ts; C:/dev/proyectos/vermilion/scripts/pdf/pdf-days.ts; C:/dev/proyectos/vermilion/types/index.ts; C:/dev/proyectos/vermilion/AVANCE.md

## [2026-12-16] - Vermilion - Codex
**Qué se hizo:** Se publicó el trabajo de la página de estudios, sus recursos, la mejora SEO y las imágenes atribuidas en `origin/master`.
**Resultado:** GitHub confirmó `master` en `065f705` y el árbol de trabajo conserva únicamente las dos capturas temporales sin seguimiento.
**Skills usadas/modificadas:** registrar-avance.
**Próximos pasos:** Revisar la URL de producción cuando Vercel termine el despliegue.
**Archivos modificados:** C:/dev/proyectos/vermilion/AVANCE.md

## [2026-12-16] - Vermilion - Codex
**Qué se hizo:** Se corrigió la justificación real de los párrafos en los generadores de PDF, distribuyendo el espacio entre palabras y conservando la última línea de cada párrafo con alineación normal. Se regeneraron las seis variantes de los PDF de estudios.
**Resultado:** Las páginas interiores y la descripción inicial de los PDF en español quedan justificadas sin palabras pegadas, desbordamientos ni cambios de contenido. `npm run estudios:pdf` y `npm run build` con Turbopack (540 páginas) pasaron. El chequeo independiente de TypeScript mantiene tres errores previos de tipado en los datos localizados de estudios.
**Skills usadas/modificadas:** pdf; pdf-profesional-verificado; registrar-avance.
**Próximos pasos:** Revisar en navegador la descarga final si Pablo quiere validar otra modalidad o idioma.
**Archivos modificados:** C:/dev/proyectos/vermilion/lib/pdfGenerator.ts; C:/dev/proyectos/vermilion/scripts/generate-all-pdfs.ts; C:/dev/proyectos/vermilion/scripts/generate-single-pdf.ts; C:/dev/proyectos/vermilion/scripts/pdf/pdf-days.ts; C:/dev/proyectos/vermilion/scripts/pdf/pdf-layout.ts; C:/dev/proyectos/vermilion/public/estudios/Vermilion_Estudios_Ecuador_economico_es.pdf; C:/dev/proyectos/vermilion/public/estudios/Vermilion_Estudios_Ecuador_economico_zh.pdf; C:/dev/proyectos/vermilion/public/estudios/Vermilion_Estudios_Ecuador_lujo_es.pdf; C:/dev/proyectos/vermilion/public/estudios/Vermilion_Estudios_Ecuador_lujo_zh.pdf; C:/dev/proyectos/vermilion/public/estudios/Vermilion_Estudios_Ecuador_valor_es.pdf; C:/dev/proyectos/vermilion/public/estudios/Vermilion_Estudios_Ecuador_valor_zh.pdf; C:/dev/proyectos/vermilion/AVANCE.md

## [2026-12-16] - Vermilion - Codex
**Qué se hizo:** Se corrigió exclusivamente la experiencia móvil de ambas secciones: los tours individuales ahora siguen `día/título → imagen → texto → chips`; estudios recupera su línea de tiempo móvil y muestra cada bloque como `título del día → imagen del lugar → texto`, intercalando la segunda imagen cuando corresponde.
**Resultado:** Se conserva la alternancia y composición de escritorio, se respetan las proporciones nativas de las imágenes y los colores propios de estudios. `npm run build` con Turbopack (540 páginas) y lint dirigido pasaron.
**Skills usadas/modificadas:** modularidad-archivos; registrar-avance.
**Próximos pasos:** Publicar el commit en el remoto autorizado y revisar las dos rutas en móvil.
**Archivos modificados:** C:/dev/proyectos/vermilion/components/tours/TourItinerary.tsx; C:/dev/proyectos/vermilion/components/tours/itinerary/TourItineraryDay.tsx; C:/dev/proyectos/vermilion/components/tours/itinerary/itineraryImages.ts; C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador/_components/ItinerarioTimeline.tsx; C:/dev/proyectos/vermilion/AVANCE.md

## [2026-12-17] - Vermilion - Codex
**Qué se hizo:** Menú móvil plegable, catálogo de alojamientos enlazado, actividades y fotos compartidas en web y PDF.
**Resultado:** Build 540/540 con advertencias de trazado.
**Skills usadas/modificadas:** modularidad-archivos, registrar-avance.
**Próximos pasos:** Completar traducciones y fotografías autorizadas y comprobar producción.
**Archivos modificados:** C:/dev/proyectos/vermilion/app/[locale]/hoteles-y-cruceros, C:/dev/proyectos/vermilion/data/stays.ts, C:/dev/proyectos/vermilion/components/layout/NavbarWithReservations.tsx, C:/dev/proyectos/vermilion/app/[locale]/estudios-ecuador, C:/dev/proyectos/vermilion/scripts/estudios/prepare-study-pdf.ts
