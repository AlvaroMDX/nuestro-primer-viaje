// Itinerario del 26 de diciembre. Las coordenadas son del mapa ilustrado (0-1000),
// no geográficas: el norte (Castellana) está comprimido para que quepa en pantalla.
const TRIP = {
  title: 'Nuestro primer viaje',
  couple: 'Ainhoa & Álvaro',
  dateLabel: 'Madrid · sábado 26 de diciembre de 2026',
  date: '2026-12-26T08:15:00',
  // Hasta esta fecha la web enseña solo el candado con la cuenta atrás.
  unlockAt: '2026-12-25T17:00:00+01:00',
  dedication: 'Si pudiera darte una sola cosa en la vida, te daría la capacidad de verte a través de mis ojos, para que te des cuenta de lo especial que eres.',
  signature: 'Álvaro',
};

const STEPS = [
  {
    id: 'salida', time: '08:15', emoji: '🚗', x: 955, y: 950,
    title: 'Salimos hacia Madrid',
    place: 'Villarejo de Salvanés → Metro Rivas Futura (L9)',
    desc: 'Coche hasta Rivas Futura y de ahí en metro. Calcula una hora larga hasta Nuevos Ministerios.',
    tips: [
      'L9 dirección Madrid (según el día toca cambiar de tren en Puerta de Arganda), cambio en Avenida de América a la L6 y bajada en Nuevos Ministerios.',
      'Rivas no está en la zona A: saca billete combinado o un abono que cubra la zona B1.',
      'Dejamos el coche cerca de la estación: a la vuelta el Uber nos deja ahí.',
    ],
  },
  {
    id: 'eci', time: '10:00', emoji: '🛍️', x: 690, y: 118,
    photo: 'eci',
    title: 'El Corte Inglés de Castellana',
    place: 'Nuevos Ministerios · Raimundo Fernández Villaverde, 79',
    desc: 'Abre a las 10:00. Desayuno tranquilo y vuelta por la planta de Navidad y la decoración antes de que se llene.',
    tips: ['Los sábados de diciembre se llena a partir de mediodía: mejor a primera hora.'],
  },
  {
    id: 'mercadillo', time: '12:00', emoji: '🎪', x: 728, y: 142,
    photo: 'mercadillo',
    photo2: 'mercadillo-fachada',
    title: 'Mercadillo navideño de Nuevos Ministerios',
    place: 'Explanada de El Corte Inglés de Castellana',
    desc: 'Abre justo a las 12:00 y es el mercadillo más gastronómico de Madrid: food trucks, casetas de regalos y espectáculo de luces. Buen sitio para un aperitivo antes de bajar al centro.',
    tips: ['Entrada libre.', 'El estadio Bernabéu queda a 10 minutos andando, por si te apetece una foto.'],
  },
  {
    id: 'mercado2', time: '13:15', emoji: '🎄', choice: true,
    title: 'Segundo mercadillo',
    question: '¿A cuál vamos?',
    options: [
      {
        id: 'pmayor', emoji: '🎄', x: 402, y: 615, tag: 'El clásico', place: 'Plaza Mayor',
        photo: 'pmayor',
        name: 'Mercado de Navidad de la Plaza Mayor',
        blurb: 'Más de cien casetas con figuritas de belén, adornos y artículos de broma, rodeadas por los soportales.',
        how: 'Cercanías C3/C4 de Nuevos Ministerios a Sol (8 min) y 3 min andando.',
      },
      {
        id: 'pespana', emoji: '✨', x: 300, y: 428, tag: 'El nuevo', place: 'Plaza de España',
        photo: 'pespana',
        name: 'La Navideña, Plaza de España',
        blurb: 'Más amplio y moderno, junto a los Jardines de Sabatini. Sábados de 10:00 a 22:00.',
        how: 'Metro L10 directo de Nuevos Ministerios a Plaza de España (10 min).',
      },
    ],
  },
  {
    id: 'comida', time: '14:30', emoji: '🍽️', choice: true, filters: true,
    title: 'Comida',
    question: '¿Dónde comemos?',
    note: 'Precios orientativos por persona: $ hasta 15 €, $$ 15-30 €, $$$ más de 40 €.',
    options: [
      {
        id: 'fiveguys', emoji: '🍔', x: 444, y: 484, price: '$$', type: 'Hamburguesa',
        logo: 'img/logos/fiveguys.svg',
        name: 'Five Guys Gran Vía', place: 'Gran Vía, 44',
        blurb: 'Hamburguesas y patatas a lo grande, en plena Gran Vía. Sin reserva y rápido.',
        carta: [{ src: 'fiveguys-1', cap: 'Hamburguesa con queso' }, { src: 'fiveguys-2', cap: 'Hamburguesa, patatas y batido' }],
      },
      {
        id: 'casarua', emoji: '🥖', x: 398, y: 634, price: '$', type: 'Castiza',
        badge: { text: 'Casa<br>Rúa', bg: '#f4d35e', fg: '#7a1f12' },
        name: 'Casa Rúa', place: 'C/ Ciudad Rodrigo, 3',
        blurb: 'El bocadillo de calamares de toda la vida, pegado a la Plaza Mayor. Barato y rápido, en barra.',
        carta: [{ src: 'casarua-1', cap: 'Bocadillo de calamares' }, { src: 'casarua-2', cap: 'Calamares y caña' }],
      },
      {
        id: 'sanmiguel', emoji: '🫒', x: 374, y: 618, price: '$$', type: 'Mediterránea',
        logo: 'img/logos/sanmiguel.png',
        name: 'Mercado de San Miguel', place: 'Plaza de San Miguel',
        blurb: 'Mercado de hierro y cristal lleno de puestos: croquetas, jamón, ostras, pinchos. Se pica de varios sitios.',
        carta: [{ src: 'sanmiguel-ostras', cap: 'Ostras' }, { src: 'sanmiguel-gildas', cap: 'Gildas' }, { src: 'sanmiguel-2', cap: 'Montaditos' }],
      },
      {
        id: 'kagura', emoji: '🍜', x: 370, y: 590, price: '$$', type: 'Asiática',
        logo: 'img/logos/kagura.png',
        name: 'Ramen Kagura', place: 'C/ de las Fuentes, 1 (Ópera)',
        blurb: 'Ramen japonés con muy buenas reseñas. Suele haber cola: apúntate nada más llegar.',
        carta: [{ src: 'kagura-1', cap: 'Sukiyaki miso ramen' }, { src: 'kagura-2', cap: 'Sukiyaki aburasoba' }, { src: 'kagura-3', cap: 'Sukiyaki tantan' }],
      },
      {
        id: 'botin', emoji: '🍖', x: 396, y: 662, price: '$$$', type: 'Castiza',
        badge: { text: 'Botín<br><small>1725</small>', bg: '#5b1a14', fg: '#f3d9a4' },
        name: 'Restaurante Botín', place: 'C/ de Cuchilleros, 17',
        blurb: 'El restaurante más antiguo del mundo según el Guinness (1725). Cochinillo y cordero asado. Hay que reservar.',
        carta: [{ src: 'botin-1', cap: 'Cochinillo asado' }, { src: 'botin-2', cap: 'Tuna en el comedor' }],
      },
    ],
  },
  {
    id: 'palacio', time: '16:00', emoji: '👑', x: 268, y: 552,
    photo: 'palacio',
    title: 'Palacio Real y la Almudena',
    place: 'Plaza de Oriente · Calle Bailén',
    desc: 'Paseo por la Plaza de Oriente, la fachada del Palacio Real y la catedral de la Almudena, que están una frente a otra. Por fuera es suficiente: entrar lleva hora y media larga.',
    tips: ['Desde los Jardines de Sabatini, al lado, se ve el palacio entero.'],
  },
  {
    id: 'atardecer', time: '17:30', emoji: '🌅', choice: true,
    title: 'Atardecer',
    question: '¿Dónde vemos ponerse el sol? (17:58)',
    options: [
      {
        id: 'debod', emoji: '🌅', x: 200, y: 398, tag: 'Gratis', place: 'Parque del Oeste, C/ Ferraz, 1',
        photo: 'debod',
        name: 'Templo de Debod',
        blurb: 'Un templo egipcio de verdad, con el sol cayendo detrás de la Casa de Campo. El atardecer más famoso de Madrid.',
        how: '15 min andando desde el Palacio.',
      },
      {
        id: 'circulo', emoji: '🏙️', x: 598, y: 542, tag: 'Con entrada', place: 'C/ de Alcalá, 42',
        photo: 'circulo',
        name: 'Azotea del Círculo de Bellas Artes',
        blurb: 'Vistas de 360° sobre Gran Vía y el edificio Metrópolis, con algo de beber. Se paga entrada: mira horario y precio antes.',
        how: '25 min andando o metro de Ópera a Sevilla.',
      },
    ],
  },
  {
    id: 'granvia', time: '18:20', emoji: '💡', x: 430, y: 493,
    photo: 'granvia',
    title: 'Gran Vía y el letrero de Schweppes',
    place: 'Plaza de Callao',
    desc: 'Ya de noche, Gran Vía con las luces de Navidad encendidas. En Callao está el edificio Carrión con su letrero luminoso de Schweppes: foto obligada desde la esquina de la plaza.',
    tips: ['Es la misma calle del teatro: a las 20:45 volvemos aquí.'],
  },
  {
    id: 'sol', time: '18:45', emoji: '🐻', x: 478, y: 579,
    photo: 'sol',
    title: 'Puerta del Sol',
    place: 'Puerta del Sol',
    desc: 'El reloj de las campanadas, el kilómetro cero, el Oso y el Madroño y el gran árbol de Navidad iluminado.',
    tips: ['La placa del km 0 está en el suelo, frente a la Real Casa de Correos.'],
  },
  {
    id: 'cibeles', time: '19:05', emoji: '⛲', x: 681, y: 518,
    photo: 'cibeles',
    title: 'Cibeles',
    place: 'Plaza de Cibeles',
    desc: 'Calle de Alcalá abajo, con sus luces, hasta la fuente de Cibeles con el palacio iluminado detrás.',
    tips: ['El edificio Metrópolis, en el cruce de Alcalá con Gran Vía, queda de camino.'],
  },
  {
    id: 'puerta', time: '19:15', emoji: '🏛️', x: 766, y: 501,
    photo: 'puerta',
    title: 'Puerta de Alcalá',
    place: 'Plaza de la Independencia',
    desc: 'Ahí está, ahí está... iluminada de noche, a dos pasos de Cibeles y de la entrada del Retiro.',
    tips: [],
  },
  {
    id: 'merienda', time: '19:35', emoji: '☕', choice: true,
    title: 'Merienda',
    question: '¿Dónde merendamos?',
    options: [
      {
        id: 'starbucks', emoji: '☕', x: 500, y: 486, tag: 'Lo de siempre',
        photo: 'starbucks',
        logo: 'img/logos/starbucks.png',
        name: 'Starbucks', place: 'Hay varios por Gran Vía y Fuencarral',
        blurb: 'Un café de Navidad para entrar en calor antes de las tiendas.',
        carta: [{ src: 'starbucks-1', cap: 'Gingerbread Latte' }, { src: 'starbucks-2', cap: 'Chocolate caliente' }, { src: 'starbucks-3', cap: 'Hojaldre árbol de Navidad' }, { src: 'starbucks-4', cap: 'Cruffin de pistacho' }],
      },
      {
        id: 'manolo', emoji: '🥐', x: 624, y: 327, tag: 'Manolitos',
        photo: 'manolo',
        logo: 'img/logos/manolo.png',
        name: 'Manolo Bakes', place: 'Plaza de Santa Bárbara, 4',
        blurb: 'Los manolitos, mini cruasanes que se venden al peso. Este local tiene un 8,7 con más de 5.000 reseñas.',
        carta: [{ src: 'manolo-cebra', cap: 'Manolito cebra' }, { src: 'manolo-biscoff', cap: 'Manolito Biscoff' }, { src: 'manolo-pistacho', cap: 'Manolito pistacho' }, { src: 'manolo-dipnegro', cap: 'Manolito dip negro' }, { src: 'manolo-carta', cap: 'La carta de dulces' }],
      },
      {
        id: 'sangines', emoji: '🍫', x: 414, y: 576, tag: 'Churros',
        photo: 'sangines',
        logo: 'img/logos/sangines.png',
        name: 'Chocolatería San Ginés', place: 'Pasadizo de San Ginés, 5',
        blurb: 'Chocolate con churros desde 1894, en un pasadizo junto a Sol. Hay cola, pero va rápida.',
        carta: [{ src: 'sangines-1', cap: 'Chocolate con churros' }, { src: 'sangines-2', cap: 'Merienda en la terraza' }, { src: 'sangines-3', cap: 'El salón por dentro' }],
      },
      {
        id: 'mallorquina', emoji: '🍰', x: 494, y: 560, tag: 'Pastelería de 1894',
        photo: 'mallorquina',
        badge: { text: 'La<br>Mallor&shy;quina', bg: '#1f4e79', fg: '#f6e7c1' },
        name: 'La Mallorquina', place: 'Puerta del Sol, 8',
        blurb: 'La pastelería de toda la vida en Sol: napolitanas recién hechas y salón de té arriba, con vistas a la plaza.',
        carta: [{ src: 'mallorquina-1', cap: 'Napolitana de crema' }, { src: 'mallorquina-2', cap: 'Napolitana de chocolate' }, { src: 'mallorquina-3', cap: 'Milhojas' }, { src: 'mallorquina-4', cap: 'Roscón de Reyes' }],
      },
    ],
  },
  {
    id: 'fuencarral', time: '19:55', emoji: '🛍️', x: 526, y: 420,
    photo: 'fuencarral',
    title: 'Calle Fuencarral',
    place: 'De Gran Vía hacia Tribunal',
    desc: 'Tiendas de ropa y zapatillas, con Malasaña a un lado y Chueca al otro. Las tiendas suelen cerrar sobre las 21:00, así que es buen momento.',
    tips: ['Yuxus está en Fuencarral, 74, casi llegando a Tribunal.', 'A las 20:35 hay que bajar hacia el teatro: son 10 minutos andando.'],
  },
  {
    id: 'reyleon', time: '21:00', emoji: '🦁', x: 362, y: 444,
    photo: 'reyleon',
    title: 'El Rey León',
    place: 'Teatro Lope de Vega · Gran Vía, 55',
    desc: 'Las entradas ya están compradas. Llegamos sobre las 20:30 para entrar sin prisas. Dura unas dos horas y media con el descanso.',
    tips: ['Lleva las entradas descargadas en el móvil.'],
  },
  {
    id: 'hipnotico', time: '23:45', emoji: '🌀', x: 751, y: 233,
    photo: 'hipnotico',
    title: 'Cena en Hipnótico',
    place: 'Paseo de la Castellana, 43',
    desc: 'Cena con espectáculo y cocina mediterránea. Al salir del teatro, Uber hasta la Castellana (10-15 min): pedidlo nada más acabar la función, porque a esa hora sale toda Gran Vía a la vez.',
    tips: [
      'Piden ir smart casual: si vas todo el día en zapatillas, lleva algo para cambiarte.',
      'El Uber pasa por Cibeles iluminada.',
    ],
  },
  {
    id: 'vuelta', time: '01:30', emoji: '🌙', x: 925, y: 968,
    title: 'Vuelta a casa',
    place: 'Uber → Rivas Futura → Villarejo',
    desc: 'Uber hasta Rivas Futura (unos 25 minutos) para recoger el coche.',
    tips: ['Plan B: búho N301 desde Atocha (1:40 y 3:20, todos los días) hasta la parada Rivas Futura.'],
  },
];

// Fotos reales de Wikimedia Commons, con su autor y licencia.
const PHOTO_CREDITS = {
  "starbucks": {"author": "FDV", "license": "CC BY 3.0", "url": "https://commons.wikimedia.org/wiki/File:Starbucks-madrid-alcala.jpg"},
  "manolo": {"author": "Manolo Bakes", "license": "manolobakes.com", "url": "https://manolobakes.com"},
  "sangines": {"author": "Chocolatería San Ginés", "license": "chocolateriasangines.com", "url": "https://chocolateriasangines.com"},
  "mallorquina": {"author": "Tamorlan", "license": "CC BY 3.0", "url": "https://commons.wikimedia.org/wiki/File:Tocinillos_de_cielo-_(La_Mallorquina).jpg"},
  "eci": {"own": true},
  "mercadillo-fachada": {"author": "Madrid Happy People", "license": "madridhappypeople.com", "url": "https://www.madridhappypeople.com/ocio-madrid/mercadillo-de-navidad-el-corte-ingles/"},
  "mercadillo": {"author": "Madrid Happy People", "license": "madridhappypeople.com", "url": "https://www.madridhappypeople.com/ocio-madrid/mercadillo-de-navidad-el-corte-ingles/"},
  "pmayor": {"author": "esmadrid.com", "license": "Madrid Destino", "url": "https://www.esmadrid.com/agenda/navidad-madrid/mercadillos-navidenos"},
  "pespana": {"author": "esmadrid.com", "license": "Madrid Destino", "url": "https://www.esmadrid.com/agenda/navidena-mercadillo-plaza-espana"},
  "palacio": {
    "author": "Tim Adams",
    "license": "CC BY-SA 4.0",
    "url": "https://commons.wikimedia.org/wiki/File:Palacio_Real_de_Madrid_Julio_2016_(cropped).jpg"
  },
  "debod": {
    "author": "Jiuguang Wang",
    "license": "CC BY-SA 2.0",
    "url": "https://commons.wikimedia.org/wiki/File:Templo_de_Debod_in_Madrid.jpg"
  },
  "circulo": {"author": "Azotea del Círculo", "license": "azoteadelcirculo.com", "url": "https://www.azoteadelcirculo.com/"},
  "granvia": {
    "author": "Alfredo Urdaci / PromoMadrid",
    "license": "CC BY-SA 2.0",
    "url": "https://commons.wikimedia.org/wiki/File:MADRID_100206_UDCI_019.jpg"
  },
  "sol": {
    "author": "Alfredo Urdaci / PromoMadrid",
    "license": "CC BY-SA 2.0",
    "url": "https://commons.wikimedia.org/wiki/File:MADRID_100206_UDCI_023.jpg"
  },
  "cibeles": {
    "author": "Fernando",
    "license": "CC BY-SA 4.0",
    "url": "https://commons.wikimedia.org/wiki/File:Fuente_de_Cibeles_-_Dec_2024.jpg"
  },
  "puerta": {
    "author": "Diego Delso",
    "license": "CC BY-SA 4.0",
    "url": "https://commons.wikimedia.org/wiki/File:Puerta_de_Alcal%C3%A1,_Madrid,_Espa%C3%B1a,_2017-05-18,_DD_14.jpg"
  },
  "fuencarral": {
    "author": "Luis García (Zaqarbal)",
    "license": "CC BY-SA 3.0",
    "url": "https://commons.wikimedia.org/wiki/File:Calle_de_Fuencarral_(Madrid)_01.jpg"
  },
  "reyleon": {
    "author": "Webstage",
    "license": "CC BY-SA 3.0",
    "url": "https://commons.wikimedia.org/wiki/File:Patio_de_butacas..jpg"
  },
  "hipnotico": {"own": true}
};

// Sitios con decoración de Navidad que se pueden tocar en el mapa.
const XMAS = [
  { id: 'arbol-sol', x: 506, y: 600, name: 'Árbol de la Puerta del Sol',
    text: 'El árbol gigante de luces junto al reloj de las campanadas. Pasamos por aquí a las 18:45, ya de noche.' },
  { id: 'cortylandia', x: 462, y: 540, name: 'Cortylandia',
    text: 'La fachada de El Corte Inglés de Preciados llena de muñecos que cantan. Pilla de camino entre Gran Vía y Sol.' },
  { id: 'hermes-canalejas', x: 540, y: 553, name: 'Hermès en Canalejas',
    text: 'La fachada del Four Seasons, donde está Hermès, se convierte en un árbol de luces enorme. Está en Alcalá, entre Sol y Cibeles.' },
  { id: 'alcala', x: 628, y: 520, name: 'Luces de la calle Alcalá',
    text: 'El tramo de luces más bonito de Madrid, de Sol a Cibeles. Lo hacemos andando.' },
  { id: 'cibeles', x: 706, y: 494, name: 'Palacio de Cibeles',
    text: 'El Ayuntamiento iluminado en dorado. Aquí se encienden las luces de Navidad de Madrid cada año.' },
  { id: 'belen-puerta-alcala', x: 792, y: 524, name: 'Belén de la Puerta de Alcalá',
    text: 'La Puerta de Alcalá en azul, con un belén de vidriera al lado.' },
  { id: 'gran-via', x: 392, y: 468, name: 'Gran Vía',
    text: 'Gran Vía con sus luces de Navidad cuando cae la tarde.' },
  { id: 'plaza-mayor', x: 428, y: 628, name: 'Mercado de Navidad',
    text: 'Las casetas rojas de la Plaza Mayor y el árbol de luces en el centro.' },
  { id: 'calle-mayor', x: 336, y: 588, name: 'Calle Mayor',
    text: 'Las calles que llegan a la Plaza Mayor estrenan este año luces dibujadas por niños de colegios de Madrid.' },
];
