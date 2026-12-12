/* =========================================================
   DATOS DE LA TIENDA — MAISON
   Todo lo que se edita está en este archivo:
   WhatsApp, nombre, mundos (Badass / Martir Atelier), líneas, productos y pack.
   ========================================================= */

window.CONFIG = {
  // Código de país + número, sin "+", espacios ni guiones. Ej. Perú: "51987654321"
  whatsapp: "51936659911",
  store: "MAISON",
  tagline: "Dos mundos · Una sola esencia",
  email: "maison.pe.dandy@gmail.com",
  city: "Nuevo Chimbote, Perú",
  // Responsable de la tienda (aparece en Términos, Privacidad, Uso de datos y Libro de Reclamaciones)
  titular: "Daniel Samir Zolorzano Chavez",
  ruc: "10764152285",
  domicilioLegal: "Urb. Luis Felipe De Las Casas, Mz. D Lt. 09, Bellamar, Nuevo Chimbote, Santa, Áncash",
  hours: "Atención 24 horas",
  envio: 10,                 // envío a domicilio (S/)
  envioGratisPrendas: 2,     // envío a domicilio gratis llevando esta cantidad de prendas o más (con menos se cobra «envio»)
  // Reto MAISON (va al final del mensaje de «Entregado» del panel): el cliente sube una historia con su prenda, nos etiqueta
  // y etiqueta a 2 amigos → puntos, una vez por pedido. Las reglas también están en Ayuda (#reto).
  reto: { puntos: 10, usuario: "@maison.pe_dandy", horas: 48 },
  // Entregas (especificación V2.1 del 29/11/2026). Se cuentan desde que se APRUEBA el pago en el panel, con la hora de Perú.
  // Estos son los valores iniciales: se cambian en el panel → Entregas, y lo que se guarde ahí manda. Horas "HH:MM" de 24 horas.
  // Días: 0 = domingo, 1 = lunes … 6 = sábado. Los feriados (con sus excepciones) también se editan en el panel.
  reglas: {
    v: 2,
    repartoDesde: "16:00",       // jornada de reparto a domicilio (Chimbote y Nuevo Chimbote): de 4…
    repartoHasta: "20:00",       // …a 8 p. m.
    corteLocal: "16:00",         // stock en tienda: aprobado antes → se entrega hoy
    cierre: "20:00",             // de corteLocal a cierre → mañana (hoy solo coordinando por WhatsApp); desde el cierre → mañana
    repartoDias: [0, 1, 2, 3, 4, 5, 6], // días que MAISON reparte
    corte: "15:00",              // EZZETA (Lima): aprobado antes → se prepara ese día; a esta hora o después → próximo ciclo
    ezzetaDias: [1, 2, 3, 4, 5, 6],     // días que EZZETA prepara y despacha (lunes a sábado)
    remision: "17:00",           // EZZETA entrega a Shalom
    shalomSale: "20:00",         // Shalom sale de Lima
    diasTransito: 1,             // días hasta Nuevo Chimbote
    llegaDesde: "12:00",         // llegada estimada a Nuevo Chimbote: de 12…
    llegaHasta: "15:00",         // …a 3 p. m.
    shalomDias: [1, 2, 3, 4, 5, 6],     // días que Shalom Nuevo Chimbote deja recoger por la tarde (domingos y feriados cierra a mediodía)
    diasProvincia: 2,            // provincia: días hasta la agencia Shalom del cliente (sale con el mismo corte y días de despacho)
    // Fase 2: cupos de reparto a domicilio (suman stock en tienda, por pedido y mixtos) y bloques de hora
    cuposDia: 10,                // entregas por día (un día puede tener otro cupo o bloques cerrados: panel → Entregas › Ocupación)
    cuposBloque: 3,              // entregas por bloque
    bloqueMin: 60,               // duración de cada bloque (de 4 a 8 p. m. → 4–5, 5–6, 6–7 y 7–8 p. m.)
    franjaMin: 240,              // horarios que elige el cliente al pedir: la jornada en tramos de estos minutos
                                 // (de 8 a. m. a 8 p. m. en 240 → de 8 a 12, de 12 a 4 y de 4 a 8; de 4 a 8 p. m. → un solo horario)
    prepMin: 60,                 // preparación mínima antes del bloque (aprobado a las 3:59 p. m. → bloque de 5 a 6 p. m.)
    hoyCoordinado: true,         // «Lo quiero ya» / «¿Lo quieres hoy?» (stock en tienda): hasta el cierre, si hoy queda cupo, se pide la entrega hoy por WhatsApp
    feriados: [],                // [{ f: "2026-12-08", ezzeta: 0, shalom: 0, reparto: 1 }] → los envía la base
  },
  recojoActivo: false,       // recojo en tienda: false = por ahora no se ofrece (para volver a ofrecerlo, cambiar a true)
  recojo: "Urb. Luis Felipe De Las Casas, Mz. D Lt. 09, Bellamar, Nuevo Chimbote",   // dirección de la tienda para recojo
  recojoRef: "",                                 // referencia para llegar (opcional)
  distritos: ["Chimbote", "Nuevo Chimbote"],   // envío a domicilio solo a estos distritos
  courier: "Shalom",                            // envío a provincia: el cliente recoge en una agencia de este courier
  provinciaCosto: "Según tarifa de Shalom",     // costo del envío a provincia (lo confirma el asesor)
  diasCambio: 2,
  social: { instagram: "https://www.instagram.com/maison.pe_dandy/", facebook: "https://www.facebook.com/profile.php?id=61595690223679", tiktok: "https://www.tiktok.com/@maison.pe_dandy" },
};

/* Los dos mundos de MAISON. Cada uno tiene su propia página (badass.html / martir.html).
   panel = foto del panel de la intro (debe ser igual a la primera foto de heroes para la transición) */
window.STYLES = {
  badass: {
    slug: "badass", name: "Badass", page: "badass.html", logo: "assets/marcas/badass.svg?v=1",
    tags: ["Urbano", "Oversize", "Boxy fit"],
    desc: "El lado urbano, cómodo y expresivo. Ropa pensada para el día a día, con actitud y libertad de movimiento.",
    short: "Urbano, cómodo y expresivo. Bassic y Bleesst.",
    lines: ["bassic", "bleesst"],
    panel: "clasico-negro-a.png",
    heroes: [
      { img: "clasico-negro-a.png", kicker: "Colección", title: "Badass", sub: "El lado urbano, cómodo y expresivo de MAISON." },
      { img: "canguro-melange-a.jpg", kicker: "Bassic", title: "Poleras Canguro", sub: "Con capucha y bolsillo canguro, de corte amplio y hombro caído." },
      { img: "polera-basica-acero-a.jpg", kicker: "Bassic", title: "Lo básico, siempre", sub: "Colores enteros, 100% algodón y comodidad para todos los días." },
    ],
    marquee: ["Badass", "Urbano", "Oversize", "Boxy fit", "Bassic", "Bleesst"],
    editorial: {
      img: "clasico-negro-c.png", kicker: "Manifiesto", title: "Libertad de movimiento",
      text: "Cortes amplios, telas gruesas y prendas pensadas para el día a día. Badass es para quienes visten como viven: con actitud y sin pedir permiso.",
    },
  },
  martir: {
    slug: "martir", name: "Martir Atelier", page: "martir.html", sub: "Maison Martir",
    tags: ["Refinado", "Estructurado", "Alta calidad"],
    desc: "El lado pesado, refinado y estructurado. Prendas de mayor calidad, con cortes precisos y una construcción impecable.",
    short: "Refinado y estructurado. Maison × Uomo Cattivo.",
    lines: ["uomo-cattivo"],
    panel: "luxury-negro-a.jpg",
    heroes: [
      { img: "luxury-negro-a.jpg", kicker: "Colección", title: "Martir Atelier", sub: "Prendas de mayor calidad, con cortes precisos y una construcción impecable." },
      { img: "business-verde-a.webp", kicker: "Maison × Uomo Cattivo", title: "Alta calidad", sub: "La colección creada junto a Uomo Cattivo." },
      { img: "business-beige-a.webp", kicker: "Atelier", title: "Hechos para durar", sub: "Polos de alta calidad, con cortes precisos y acabados cuidados." },
    ],
    quote: "La calidad no se explica, se siente.",
    editorial: {
      img: "business-negro-a.webp", kicker: "El atelier", title: "Construcción impecable",
      text: "Telas nobles, cortes precisos y acabados cuidados en cada costura. Martir Atelier es el lado más refinado de MAISON.",
    },
  },
};

/* Las líneas dentro de cada mundo. Badass = Bassic + Bleesst · Martir Atelier = Maison × Uomo Cattivo
   allies = (opcional) marcas con contrato de exclusividad: se muestran como "muy pronto" con su Instagram
   top = solo estas prendas (slugs) en el bloque de la línea, con su título; sin top se muestran todas */
window.LINES = {
  bassic: {
    slug: "bassic", name: "Bassic", estilo: "badass", tagline: "Lo básico, siempre.",
    desc: "Poleras básicas, canguro y CR en 20/1 y 100% algodón, y la casaca básica. Colores enteros y comodidad de todos los días.",
    points: ["Poleras básicas", "Poleras canguro", "Poleras CR", "Casaca básica", "Colores enteros", "20/1, 100% algodón"],
  },
  bleesst: {
    slug: "bleesst", name: "Bleesst", estilo: "badass", tagline: "El lado más atrevido.", logo: "assets/marcas/bleesst.svg?v=1",
    desc: "Jeans con actitud: baggy, mom, cargo, ballom y clásicos, y los nuevos jorts.",
    points: ["Jean baggy", "Mom jean", "Baggy cargo", "Jean ballom", "Jean clásico", "Jorts"],
  },
  "uomo-cattivo": {
    slug: "uomo-cattivo", name: "Uomo Cattivo", estilo: "martir", tagline: "La esencia de la alta calidad.", logo: "assets/marcas/mm.svg?v=1",
    collab: "Maison × Uomo Cattivo",
    desc: "La colección de polos de MAISON junto a Uomo Cattivo: Luxury, Monarca, Prime, Prime V, Business y Supremo, en alta calidad.",
    points: ["Polos Luxury", "Polos Monarca", "Polos Prime", "Polos Prime V", "Polos Business", "Polos Supremos"],
  },
};

/* Categorías = las carpetas de prendas de la marca, cada una dentro de su línea.
   tipo: "top" (polos y poleras), "abajo" (jeans, joggers, pantalones), "abrigo" (casacas) → lo usa el Pack.
   cover: foto de la tarjeta mientras la categoría no tenga productos cargados.
   La tienda solo muestra una categoría si tiene prendas visibles (las apagadas en el panel no cuentan) o si lleva pronto: true
   («Próximamente», para los ingresos nuevos). Las demás siguen aquí para el panel: si se vuelve a encender una prenda, su categoría reaparece. */
window.CATEGORIES = [
  /* BASSIC · lo básico, siempre */
  { slug: "polos-bassic",          name: "Polos Bassic",            linea: "bassic",       tipo: "top",    cover: null },
  /* Polos Bleesst va junto a Polos Bassic para que los polos en producción se vean juntos en "Compra por prenda" */
  { slug: "polos-bleesst",         name: "Polos Bleesst",           linea: "bleesst",      tipo: "top",    cover: null },
  { slug: "poleras-basicas",       name: "Poleras Básicas",         linea: "bassic",       tipo: "top",    cover: "polera-basica-negro-a.jpg" },
  { slug: "poleras-canguro",       name: "Poleras Canguro",         linea: "bassic",       tipo: "top",    cover: "canguro-verde-a.jpg" },
  { slug: "poleras-cr",            name: "Poleras CR",              linea: "bassic",      tipo: "top",    cover: "cr-verde-a.jpg" },
  { slug: "casacas-basicas",       name: "Casacas Básicas",         linea: "bassic",       tipo: "abrigo", cover: "basica-acero-a.png" },
  /* BLEESST · el lado más atrevido */
  { slug: "jean-clasicos",         name: "Jean Clásicos",           linea: "bleesst",      tipo: "abajo",  cover: "clasico-negro-a.png" },
  { slug: "casacas-bleesst",       name: "Casacas Bleesst",         linea: "bleesst",      tipo: "abrigo", cover: "bomber-verde-a.png" },
  { slug: "jean-baggy",            name: "Jean Baggy",              linea: "bleesst",      tipo: "abajo",  cover: "baggy-celeste-a.png" },
  { slug: "jean-ballom",           name: "Jean Ballom",             linea: "bleesst",      tipo: "abajo",  cover: "ballom-negro-a.png" },
  { slug: "mom-jean-street",       name: "Mom Jean Street",         linea: "bleesst",      tipo: "abajo",  cover: "mom-celeste-2-0-a.png" },
  { slug: "jogger-baggy-prime",    name: "Jogger Baggy Prime (Cargo)", linea: "bleesst",   tipo: "abajo",  cover: "cargo-beige-a.png" },
  { slug: "jorts",                 name: "Jorts",                   linea: "bleesst",      tipo: "abajo",  cover: "jort-cenizo-a.webp" },
  /* MAISON × UOMO CATTIVO · la esencia de la alta calidad */
  { slug: "polos-luxury",          name: "Polos Luxury",            linea: "uomo-cattivo", tipo: "top",    cover: "luxury-negro-a.jpg" },
  { slug: "polos-monarca",         name: "Polos Monarca",           linea: "uomo-cattivo", tipo: "top",    cover: "monarca-negro-a.jpg" },
  { slug: "polos-prime",           name: "Polos Prime",             linea: "uomo-cattivo", tipo: "top",    cover: "prime-arena-a.jpg" },
  { slug: "casacas-cattivo",       name: "Casacas",                 linea: "uomo-cattivo", tipo: "abrigo", cover: "bolonia-marron-a.webp" },
  { slug: "polos-perfect-business",name: "Polos Perfect Business",  linea: "uomo-cattivo", tipo: "top",    cover: "business-verde-a.jpg" },
  { slug: "pantalon-clasico-cattivo", name: "Pantalón Clásico Cattivo", linea: "uomo-cattivo", tipo: "abajo", cover: "pclasico-beige-a.webp" },
  { slug: "pantalon-sastre",       name: "Pantalón Sastre",         linea: "uomo-cattivo", tipo: "abajo",  cover: "sastre-azul-a.webp" },
  { slug: "polos-supremos",        name: "Polos Supremos",          linea: "uomo-cattivo", tipo: "top",    cover: "supremo-vino-a.webp" },
  { slug: "polos-prime-v",         name: "Polos Prime V",           linea: "uomo-cattivo", tipo: "top",    cover: "primev-acero-a.webp" },
];

const TOPS = ["S", "M", "L", "XL"];
const BOTTOMS = ["28", "30", "32", "34", "36"];
const SHOES = ["39", "40", "41", "42", "43"];

/* Productos
   - estilo: "badass" o "martir"  ·  linea: "bassic", "bleesst" o "uomo-cattivo"
   - deal: true  → aparece en "Ofertas del día" con etiqueta de descuento
   - isNew: true → etiqueta "Nuevo"
   - colors: [nombre, color, [fotos]] → cada color con sus fotos: modelo, frente, espalda (la 2.ª aparece al pasar el mouse)
   - guide / guideImg: guía de tallas (SIZE_GUIDE) e imagen de medidas
   - porColor: true → un apartado por cada color (Polo Luxury Negro, Polo Luxury Blanco…) */
window.PRODUCTS = [
  /* ---------------- MAISON × UOMO CATTIVO · polos, casacas y pantalones (fotos en fotos/: a = principal, b = al pasar el mouse) ---------------- */
  { slug: "polo-luxury", name: "Polo Luxury", estilo: "martir", linea: "uomo-cattivo", cat: "polos-luxury", price: 75, old: 100, deal: true, porColor: true,
    colors: [
      ["Negro", "#121212", ["luxury-negro-a.jpg", "luxury-negro-b.png", "luxury-negro-c.png"]],
      ["Blanco", "#F4F4F2", ["luxury-blanco-a.jpg", "luxury-blanco-b.png", "luxury-blanco-c.png"]],
      ["Arena", "#E6CBA6", ["luxury-arena-a.jpg", "luxury-arena-b.png", "luxury-arena-c.png"]],
      ["Acero", "#1D2C4A", ["luxury-acero-a.jpg", "luxury-acero-b.png", "luxury-acero-c.png"]],
      ["Grey", "#B7D1E6", ["luxury-grey-a.jpg", "luxury-grey-b.png", "luxury-grey-c.png"]],
      ["Marrón", "#3A2A24", ["luxury-marron-a.jpg", "luxury-marron-b.png", "luxury-marron-c.png"]],
      ["Verde", "#8EA06E", ["luxury-verde-a.jpg", "luxury-verde-b.png", "luxury-verde-c.png"]]],
    sizes: TOPS, guide: "luxury", guideImg: "medidas-luxury.webp",
    fit: "Slim fit de ajuste premium", material: "100% algodón High Cotton 1/1",
    desc: "Corte entallado en pecho y hombros con caída suelta y cómoda abajo. Puños en las mangas para mejor estructura, cuello reforzado de larga duración, etiqueta estampada para mayor confort y acabados luxury de alta calidad." },
  { slug: "polo-monarca", name: "Polo Monarca", estilo: "martir", linea: "uomo-cattivo", cat: "polos-monarca", price: 80, old: 110, deal: true, porColor: true,
    colors: [
      ["Negro", "#121212", ["monarca-negro-a.jpg", "monarca-negro-b.png", "monarca-negro-c.png"]],
      ["Blanco", "#F4F4F2", ["monarca-blanco-a.jpg", "monarca-blanco-b.png", "monarca-blanco-c.png"]],
      ["Grey", "#BDD4E8", ["monarca-grey-a.jpg", "monarca-grey-b.png", "monarca-grey-c.png"]],
      ["Marrón", "#4A3A25", ["monarca-marron-a.jpg", "monarca-marron-b.png", "monarca-marron-c.png"]]],
    sizes: TOPS, guide: "monarca", guideImg: "medidas-monarca.webp",
    fit: "Polo camisero de ajuste entallado", material: "High Cotton, alto contenido de algodón",
    desc: "Polo camisero con cuello clásico y abertura frontal con botones. Tela de mayor gramaje, suave y transpirable, con estructura firme y caída impecable. Etiqueta tejida en el interior y costuras limpias: ideal para lo casual y lo semiformal." },
  { slug: "polo-prime", name: "Polo Prime", estilo: "martir", linea: "uomo-cattivo", cat: "polos-prime", price: 70, old: 90, isNew: true, porColor: true,
    colors: [
      ["Negro", "#121212", ["prime-negro-a.jpg", "prime-negro-b.png", "prime-negro-c.png"]],
      ["Blanco", "#F4F4F2", ["prime-blanco-a.jpg", "prime-blanco-b.png", "prime-blanco-c.png"]],
      ["Arena", "#EBCB9E", ["prime-arena-a.jpg", "prime-arena-b.png", "prime-arena-c.png"]],
      ["Acero", "#3D6596", ["prime-acero-a.jpg", "prime-acero-b.png", "prime-acero-c.png"]],
      ["Caramel", "#B7784A", ["prime-caramel-a.jpg", "prime-caramel-b.png", "prime-caramel-c.png"]],
      ["Cemento", "#8ED2B6", ["prime-cemento-a.jpg", "prime-cemento-b.png", "prime-cemento-c.png"]],
      ["Melange", "#C8C8C8", ["prime-melange-a.jpg", "prime-melange-b.png", "prime-melange-c.png"]],
      ["Rojo vino", "#7B1B2E", ["prime-vino-a.jpg", "prime-vino-b.png", "prime-vino-c.png"]],
      ["Verde", "#3C4636", ["prime-verde-a.jpg", "prime-verde-b.png", "prime-verde-c.png"]]],
    sizes: TOPS, guide: "prime", guideImg: "medidas-prime.webp",
    fit: "Slim fit", material: "Gamuza pima, 100% algodón",
    desc: "Corte ajustado en pecho y hombros, suelto en la parte inferior. Doble cuello para que mantenga su forma, puños en ambas mangas para estilizar los brazos y etiqueta tejida de la marca como toque final." },
  { slug: "polo-prime-v", name: "Polo Prime V", estilo: "martir", linea: "uomo-cattivo", cat: "polos-prime-v", price: 75, isNew: true, porColor: true,
    colors: [
      ["Negro", "#121212", ["primev-negro-a.webp", "primev-negro-b.webp", "primev-negro-c.webp"]],
      ["Blanco", "#F4F4F2", ["primev-blanco-a.webp", "primev-blanco-b.webp", "primev-blanco-c.webp"]],
      ["Arena", "#EBCB9E", ["primev-arena-a.webp", "primev-arena-b.webp", "primev-arena-c.webp"]],
      ["Acero", "#3D6596", ["primev-acero-a.webp", "primev-acero-b.webp", "primev-acero-c.webp"]],
      ["Caramel", "#B7784A", ["primev-caramel-a.webp", "primev-caramel-b.webp", "primev-caramel-c.webp"]],
      ["Cemento", "#8ED2B6", ["primev-cemento-a.webp", "primev-cemento-b.webp", "primev-cemento-c.webp"]],
      ["Melange", "#C8C8C8", ["primev-melange-a.webp", "primev-melange-b.webp", "primev-melange-c.webp", "primev-melange-d.webp"]],
      ["Rojo vino", "#7B1B2E", ["primev-vino-a.webp", "primev-vino-b.webp", "primev-vino-c.webp"]],
      ["Verde", "#3C4636", ["primev-verde-a.webp", "primev-verde-b.webp", "primev-verde-c.webp", "primev-verde-d.webp"]]],
    sizes: TOPS, guide: "prime-v", guideImg: "medidas-prime-v.webp",
    fit: "Slim fit",
    desc: "El Polo Prime con cuello en V: ajustado en pecho y hombros y suelto en la parte inferior, con la etiqueta tejida de la marca en el cuello. Elegante y fácil de llevar." },
  { slug: "casaca-bolonia", name: "Casaca Bolonia", estilo: "martir", linea: "uomo-cattivo", cat: "casacas-cattivo", price: 130, old: 219, deal: true,
    colors: [
      ["Beige", "#C9B9A3", ["bolonia-beige-a.webp", "bolonia-beige-b.webp", "bolonia-beige-c.webp", "bolonia-beige-d.webp"]],
      ["Marrón", "#6A4934", ["bolonia-marron-a.webp", "bolonia-marron-b.webp", "bolonia-marron-c.webp", "bolonia-marron-d.webp"]]],
    sizes: TOPS, guide: "bolonia", guideImg: "medidas-bolonia.webp",
    fit: "Corte relajado, tipo bomber",
    desc: "Casaca tipo bomber con cuello camisero en contraste, cierre frontal metálico y pretina con elástico en los laterales para un mejor ajuste. Costuras de diseño en el delantero, bolsillos laterales de acceso discreto y mangas amplias para moverte con libertad. Ideal para outfits urbanos y de entretiempo." },
  { slug: "casaca-genova", name: "Casaca Génova", estilo: "martir", linea: "uomo-cattivo", cat: "casacas-cattivo", price: 110, old: 190, deal: true,
    colors: [
      ["Amarillo", "#8C6A2C", ["genova-amarillo-a.webp", "genova-amarillo-b.webp", "genova-amarillo-c.webp", "genova-amarillo-d.webp"]],
      ["Verde", "#8F9787", ["genova-verde-a.webp", "genova-verde-b.webp", "genova-verde-c.webp"]]],
    sizes: TOPS, guide: "genova", guideImg: "medidas-genova.webp",
    fit: "Relaxed fit, tipo Harrington",
    desc: "Casaca Harrington a cuadros con cuello camisero en contraste de color sólido, cierre frontal metálico y puños con elástico. Bolsillos laterales funcionales y bajo ligeramente elasticado que mejora la estructura. Versátil para outfits urbanos y de entretiempo." },
  { slug: "casaca-milano", name: "Casaca Milano", estilo: "martir", linea: "uomo-cattivo", cat: "casacas-cattivo", price: 120, old: 200, deal: true,
    colors: [
      ["Grey", "#A6A9AC", ["milano-grey-a.webp", "milano-grey-b.webp", "milano-grey-c.webp", "milano-grey-d.webp"]],
      ["Lila", "#8D7F90", ["milano-lila-a.webp", "milano-lila-b.webp", "milano-lila-c.webp", "milano-lila-d.webp"]]],
    sizes: TOPS, guide: "milano", guideImg: "medidas-milano.webp",
    fit: "Regular fit, tipo Harrington",
    desc: "Casaca Harrington con cuello camisero negro en contraste, cierre frontal metálico de largo completo y bolsillos inferiores con tapeta y broche. Puños con broche de ajuste y pretina parcialmente elasticada para mayor comodidad." },
  { slug: "polo-perfect-business", name: "Polo Perfect Business", estilo: "martir", linea: "uomo-cattivo", cat: "polos-perfect-business", price: 70, old: 90, deal: true, porColor: true,
    colors: [
      ["Negro", "#121212", ["business-negro-a.jpg", "business-negro-b.png", "business-negro-c.png"]],
      ["Beige", "#D8C2A6", ["business-beige-a.jpg", "business-beige-b.png", "business-beige-c.png"]],
      ["Madre perla", "#ECE7DC", ["business-perla-a.jpg", "business-perla-b.png", "business-perla-c.png"]],
      ["Plomo", "#8A8A8A", ["business-plomo-a.jpg", "business-plomo-b.png", "business-plomo-c.png"]],
      ["Verde", "#0E5351", ["business-verde-a.jpg", "business-verde-b.png", "business-verde-c.png"]]],
    sizes: TOPS, guide: "business", guideImg: "medidas-business.webp",
    fit: "Slim fit", material: "Tejido acanalado con elasticidad",
    desc: "Cuello alto tipo mock con acabado acanalado que da estructura y estilo. Las rayas verticales estilizan la figura y el tejido se ajusta al cuerpo. Costuras laterales, hombros limpios y basta con doble pespunte para mayor durabilidad." },
  { slug: "polo-supremo", name: "Polo Supremo", estilo: "martir", linea: "uomo-cattivo", cat: "polos-supremos", price: 85, isNew: true, porColor: true,
    colors: [
      ["Negro", "#121212", ["supremo-negro-a.jpg"]],
      ["Perla", "#ECE9E1", ["supremo-perla-a.jpg"]],
      ["Beige", "#D6BD9F", ["supremo-beige-a.webp", "supremo-beige-b.webp", "supremo-beige-c.webp", "supremo-beige-d.webp"]],
      ["Gárgola", "#7D7C7A", ["supremo-gargola-a.jpg"]],
      ["Acero", "#1B2E4A", ["supremo-acero-a.webp", "supremo-acero-b.webp", "supremo-acero-c.webp", "supremo-acero-d.webp", "supremo-acero-e.webp"]],
      ["Verde", "#25352B", ["supremo-verde-a.webp", "supremo-verde-b.webp", "supremo-verde-c.webp", "supremo-verde-d.webp", "supremo-verde-e.webp"]],
      ["Vino", "#4C2532", ["supremo-vino-a.webp", "supremo-vino-b.webp", "supremo-vino-c.webp", "supremo-vino-d.webp", "supremo-vino-e.webp"]]],
    sizes: TOPS, guide: "supremo", guideImg: "medidas-supremo.webp",
    fit: "Oversize boxy",
    desc: "Polo de corte boxy: amplio, de largo corto y con hombro caído. Cuello redondo acanalado y etiqueta estampada en el interior del cuello. Un básico con presencia, fácil de combinar." },
  /* ---------------- MAISON × UOMO CATTIVO · casacas y pantalones ---------------- */
  { slug: "pantalon-clasico-cattivo", name: "Pantalón Clásico Cattivo", estilo: "martir", linea: "uomo-cattivo", cat: "pantalon-clasico-cattivo", price: 100, old: 130, deal: true,
    colors: [
      ["Negro", "#121212", ["pclasico-negro-a.png", "pclasico-negro-b.png", "pclasico-negro-c.png", "pclasico-negro-d.png"]],
      ["Azul", "#1F2A44", ["pclasico-azul-a.webp", "pclasico-azul-b.webp", "pclasico-azul-c.webp", "pclasico-azul-d.webp"]],
      ["Beige", "#D9CBB3", ["pclasico-beige-a.webp", "pclasico-beige-b.webp", "pclasico-beige-c.webp", "pclasico-beige-d.webp"]],
      ["Hueso", "#E6DFCF", ["pclasico-hueso-a.png", "pclasico-hueso-b.png", "pclasico-hueso-c.png", "pclasico-hueso-d.png"]],
      ["Plomo claro", "#B9BBBD", ["pclasico-plomo-claro-a.png", "pclasico-plomo-claro-b.png", "pclasico-plomo-claro-c.png", "pclasico-plomo-claro-d.png"]],
      ["Plomo rata", "#7D8083", ["pclasico-plomo-rata-a.webp", "pclasico-plomo-rata-b.webp", "pclasico-plomo-rata-c.webp", "pclasico-plomo-rata-d.webp"]]],
    sizes: TOPS, guide: "pantalon-clasico", guideImg: "medidas-pantalon-clasico.webp",
    fit: "Slim fit de caída recta",
    desc: "Pantalón clásico con caída recta y ligeramente ajustada desde la cadera hasta el bajo, con pinzas y bolsillos laterales tipo francés para un acabado limpio. Combina con zapatos de vestir o calzado casual elegante: ideal para lo formal, ejecutivo o business casual." },
  { slug: "pantalon-sastre", name: "Pantalón Sastre", estilo: "martir", linea: "uomo-cattivo", cat: "pantalon-sastre", price: 100, old: 130, deal: true,
    colors: [
      ["Negro", "#121212", ["sastre-negro-a.png", "sastre-negro-b.png", "sastre-negro-c.png"]],
      ["Azul", "#1E2940", ["sastre-azul-a.webp", "sastre-azul-b.webp", "sastre-azul-c.webp", "sastre-azul-d.webp"]],
      ["Beige", "#D8C5A8", ["sastre-beige-a.png", "sastre-beige-b.png", "sastre-beige-c.png", "sastre-beige-d.png"]]],
    sizes: TOPS, guide: "pantalon-sastre", guideImg: "medidas-pantalon-sastre.png",
    fit: "Slim fit de caída recta",
    desc: "Pantalón sastre con pinzas y ajustadores de botón en la pretina, caída recta y ligeramente ajustada desde la cadera hasta el bajo. Bolsillos laterales tipo francés y acabado limpio para ocasiones formales, ejecutivas o business casual." },
  /* ---------------- BASSIC · poleras, casacas y jean clásico ---------------- */
  { slug: "polera-basica", name: "Polera Básica", estilo: "badass", linea: "bassic", cat: "poleras-basicas", price: 100, old: 140, isNew: true,
    colors: [
      ["Negro", "#111111", ["polera-basica-negro-a.jpg", "polera-basica-negro-b.png", "polera-basica-negro-c.png"]],
      ["Blanco", "#F4F4F2", ["polera-basica-blanco-a.jpg", "polera-basica-blanco-b.png", "polera-basica-blanco-c.png"]],
      ["Melange", "#CFCFCF", ["polera-basica-melange-a.jpg", "polera-basica-melange-b.png", "polera-basica-melange-c.png"]],
      ["Gárgola", "#A7A9AB", ["polera-basica-gargola-a.jpg", "polera-basica-gargola-b.png", "polera-basica-gargola-c.png"]],
      ["Acero", "#1F3557", ["polera-basica-acero-a.jpg", "polera-basica-acero-b.png", "polera-basica-acero-c.png"]],
      ["Denim", "#8FB3C2", ["polera-basica-denim-a.jpg", "polera-basica-denim-b.png", "polera-basica-denim-c.png"]],
      ["Verde", "#1F4A33", ["polera-basica-verde-a.jpg", "polera-basica-verde-b.png", "polera-basica-verde-c.png"]]],
    sizes: TOPS, guide: "polera-basica", guideImg: "medidas-polera-basica.png",
    fit: "Oversize",
    desc: "Polera con capucha de corte amplio y hombro caído, en colores enteros. Lo básico, siempre: cómoda y fácil de combinar con todo." },
  { slug: "polera-canguro", name: "Polera Canguro", estilo: "badass", linea: "bassic", cat: "poleras-canguro", price: 100, old: 140,
    colors: [
      ["Negro", "#111111", ["canguro-negro-a.jpg", "canguro-negro-b.webp"]],
      ["Blanco", "#F4F4F2", ["canguro-blanco-a.jpg", "canguro-blanco-b.png"]],
      ["Melange", "#CFCFCF", ["canguro-melange-a.jpg"]],
      ["Gárgola", "#A7A9AB", ["canguro-gargola-a.jpg", "canguro-gargola-b.png"]],
      ["Acero", "#1F3557", ["canguro-acero-a.jpg", "canguro-acero-b.png"]],
      ["Denim", "#8FB3C2", ["canguro-denim-a.jpg", "canguro-denim-b.png"]],
      ["Verde", "#1F4A33", ["canguro-verde-a.jpg", "canguro-verde-b.png", "canguro-verde-c.png"]]],
    sizes: TOPS, guide: "polera-canguro", guideImg: "medidas-polera-canguro.png",
    fit: "Oversize",
    desc: "Polera con capucha y bolsillo canguro, de corte amplio y hombro caído, en colores enteros para el día a día." },
  { slug: "polera-cr", name: "Polera CR", estilo: "badass", linea: "bassic", cat: "poleras-cr", price: 100, old: 140,
    colors: [
      ["Negro", "#111111", ["cr-negro-a.jpg", "cr-negro-b.png", "cr-negro-c.jpg", "cr-negro-d.jpg"]],
      ["Blanco", "#F4F4F2", ["cr-blanco-a.jpg", "cr-blanco-b.png", "cr-blanco-c.jpg", "cr-blanco-d.jpg"]],
      ["Melange", "#C9CDCB", ["cr-melange-a.jpg", "cr-melange-b.png", "cr-melange-c.jpg", "cr-melange-d.jpg"]],
      ["Denim", "#8FB3C2", ["cr-denim-a.jpg", "cr-denim-b.png", "cr-denim-c.jpg", "cr-denim-d.jpg"]],
      ["Verde", "#1E4A30", ["cr-verde-a.jpg", "cr-verde-b.png", "cr-verde-c.jpg", "cr-verde-d.jpg"]]],
    sizes: TOPS, guide: "polera-cr", guideImg: "medidas-polera-cr.png",
    fit: "Oversize",
    desc: "Polera de cuello redondo, corte amplio y hombro caído, en colores enteros. Limpia y versátil." },
  { slug: "casaca-basica", name: "Casaca Básica", estilo: "badass", linea: "bassic", cat: "casacas-basicas", price: 110, old: 160,
    colors: [
      ["Negro", "#111111", ["basica-negro-a.png", "basica-negro-b.png", "basica-negro-c.png"]],
      ["Blanco", "#F4F4F2", ["basica-blanco-a.png", "basica-blanco-b.png", "basica-blanco-c.png"]],
      ["Melange", "#D0D0D0", ["basica-melange-a.png", "basica-melange-b.png", "basica-melange-c.png"]],
      ["Acero", "#213A63", ["basica-acero-a.png", "basica-acero-b.png", "basica-acero-c.png"]],
      ["Denim", "#92B5C2", ["basica-denim-a.png", "basica-denim-b.png", "basica-denim-c.png"]],
      ["Verde", "#24533A", ["basica-verde-a.png", "basica-verde-b.png", "basica-verde-c.png"]]],
    sizes: TOPS,
    fit: "Oversize",
    desc: "Casaca con capucha y cierre completo, de corte amplio y hombro caído, en colores enteros." },
  { slug: "casaca-jacket-plus", name: "Casaca Jacket Plus", estilo: "badass", linea: "bassic", cat: "casacas-basicas", price: 120, old: 199,
    colors: [
      ["Negro", "#151515", ["jacket-negro-a.png", "jacket-negro-b.png", "jacket-negro-c.png", "jacket-negro-d.png"]],
      ["Lila", "#7E6C86", ["jacket-lila-a.png", "jacket-lila-b.png", "jacket-lila-c.png", "jacket-lila-d.png"]]],
    sizes: TOPS, guide: "jacket-plus", guideImg: "medidas-jacket-plus.png",
    fit: "Regular fit",
    desc: "Casaca de cierre frontal con cuello camisero, bolsillos laterales y pretina y puños ajustados. Sobria y fácil de llevar." },
  { slug: "jean-clasico", name: "Jean Clásico", estilo: "badass", linea: "bleesst", cat: "jean-clasicos", price: 100, old: 140,
    colors: [
      ["Negro", "#1A1A1A", ["clasico-negro-a.png", "clasico-negro-b.png", "clasico-negro-c.png"]],
      ["Azul marino", "#1D2433", ["clasico-azul-marino-a.png", "clasico-azul-marino-b.png"]],
      ["Azul", "#3D5E85", ["clasico-azul-a.png", "clasico-azul-b.png"]],
      ["Celeste", "#7FA7D0", ["clasico-celeste-a.png", "clasico-celeste-b.png"]],
      ["Hielo", "#A6C6E4", ["clasico-hielo-a.png", "clasico-hielo-b.png"]],
      ["Cenizo", "#A9ABAD", ["clasico-cenizo-a.png", "clasico-cenizo-b.png", "clasico-cenizo-c.png"]]],
    sizes: BOTTOMS, guide: "jean-clasico", guideImg: "medidas-jean-clasico.png",
    fit: "Regular fit",
    desc: "El jean de siempre: corte recto y cómodo con cinco bolsillos, en lavados lisos que combinan con todo." },
  /* ---------------- BASSIC · poleras y casacas ---------------- */
  /* ---------------- BLEESST · casacas y jeans ---------------- */
  { slug: "casaca-bomber", name: "Casaca Bomber", estilo: "badass", linea: "bleesst", cat: "casacas-bleesst", price: 130, old: 219, isNew: true,
    colors: [
      ["Negro", "#141414", ["bomber-negro-a.png", "bomber-negro-b.png", "bomber-negro-c.png", "bomber-negro-d.png"]],
      ["Perla", "#ECE9E1", ["bomber-perla-a.png", "bomber-perla-b.png", "bomber-perla-c.png", "bomber-perla-d.png", "bomber-perla-e.png"]],
      ["Verde", "#A9B59A", ["bomber-verde-a.png", "bomber-verde-b.png", "bomber-verde-c.png", "bomber-verde-d.png"]]],
    sizes: TOPS, guide: "casaca-bomber", guideImg: "medidas-casaca-bomber.png",
    fit: "Oversize acolchada",
    desc: "Casaca acolchada tipo puffer con cuello alto y cierre frontal. Abriga sin perder estilo; la versión Perla trae el interior estampado." },
  { slug: "casaca-denim-street", name: "Casaca Denim Street", estilo: "badass", linea: "bleesst", cat: "casacas-bleesst", price: 249,
    colors: [
      ["Gris", "#C9CAC6", ["street-gris-a.webp", "street-gris-b.webp", "street-gris-c.webp", "street-gris-d.webp"]]],
    sizes: TOPS, guide: "casaca-street", guideImg: "medidas-casaca-street.webp",
    fit: "Regular fit",
    desc: "Casaca de denim claro con acabado crepé, cuello camisero, cierre frontal y detalles de cierre en el pecho." },
  { slug: "casaca-panter", name: "Casaca Panter", estilo: "badass", linea: "bleesst", cat: "casacas-bleesst", price: 249,
    colors: [
      ["Negro", "#2B2B2B", ["panter-negro-a.webp", "panter-negro-b.webp", "panter-negro-c.webp"]]],
    sizes: TOPS, guide: "casaca-panter", guideImg: "medidas-casaca-panter.webp",
    fit: "Regular fit",
    desc: "Casaca de acabado tipo cuero lavado con capucha, cierre frontal y bolsillos con cierre. Atrevida y con carácter." },
  { slug: "jean-baggy", name: "Jean Baggy", estilo: "badass", linea: "bleesst", cat: "jean-baggy", price: 100, old: 140, isNew: true,
    colors: [
      ["Negro", "#1E1F22", ["baggy-negro-a.png", "baggy-negro-b.png", "baggy-negro-c.png"]],
      ["Negro entero", "#111111", ["baggy-negro-entero-a.png", "baggy-negro-entero-b.png"]],
      ["Negro vintage", "#3B3C40", ["baggy-negro-vintage-a.png", "baggy-negro-vintage-b.png", "baggy-negro-vintage-c.png"]],
      ["Negro rasgado", "#2A2B2E", ["baggy-negro-rasgado-a.png", "baggy-negro-rasgado-b.png", "baggy-negro-rasgado-c.png"], { guide: "baggy-rasgado-negro", guideImg: "medidas-baggy-rasgado-negro.png" }],
      ["Black wash", "#3A3F47", ["baggy-black-wash-a.png", "baggy-black-wash-b.png"]],
      ["Humo", "#5E6266", ["baggy-humo-a.png", "baggy-humo-b.png", "baggy-humo-c.png"]],
      ["Cenizo", "#6E6F72", ["baggy-cenizo-a.png", "baggy-cenizo-b.png", "baggy-cenizo-c.png"]],
      ["Two color", "#55585C", ["baggy-two-color-a.png", "baggy-two-color-b.png", "baggy-two-color-c.png"]],
      ["Azul vintage", "#5F86AE", ["baggy-azul-vintage-a.png", "baggy-azul-vintage-b.png"]],
      ["Azul rasgado", "#9CB7CC", ["baggy-azul-rasgado-a.png", "baggy-azul-rasgado-b.png", "baggy-azul-rasgado-c.png"]],
      ["Celeste", "#8DB2D6", ["baggy-celeste-a.png", "baggy-celeste-b.png", "baggy-celeste-c.png", "baggy-celeste-d.png"]],
      ["Hielo", "#AFCBE3", ["baggy-hielo-a.png", "baggy-hielo-b.png"]]],
    sizes: BOTTOMS, guide: "baggy", guideImg: "medidas-baggy.png",
    fit: "Baggy fit",
    desc: "Jean de corte baggy, amplio de cadera a basta, con caída suelta que se acumula sobre las zapatillas. Disponible en lavados lisos, vintage, rasgados y two color." },
  { slug: "jean-ballom", name: "Jean Ballom", estilo: "badass", linea: "bleesst", cat: "jean-ballom", price: 100, old: 140, isNew: true,
    colors: [
      ["Negro", "#222222", ["ballom-negro-a.png", "ballom-negro-b.png", "ballom-negro-c.png", "ballom-negro-d.png", "ballom-negro-e.png"]],
      ["Plomo claro", "#8E9093", ["ballom-plomo-claro-a.png", "ballom-plomo-claro-b.png", "ballom-plomo-claro-c.png", "ballom-plomo-claro-d.png", "ballom-plomo-claro-e.png"]],
      ["Azul vintage", "#3F5161", ["ballom-azul-vintage-a.png", "ballom-azul-vintage-b.png", "ballom-azul-vintage-c.png", "ballom-azul-vintage-d.png", "ballom-azul-vintage-e.png"]],
      ["Hielo", "#A9C8E4", ["ballom-hielo-a.png", "ballom-hielo-b.png", "ballom-hielo-c.png", "ballom-hielo-d.png"]]],
    sizes: BOTTOMS, guide: "ballom", guideImg: "medidas-ballom.png",
    fit: "Balloon fit",
    desc: "Jean de silueta ballom: holgado en muslo y rodilla, con la basta recogida para un volumen marcado. Pretina con ajustadores laterales y lavados con desgaste." },
  { slug: "mom-jean-street", name: "Mom Jean Street", estilo: "badass", linea: "bleesst", cat: "mom-jean-street", price: 100, old: 140,
    colors: [
      ["Negro 2.0", "#232325", ["mom-negro-2-0-a.png", "mom-negro-2-0-b.png", "mom-negro-2-0-c.png", "mom-negro-2-0-d.png"]],
      ["Focal black", "#2C2C2E", ["mom-focal-black-a.png", "mom-focal-black-b.png", "mom-focal-black-c.png", "mom-focal-black-d.png"], { guide: "mom-ezzeta", guideImg: "medidas-mom-ezzeta.png" }],
      ["Focal blue", "#34465E", ["mom-focal-blue-a.png", "mom-focal-blue-b.png", "mom-focal-blue-c.png", "mom-focal-blue-d.png", "mom-focal-blue-e.png"], { guide: "mom-ezzeta", guideImg: "medidas-mom-ezzeta.png" }],
      ["Cenizo 2.0", "#B5BABF", ["mom-cenizo-2-0-a.png", "mom-cenizo-2-0-b.png", "mom-cenizo-2-0-c.png", "mom-cenizo-2-0-d.png"]],
      ["Celeste 2.0", "#6E97C7", ["mom-celeste-2-0-a.png", "mom-celeste-2-0-b.png", "mom-celeste-2-0-c.png", "mom-celeste-2-0-d.png"]],
      ["Sky blue", "#A3C2DE", ["mom-sky-blue-a.png", "mom-sky-blue-b.png", "mom-sky-blue-c.png", "mom-sky-blue-d.png"], { guide: "mom-ezzeta", guideImg: "medidas-mom-ezzeta.png" }],
      ["Hielo 2.0", "#9CC0E3", ["mom-hielo-2-0-a.png", "mom-hielo-2-0-b.png", "mom-hielo-2-0-c.png", "mom-hielo-2-0-d.png", "mom-hielo-2-0-e.png"]]],
    sizes: BOTTOMS, guide: "mom", guideImg: "medidas-mom.png",
    fit: "Mom fit",
    desc: "Jean de tiro alto y pierna recta relajada, con lavados clásicos y efectos de desgaste. Cómodo para el día a día con un estilo urbano." },
  { slug: "jogger-baggy-prime", name: "Jogger Baggy Prime (Cargo)", estilo: "badass", linea: "bleesst", cat: "jogger-baggy-prime", price: 109, old: 150,
    colors: [
      ["Negro", "#151515", ["cargo-negro-a.png", "cargo-negro-b.png", "cargo-negro-c.png", "cargo-negro-d.png"]],
      ["Beige", "#D8D2B4", ["cargo-beige-a.png", "cargo-beige-b.png", "cargo-beige-c.png", "cargo-beige-d.png"]],
      ["Cemento", "#9DAF84", ["cargo-cemento-a.png", "cargo-cemento-b.png", "cargo-cemento-c.png", "cargo-cemento-d.png"]],
      ["Gárgola", "#5C6159", ["cargo-gargola-a.png", "cargo-gargola-b.png", "cargo-gargola-c.png", "cargo-gargola-d.png"]]],
    sizes: BOTTOMS, guide: "jogger", guideImg: "medidas-jogger.png",
    fit: "Baggy fit cargo",
    desc: "Pantalón cargo de corte baggy con bolsillos laterales con tapa, pierna amplia y caída relajada. Funcional y cómodo para un look urbano." },
  { slug: "jort", name: "Jort", estilo: "badass", linea: "bleesst", cat: "jorts", price: 100, isNew: true,
    colors: [
      ["Negro", "#222326", ["jort-negro-a.webp", "jort-negro-b.webp", "jort-negro-c.webp", "jort-negro-d.webp", "jort-negro-e.webp"]],
      ["Cenizo", "#7A7C80", ["jort-cenizo-a.webp", "jort-cenizo-b.webp", "jort-cenizo-c.webp", "jort-cenizo-d.webp"]],
      ["Vintage", "#66706F", ["jort-vintage-a.webp", "jort-vintage-b.webp", "jort-vintage-c.webp", "jort-vintage-d.webp"]],
      ["Hielo", "#9AB6CF", ["jort-hielo-a.webp", "jort-hielo-b.webp", "jort-hielo-c.webp", "jort-hielo-d.webp"]]],
    sizes: BOTTOMS, guide: "jort", guideImg: "medidas-jort.png",
    fit: "Baggy fit",
    desc: "Short de jean de corte amplio que llega a la rodilla, con cinco bolsillos y lavados lisos y vintage. Fresco para los días de calor sin perder el estilo urbano." },
];

/* Las prendas con porColor se separan en un producto por color: slug "polo-luxury-negro", nombre "Polo Luxury Negro".
   base = slug original (sirve para unir los colores en la página del producto y para los enlaces antiguos) */
window.PRODUCTS = window.PRODUCTS.flatMap(p => !p.porColor ? [p] : p.colors.map(c => ({
  ...p, base: p.slug, colors: [c], name: `${p.name} ${c[0]}`,
  slug: `${p.slug}-${c[0].normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, "-")}`,
})));

/* Pack Deluxe: el cliente elige su estilo y una prenda de cada paso */
window.PACK = {
  name: "Pack Deluxe",
  discount: 0.20,
  steps: [
    { title: "Elige tu polo o polera", tipos: ["top"] },
    { title: "Elige tu pantalón",       tipos: ["abajo"] },
    { title: "Elige tu casaca", tipos: ["abrigo"] },
  ],
};

/* Guía de tallas (cm) */
window.SIZE_GUIDE = {
  "polera-basica": { head: ["Talla", "Largo", "Ancho", "Largo manga"], rows: [["S","60 – 62","61 – 63","49 – 51"], ["M","63 – 65","62 – 64","50 – 52"], ["L","66 – 68","64 – 66","51 – 53"], ["XL","71 – 73","66 – 68","52 – 54"]] },
  "polera-canguro": { head: ["Talla", "Largo", "Ancho", "Largo manga"], rows: [["S","60 – 62","61 – 63","49 – 51"], ["M","63 – 65","62 – 64","50 – 52"], ["L","66 – 68","64 – 66","51 – 53"], ["XL","71 – 73","66 – 68","52 – 54"]] },
  "polera-cr": { head: ["Talla", "Largo", "Ancho", "Largo manga"], rows: [["S","60 – 62","61 – 63","49 – 51"], ["M","63 – 65","62 – 64","50 – 52"], ["L","66 – 68","64 – 66","51 – 53"], ["XL","71 – 73","66 – 68","52 – 54"]] },
  "jacket-plus": { head: ["Talla", "Largo", "Ancho", "Largo manga"], rows: [["S","67 – 69","58 – 60","74 – 76"], ["M","69 – 71","59 – 61","75 – 77"], ["L","72 – 74","62 – 64","80 – 82"], ["XL","73 – 75","63 – 65","81 – 83"]] },
  "casaca-street": { head: ["Talla", "Largo", "Ancho", "Largo manga"], rows: [["S","65 – 67","58 – 60","55 – 58"], ["M","66 – 68","60 – 62","56 – 59"], ["L","68 – 70","61 – 63","59 – 61"], ["XL","70 – 72","63 – 65","61 – 63"]] },
  "casaca-panter": { head: ["Talla", "Largo", "Ancho", "Largo manga"], rows: [["S","65 – 67","65 – 67","53 – 55"], ["M","65 – 67","68 – 70","54 – 56"], ["L","67 – 69","69 – 71","56 – 58"], ["XL","70 – 72","72 – 74","58 – 60"]] },
  "casaca-bomber": { head: ["Talla", "Largo", "Ancho", "Largo manga"], rows: [["S","71 – 73","59 – 61","55 – 57"], ["M","75 – 77","64 – 66","56 – 58"], ["L","78 – 80","65 – 67","57 – 59"], ["XL","81 – 83","66 – 68","58 – 60"]] },
  bolonia:  { head: ["Talla", "Largo", "Ancho", "Largo manga"], rows: [["S","61 – 63","63 – 59","72 – 74"], ["M","64 – 66","65 – 67","76 – 78"], ["L","65 – 70","66 – 68","77 – 79"], ["XL","68 – 70","68 – 70","81 – 83"]] },
  genova:   { head: ["Talla", "Largo", "Ancho", "Largo manga"], rows: [["S","65 – 67","54 – 55","54 – 56"], ["M","66 – 67","57 – 59","55 – 57"], ["L","67 – 69","59 – 61","56 – 58"], ["XL","69 – 71","60 – 62","58 – 60"]] },
  milano:   { head: ["Talla", "Largo", "Ancho", "Largo manga"], rows: [["S","65 – 67","57 – 59","61 – 63"], ["M","66 – 68","59 – 61","63 – 65"], ["L","68 – 70","61 – 63","63 – 65"], ["XL","70 – 72","62 – 64","65 – 67"]] },
  "pantalon-clasico": { head: ["Talla", "Cintura", "Cadera", "Bota", "Largo", "Muslo"], rows: [["S","39 – 41","40 – 41","17 – 18","94 – 96","27 – 29"], ["M","40 – 42","41 – 42","19 – 20","97 – 98","29 – 31"], ["L","42 – 44","43 – 45","20 – 22","99 – 101","31 – 33"], ["XL","43 – 45","45 – 47","21 – 23","101 – 103","32 – 34"]] },
  "pantalon-sastre":  { head: ["Talla", "Cintura", "Cadera", "Bota", "Largo", "Muslo"], rows: [["S","39 – 41","40 – 41","17 – 18","94 – 96","27 – 29"], ["M","40 – 42","41 – 42","19 – 20","97 – 98","29 – 31"], ["L","42 – 44","43 – 45","20 – 22","99 – 101","31 – 33"], ["XL","43 – 45","45 – 47","21 – 23","101 – 103","32 – 34"]] },
  baggy:    { head: ["Talla", "Largo", "Ancho cintura", "Ancho cadera", "Ancho basta"], rows: [["28","97 – 98","36.5 – 38.5","40 – 42","20 – 22"], ["30","98 – 100","39 – 41","44 – 46","20 – 22"], ["32","100 – 102","40 – 42","45 – 47","22 – 24"], ["34","101 – 103","44 – 46","47 – 49","22.5 – 24.5"], ["36","101 – 103","45 – 47","48 – 50","23 – 25"]] },
  "baggy-rasgado-negro": { head: ["Talla", "Ancho", "Largo"], rows: [["28","40","98"], ["30","43","99"], ["32","44","101"], ["34","46","102"], ["36","48","102"]] },
  ballom:   { head: ["Talla", "Largo", "Ancho cintura", "Ancho cadera", "Ancho muslo", "Ancho basta"], rows: [["28","95 – 97","39 – 41","53 – 55","27 – 29","23 – 25"], ["30","97 – 99","40 – 42","55 – 57","29 – 31","23.5 – 25.5"], ["32","99 – 101","42 – 44","58 – 60","30.5 – 32.5","24 – 26"], ["34","100.5 – 102.5","44.5 – 46.5","61 – 63","32 – 34","25 – 27"], ["36","101 – 103","47 – 49","63 – 65","34 – 36","26 – 28"]] },
  "jean-clasico": { head: ["Talla", "Largo", "Ancho cintura", "Ancho cadera", "Ancho bota"], rows: [["28","98 – 100","44 – 46","37 – 39","19 – 21"], ["30","100 – 102","47 – 49","41 – 43","20 – 22"], ["32","102 – 104","48 – 50","42 – 44","21 – 23"], ["34","103 – 105","51 – 53","46 – 48","22 – 24"], ["36","104 – 106","52 – 54","47 – 49","23 – 25"]] },
  jogger:   { head: ["Talla", "Largo", "Ancho muslo", "Bolsillo", "Ancho basta", "Cintura", "Cadera"], rows: [["28","97.5","28","18 × 18","22","38","46"], ["30","99.5","30","18 × 18","23","40","48"], ["32","100","32","18 × 18","23.5","42","50"], ["34","102","34","19 × 19","24","45.5","52"], ["36","102","35","19 × 19","25","48","54"]] },
  mom:      { head: ["Talla", "Largo", "Ancho cintura", "Ancho cadera", "Ancho bota"], rows: [["28","99","39","42","17"], ["30","100","42.5","43.5","17.5"], ["32","101","45","46","18"], ["34","102","46","47.5","19"], ["36","103","47","50.5","20"]] },
  "mom-ezzeta": { head: ["Talla", "Largo", "Ancho cintura", "Ancho cadera", "Ancho bota"], rows: [["28","98 – 99","38 – 40","41 – 43","16 – 18"], ["30","99 – 101","41.5 – 43.5","42.5 – 44.5","16.5 – 18.5"], ["32","100 – 102","44 – 46","45 – 47","17 – 19"], ["34","101 – 103","45 – 47","46.5 – 48.5","18 – 20"], ["36","102 – 104","46 – 48","49.5 – 51.5","19 – 21"]] },
  luxury:   { head: ["Talla", "Largo", "Ancho", "Ancho hombro", "Hombro a hombro", "Diámetro manga"], rows: [["S", "67.5 – 69.5", "49.5 – 51.5", "12.5 – 14.5", "44 – 46", "14 – 16"], ["M", "68 – 70", "50 – 52", "13 – 15", "45 – 47", "15 – 17"], ["L", "68.5 – 70.5", "52 – 54", "13.5 – 15.5", "46 – 48", "16 – 18"], ["XL", "69 – 71", "53 – 55", "14 – 16", "47 – 49", "17 – 19"]] },
  prime:    { head: ["Talla", "Largo", "Ancho", "Ancho hombro", "Hombro a hombro", "Diámetro manga"], rows: [["S", "67.5 – 69.5", "49.5 – 51.5", "12.5 – 14.5", "44 – 46", "14 – 16"], ["M", "68 – 70", "50 – 52", "13 – 15", "45 – 47", "15 – 17"], ["L", "68.5 – 70.5", "52 – 54", "13.5 – 15.5", "46 – 48", "16 – 18"], ["XL", "69 – 71", "53 – 55", "14 – 16", "47 – 49", "17 – 19"]] },
  monarca:  { head: ["Talla", "Largo", "Ancho", "Ancho hombro", "Hombro a hombro", "Diámetro manga"], rows: [["S", "65 – 67", "46 – 48", "13 – 15", "43 – 45", "14.5 – 16.5"], ["M", "66 – 68", "48 – 50", "13.5 – 15.5", "44 – 46", "15 – 17"], ["L", "67.5 – 69.5", "50 – 52", "14 – 16", "45 – 47", "15.5 – 17.5"], ["XL", "68.5 – 70.5", "52 – 54", "14.5 – 16.5", "46 – 49", "16 – 18"]] },
  business: { head: ["Talla", "Largo", "Ancho", "Ancho hombro", "Hombro a hombro", "Diámetro manga"], rows: [["S", "58 – 60", "44 – 46", "9 – 10", "34 – 36", "13 – 15"], ["M", "60 – 62", "46 – 48", "10 – 12", "36 – 38", "13 – 15"], ["L", "62 – 64", "48 – 50", "12 – 14", "38 – 40", "15 – 17"], ["XL", "64 – 66", "50 – 52", "14 – 16", "40 – 42", "17 – 18"]] },
  "prime-v": { head: ["Talla", "Largo", "Ancho", "Ancho hombro", "Hombro a hombro"], rows: [["S", "68.5", "50.5", "13.5", "45"], ["M", "69", "51", "14", "46"], ["L", "69.5", "53", "14.5", "47"], ["XL", "70", "54", "15", "48"]] },
  supremo:  { head: ["Talla", "Largo", "Ancho"], rows: [["S", "54 – 56", "60 – 62"], ["M", "57 – 58", "65 – 66"], ["L", "60 – 61", "67 – 68"], ["XL", "62 – 64", "71 – 72"]] },
  jort:     { head: ["Talla", "Ancho cintura", "Ancho cadera", "Largo", "Ancho bota"], rows: [["28", "39 – 41", "45 – 47", "57 – 59", "31 – 33"], ["30", "41 – 43", "47 – 49", "59 – 61", "33 – 35"], ["32", "43 – 45", "49 – 51", "61 – 63", "35 – 37"], ["34", "45 – 47", "51 – 53", "63 – 65", "37 – 39"], ["36", "47 – 49", "53 – 55", "65 – 67", "39 – 41"]] },
  tops: { head: ["Talla", "Pecho", "Largo", "Hombro"], rows: [["S", "96 – 100", "68", "43"], ["M", "100 – 104", "70", "45"], ["L", "104 – 110", "72", "47"], ["XL", "110 – 116", "74", "49"]] },
  bottoms: { head: ["Talla", "Cintura", "Cadera", "Largo"], rows: [["28", "72 – 74", "92", "100"], ["30", "76 – 78", "96", "102"], ["32", "80 – 82", "100", "104"], ["34", "84 – 86", "104", "106"], ["36", "88 – 90", "108", "107"]] },
  shoes: { head: ["Talla", "Largo del pie"], rows: [["39", "25.0"], ["40", "25.7"], ["41", "26.4"], ["42", "27.0"], ["43", "27.7"]] },
};

/* =========================================================
   FECHA ESTIMADA DE ENTREGA (la usan la tienda y el panel). Las reglas están en CONFIG.reglas y las cambia el panel:
   aquí solo se calculan, no hace falta editar nada. La hora es siempre la de Perú (UTC−5, sin cambio de horario).
   fechaEntrega(desde, tipo, envio, reglas):
     desde = cuándo se aprobó el pago (o "ahora" en el carrito) · tipo = "almacen" (stock en tienda) o "proveedor" (por pedido, EZZETA)
     envio = "domicilio" | "provincia" | "recojo" · reglas = las que guardó el pedido al aprobarse;
     sin ese dato (undefined) se usan las vigentes; null = pedido aprobado antes de que existieran (fórmula anterior).
   Devuelve { v, dia, franja, limite, sale, coordinar }: dia = día de entrega (o de llegada a la agencia en provincia),
   franja = "de 4 a 8 p. m." (vacía en provincia), limite = "a más tardar" (solo pedidos antiguos de 24 horas),
   sale = cuándo sale por Shalom (null si sale de la tienda), coordinar = se aprobó entre corteLocal y cierre (hoy solo por WhatsApp).
   ========================================================= */
(function () {
  var H = 36e5, MIN = 6e4, DIA = 24 * H, PE = 5 * H;
  // Reglas anteriores a la V2.1 (pedidos aprobados hasta el 29/11/2026)
  var V1 = { corte: "15:00", shalomSale: "20:00", diasShalom: 2, franjaDesde: "16:00", franjaHasta: "20:00" };
  function minutos(h) { // "15:30" → 930 (también acepta 15 → 900)
    if (typeof h === "number") return h * 60;
    var p = String(h || "").split(":");
    return (+p[0] || 0) * 60 + (+p[1] || 0);
  }
  function corto(h) { var m = minutos(h), hh = Math.floor(m / 60), mm = m % 60; return (hh % 12 || 12) + (mm ? ":" + (mm < 10 ? "0" : "") + mm : ""); }
  function per(h) { var m = minutos(h); return m < 720 ? "a. m." : m === 720 ? "m." : "p. m."; } // 12:00 → «12 m.»
  window.minutosHora = minutos;
  window.horaTexto = function (h) { // "15:00" → "3:00 p. m." · "09:30" → "9:30 a. m."
    var m = minutos(h), hh = Math.floor(m / 60), mm = m % 60;
    return (hh % 12 || 12) + ":" + (mm < 10 ? "0" : "") + mm + " " + (hh < 12 ? "a. m." : "p. m.");
  };
  window.franjaTexto = function (desde, hasta) { // "16:00", "20:00" → "de 4 a 8 p. m."
    return per(desde) === per(hasta) ? "de " + corto(desde) + " a " + corto(hasta) + " " + per(hasta)
      : "de " + corto(desde) + " " + per(desde) + " a " + corto(hasta) + " " + per(hasta);
  };
  // Días de Perú como números enteros (n = días desde 1970, en hora de Perú)
  var diaNum = function (t) { return Math.floor((t - PE) / DIA); };
  var diaIni = function (n) { return n * DIA + PE; };                                 // 00:00 de Perú de ese día (instante real)
  var clave = function (n) { return new Date(n * DIA).toISOString().slice(0, 10); }; // "2026-12-08"
  var semana = function (n) { return new Date(n * DIA).getUTCDay(); };               // 0 = domingo
  window.diaPeru = function (t) { return diaNum(new Date(t).getTime()); };
  window.claveDia = function (t) { return clave(diaNum(new Date(t).getTime())); };
  function completar(r) { var d = window.CONFIG.reglas, x = {}, k; for (k in d) x[k] = r[k] != null ? r[k] : d[k]; for (k in r) if (!(k in x)) x[k] = r[k]; return x; }
  // ¿Ese día se puede? Si el día está en la lista de feriados, su excepción manda sobre el día de la semana
  function puede(R, n, dias, campo) {
    var k = clave(n), f = R.feriados || [];
    for (var i = 0; i < f.length; i++) if (f[i].f === k) return !!+f[i][campo];
    return dias.indexOf(semana(n)) >= 0;
  }
  function siguiente(R, n, dias, campo) { for (var i = 0; i < 60; i++) if (puede(R, n + i, dias, campo)) return n + i; return n; }
  // ---------- Fase 2: bloques de hora y cupos ----------
  // O = ocupación por día: { "2026-12-07": { cupos: null|número, bloqueados: ["16:00"], total: 4, r: { "16:00": 2 } } }
  var hhmm = function (m) { return (m < 600 ? "0" : "") + Math.floor(m / 60) + ":" + (m % 60 < 10 ? "0" : "") + (m % 60); };
  function bloques(R) { var l = [], b = +R.bloqueMin || 60; for (var m = minutos(R.repartoDesde); m + b <= minutos(R.repartoHasta); m += b) l.push(hhmm(m)); return l; }
  function libres(R, O, k, bl) {
    if (!O) return Infinity; // sin datos de ocupación (por ejemplo, la página no pudo leer la base): solo se ven horarios
    var o = O[k] || {}, r = o.r || {};
    if ((o.bloqueados || []).indexOf(bl) >= 0) return 0;
    var dia = (o.cupos != null ? +o.cupos : +R.cuposDia) - (+o.total || 0), blo = +R.cuposBloque - (+r[bl] || 0);
    return Math.max(0, Math.min(dia, blo));
  }
  // Días y bloques viables desde el día n: día de reparto, con cupo y, solo el primer día, bloques que empiezan desde «desdeMin»
  function opciones(R, O, n, desdeMin, max) {
    var out = [], bl = bloques(R);
    for (var i = 0; i < 60 && out.length < max; i++) {
      var d = n + i;
      if (!puede(R, d, R.repartoDias, "reparto")) continue;
      for (var j = 0; j < bl.length && out.length < max; j++) {
        if (i === 0 && minutos(bl[j]) < desdeMin) continue;
        var lib = libres(R, O, clave(d), bl[j]);
        if (lib > 0) out.push({ n: d, clave: clave(d), bloque: bl[j], libres: lib, dia: new Date(diaIni(d) + 12 * H) });
      }
    }
    return out;
  }
  window.bloquesEntrega = function (R) { return bloques(completar(R || window.CONFIG.reglas)); };
  // Horarios (franjas) que elige el cliente: la jornada de reparto en tramos de franjaMin minutos
  function franjas(R) {
    var l = [], a = minutos(R.repartoDesde), b = minutos(R.repartoHasta), f = +R.franjaMin || 0;
    if (!(f > 0) || (b - a) % f) f = b - a; // sin un tramo que quepa justo: un solo horario, toda la jornada
    for (var m = a; m < b; m += f) l.push({ desde: hhmm(m), hasta: hhmm(m + f) });
    return l;
  }
  window.franjasEntrega = function (R) { return franjas(completar(R || window.CONFIG.reglas)); };
  // ¿Ese día se puede elegir esa franja? Algún bloque dentro de ella con cupo y, el primer día posible, con tiempo (ini.desde)
  function franjaLibre(R, O, d, fr, ini) {
    if (d < ini.n || !puede(R, d, R.repartoDias, "reparto")) return false;
    var bl = bloques(R), a = minutos(fr.desde), b = minutos(fr.hasta);
    for (var j = 0; j < bl.length; j++) {
      var mb = minutos(bl[j]);
      if (mb < a || mb >= b || (d === ini.n && mb < ini.desde)) continue;
      if (libres(R, O, clave(d), bl[j]) > 0) return true;
    }
    return false;
  }
  // «Lo quiero ya» / «¿Lo quieres hoy?»: stock en tienda, hasta el cierre, si hoy queda un bloque con cupo (también el que está en curso)
  function hoyPosible(R, O, hoy, m) {
    if (R.hoyCoordinado === false || m >= minutos(R.cierre) || !puede(R, hoy, R.repartoDias, "reparto")) return false;
    return opciones(R, O, hoy, m - (+R.bloqueMin || 60) + 1, 1).some(function (x) { return x.n === hoy; });
  }
  // Desde cuándo y desde qué hora se puede entregar un pedido a domicilio (antes de mirar los cupos)
  function inicio(t, tipo, R, hoyPedido) {
    var hoy = diaNum(t), m = Math.floor((t - PE - hoy * DIA) / MIN), prep = +R.prepMin || 0;
    if (tipo === "almacen") { // stock en tienda: hoy si se aprueba antes de la hora de compra local (o si se coordina hoy)
      var hoyVale = hoyPedido ? m < minutos(R.cierre) : m < minutos(R.corteLocal);
      // Entrega hoy coordinada («Lo quiero ya»): vale desde el bloque que está en curso; si no, con la preparación mínima
      return hoyVale ? { n: hoy, desde: hoyPedido ? m - (+R.bloqueMin || 60) + 1 : m + prep } : { n: hoy + 1, desde: 0 };
    }
    var disp = siguiente(R, hoy + (m >= minutos(R.corte) ? 1 : 0), R.ezzetaDias, "ezzeta");
    var recojo = siguiente(R, disp + +R.diasTransito, R.shalomDias, "shalom"); // domingo o feriado: Shalom cierra a mediodía
    return { n: recojo, desde: minutos(R.llegaHasta) + prep, disp: disp }; // se recoge, se revisa y se empaca
  }
  /* Opciones de entrega a domicilio (día y bloque con cupo), para el panel al aprobar o cambiar una reserva.
     op.excepcion = «entrega hoy coordinada» (stock en tienda, hasta el cierre) · op.desdeAhora = cualquier día desde ahora */
  window.opcionesEntrega = function (desde, tipo, R, O, op) {
    op = op || {}; R = completar(R || window.CONFIG.reglas);
    var t = new Date(desde).getTime(), hoy = diaNum(t), m = Math.floor((t - PE - hoy * DIA) / MIN);
    var ini = op.desdeAhora ? { n: hoy, desde: m + (+R.prepMin || 0) } : inicio(t, tipo, R, op.excepcion);
    return opciones(R, O === undefined ? window.CONFIG.ocupacion : O, ini.n, ini.desde, op.max || 40);
  };
  function v2(t, tipo, envio, R, O) {
    var hoy = diaNum(t), m = Math.floor((t - PE - hoy * DIA) / MIN), franja = window.franjaTexto(R.repartoDesde, R.repartoHasta);
    if (envio === "provincia") {
      var dp = siguiente(R, hoy + (m >= minutos(R.corte) ? 1 : 0), R.ezzetaDias, "ezzeta");
      return { v: 2, dia: new Date(diaIni(dp + +R.diasProvincia) + 12 * H), franja: "", limite: false, sale: new Date(diaIni(dp) + minutos(R.shalomSale) * MIN), coordinar: false, bloque: null };
    }
    var ini = inicio(t, tipo, R, false), op = opciones(R, O, ini.n, ini.desde, 1)[0];
    var n = op ? op.n : siguiente(R, ini.n, R.repartoDias, "reparto");
    // Con varios horarios: si ese día se pueden elegir dos o más, la frase no dice hora («Recíbelo hoy»: el horario lo elige el
    // cliente al pedir); si solo queda uno, ese («Recíbelo hoy, de 4 a 8 p. m.»). Con un solo horario, como antes.
    var fr = franjas(R);
    if (fr.length > 1) {
      var ab = fr.filter(function (f) { return franjaLibre(R, O, n, f, ini); });
      franja = ab.length === 1 ? window.franjaTexto(ab[0].desde, ab[0].hasta) : "";
    }
    var r = { v: 2, dia: new Date(diaIni(n) + 12 * H), franja: franja, limite: false, coordinar: false, bloque: op ? op.bloque : null,
      sale: tipo === "almacen" ? null : new Date(diaIni(ini.disp) + minutos(R.shalomSale) * MIN) };
    // «¿Lo quieres hoy?»: stock en tienda que ya no llega hoy por las reglas, hasta el cierre, si hoy queda cupo
    if (tipo === "almacen" && n !== hoy) r.coordinar = hoyPosible(R, O, hoy, m);
    return r;
  }
  function v1(t, tipo, envio, R) { // fórmula anterior: 24 horas desde el almacén; Shalom con corte y diasShalom
    R = R || V1;
    if (tipo === "almacen" && envio !== "provincia") return { v: 1, dia: new Date(t + DIA), franja: "", limite: true, sale: null, coordinar: false };
    var hoy = diaNum(t), m = Math.floor((t - PE - hoy * DIA) / MIN), dsale = hoy + (m >= minutos(R.corte != null ? R.corte : V1.corte) ? 1 : 0);
    return { v: 1, dia: new Date(diaIni(dsale + +(R.diasShalom || V1.diasShalom)) + 12 * H), limite: false, coordinar: false,
      sale: new Date(diaIni(dsale) + minutos(R.shalomSale || V1.shalomSale) * MIN),
      franja: envio === "provincia" ? "" : window.franjaTexto(R.franjaDesde || V1.franjaDesde, R.franjaHasta || V1.franjaHasta) };
  }
  window.fechaEntrega = function (desde, tipo, envio, reglas) {
    var t = new Date(desde).getTime();
    if (!isFinite(t)) return null;
    // Sin reglas: las vigentes y los cupos de los próximos días (tienda y panel antes de aprobar). Con reglas guardadas: sin cupos
    // (ese pedido ya tiene su reserva, o es anterior a los cupos)
    var O = reglas === undefined ? window.CONFIG.ocupacion : null;
    if (reglas === undefined) reglas = window.CONFIG.reglas;
    if (reglas && +reglas.v >= 2) return v2(t, tipo, envio, completar(reglas), O);
    return v1(t, tipo, envio, reglas);
  };
  /* Horarios que elige el cliente al pedir un envío a domicilio:
       ya = «Lo quiero ya» (stock en tienda: hoy, coordinado por WhatsApp, hasta el cierre y si queda cupo)
       dias = [{ clave, dia, hoy, franjas: [{ desde, hasta, texto, libre, valor: "2026-12-12 08:00" }] }]
     El primer día es hoy mientras dure la jornada (las franjas que ya no se pueden salen apagadas); si no, el primer día en
     que se puede entregar. Siempre al menos dos días y, entre todos, tantas franjas libres como horarios tiene un día. */
  window.horariosEntrega = function (desde, tipo, R, O) {
    R = completar(R || window.CONFIG.reglas); if (O === undefined) O = window.CONFIG.ocupacion;
    var t = new Date(desde).getTime(), hoy = diaNum(t), m = Math.floor((t - PE - hoy * DIA) / MIN);
    var ini = inicio(t, tipo, R, false), fr = franjas(R), dias = [], nLibres = 0;
    var d = tipo === "almacen" && puede(R, hoy, R.repartoDias, "reparto") && m < minutos(R.repartoHasta) ? hoy : siguiente(R, ini.n, R.repartoDias, "reparto");
    for (var i = 0; i < 40 && dias.length < 4 && (dias.length < 2 || nLibres < fr.length); i++, d++) {
      if (!puede(R, d, R.repartoDias, "reparto")) continue;
      var fs = fr.map(function (f) {
        var lib = franjaLibre(R, O, d, f, ini); if (lib) nLibres++;
        return { desde: f.desde, hasta: f.hasta, texto: window.franjaTexto(f.desde, f.hasta), libre: lib, valor: clave(d) + " " + f.desde };
      });
      dias.push({ clave: clave(d), dia: new Date(diaIni(d) + 12 * H), hoy: d === hoy, franjas: fs });
    }
    return { ya: tipo === "almacen" && hoyPosible(R, O, hoy, m), dias: dias };
  };
  // Entrega conjunta (pedidos mixtos): la fecha más tardía
  window.fechaConjunta = function (lista) {
    var r = null;
    for (var i = 0; i < lista.length; i++) if (lista[i] && (!r || lista[i].dia > r.dia)) r = lista[i];
    return r;
  };
})();

/* Pasos de un pedido confirmado (fase 3). Los marca el panel; el cliente los ve en Mis pedidos.
   Stock en tienda: confirmado → en preparación → en ruta → entregado · Por pedido: + en abastecimiento y recibido (recogido en Shalom)
   Provincia: sin «recibido»; «en ruta» = en camino a su agencia Shalom. (Los mismos están en servidor/util.js) */
window.FLUJOS = {
  almacen: ["confirmado", "preparacion", "ruta", "entregado"],
  proveedor: ["confirmado", "abastecimiento", "recibido", "preparacion", "ruta", "entregado"],
  almacenProv: ["confirmado", "preparacion", "ruta", "entregado"],
  proveedorProv: ["confirmado", "abastecimiento", "preparacion", "ruta", "entregado"],
};
window.flujoDe = function (origen, entrega) { return window.FLUJOS[(origen === "almacen" ? "almacen" : "proveedor") + (entrega === "provincia" ? "Prov" : "")]; };
window.PASOS = { confirmado: "Confirmado", abastecimiento: "En abastecimiento", recibido: "Recibido", preparacion: "En preparación", ruta: "En ruta", entregado: "Entregado" };
window.PASOS_CORTOS = { confirmado: "Confirmado", abastecimiento: "Abastecimiento", recibido: "Recibido", preparacion: "Preparación", ruta: "En ruta", entregado: "Entregado" };
window.pasoTxt = function (k, entrega, corto) {
  if (k === "ruta" && entrega === "provincia") return corto ? "En camino" : "En camino a tu agencia";
  return (corto ? window.PASOS_CORTOS : window.PASOS)[k] || k;
};
