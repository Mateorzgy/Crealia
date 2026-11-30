const PACK_DIR = 'assets/forma-outfits-transparentes';

export const SIZE_GUIDE = [
  { size: 'XS', busto: '80–84 cm', cintura: '62–66 cm', cadera: '88–92 cm' },
  { size: 'S', busto: '85–89 cm', cintura: '67–71 cm', cadera: '93–97 cm' },
  { size: 'M', busto: '90–94 cm', cintura: '72–76 cm', cadera: '98–102 cm' },
  { size: 'L', busto: '95–100 cm', cintura: '77–82 cm', cadera: '103–108 cm' },
  { size: 'XL', busto: '101–107 cm', cintura: '83–89 cm', cadera: '109–115 cm' }
];

export const LOOKS = [
  {
    index: 0,
    code: '01',
    title: 'Atelier Negro',
    edition: 'EDICIÓN NOCHE',
    subtitle: 'Silueta midi negra satinada con sandalias borgoña y argollas doradas.',
    src: `${PACK_DIR}/look-01-atelier.png`,
    alt: 'Look 01 Atelier Negro: Vestido Satinado Nocturno, Sandalias Tira Borgoña y Aros dorados Atelier',
    ratio: 1024 / 1536,
    footY: 1.0,
    garments: [
      {
        id: 'look-0-a',
        name: 'Vestido Satinado Nocturno',
        x: 52,
        y: 47,
        shapes: [
          '40,17 41,22 47,26 52,28 56,26 60,24 61,28 58,35 64,45 65,57 67,79 60,80 52,82 43,83 37,82 39,62 36,46 38,37 36,28'
        ]
      },
      {
        id: 'look-0-b',
        name: 'Sandalias Tira Borgoña',
        x: 56,
        y: 94,
        shapes: [
          '44,88 49,89 49,95 50,98 43,98 42,91',
          '59,89 64,88 67,94 71,98 69,99 61,99 58,92'
        ]
      },
      {
        id: 'extra-aros-dorados-atelier',
        name: 'Aros dorados Atelier',
        x: 56,
        y: 12,
        shapes: [
          '42,11 47,11 47,16 42,16',
          '53,10 58,10 58,15 53,15'
        ]
      }
    ]
  },
  {
    index: 1,
    code: '02',
    title: 'Sastrería Ónix',
    edition: 'SASTRERÍA ATELIER',
    subtitle: 'Conjunto negro sastrero de blazer con solapas satinadas, top y stilettos.',
    src: `${PACK_DIR}/look-02-sastreria.png`,
    alt: 'Look 02 Sastrería Ónix: Blazer Sastrero Ónix, Pantalón Pinzado Ónix, Top satinado negro y Stilettos negros',
    ratio: 1024 / 1536,
    footY: 0.99,
    garments: [
      {
        id: 'look-1-a',
        name: 'Blazer Sastrero Ónix',
        x: 64,
        y: 34,
        shapes: [
          '36,20 45,18 42,35 37,51 33,51 33,49 29,49 32,33',
          '55,17 67,19 70,35 69,49 63,48 63,51 58,51 54,39 54,28'
        ]
      },
      {
        id: 'extra-top-satinado-negro',
        name: 'Top satinado negro',
        x: 49,
        y: 30,
        shapes: ['44,24 49,26 54,24 53,36 43,36']
      },
      {
        id: 'look-1-b',
        name: 'Pantalón Pinzado Ónix',
        x: 56,
        y: 66,
        shapes: [
          '42,36 54,36 56,48 63,51 67,72 70,94 57,94 52,72 48,54 48,74 52,90 44,92 38,91 37,65 34,51 40,49'
        ]
      },
      {
        id: 'extra-stilettos-negros',
        name: 'Stilettos negros',
        x: 57,
        y: 95,
        shapes: [
          '41,91 50,90 50,95 41,96 40,94',
          '63,93 71,93 72,99 69,99 63,97'
        ]
      }
    ]
  },
  {
    index: 2,
    code: '03',
    title: 'Edición Champagne',
    edition: 'EDICIÓN NOCHE',
    subtitle: 'Vestido largo tono champagne con hombro asimétrico y aros escultóricos.',
    src: `${PACK_DIR}/look-03-champagne.png`,
    alt: 'Look 03 Edición Champagne: Vestido Gala Champagne y Aros Esculturales Oro',
    ratio: 1024 / 1536,
    footY: 1.0,
    garments: [
      {
        id: 'look-2-a',
        name: 'Vestido Gala Champagne',
        x: 52,
        y: 60,
        shapes: [
          '40,21 43,28 47,30 55,24 61,28 62,38 64,51 67,73 74,95 66,98 52,99 39,98 26,94 33,83 38,61 40,46 45,39 40,31 39,25'
        ]
      },
      {
        id: 'look-2-b',
        name: 'Aros Esculturales Oro',
        x: 46,
        y: 15,
        shapes: ['43,11 48,12 48,18 43,18']
      }
    ]
  },
  {
    index: 3,
    code: '04',
    title: 'Entre Calles',
    edition: 'ABRIGOS DE CIUDAD',
    subtitle: 'Abrigo a cuadros en tonos oscuros combinado con bolso trenzado borgoña.',
    note: 'Look ilustrativo de demo: piernas y calzado fueron reconstruidos visualmente; las fichas disponibles corresponden al abrigo y al bolso.',
    src: `${PACK_DIR}/look-04-entre-calles.png`,
    alt: 'Look 04 Entre Calles: Abrigo Escocia y Bolso Trama Borgoña',
    ratio: 1024 / 1536,
    footY: 1.0,
    garments: [
      {
        id: 'look-3-a',
        name: 'Abrigo Escocia',
        x: 52,
        y: 38,
        shapes: [
          '41,17 49,17 55,20 62,30 68,42 73,57 59,60 52,58 51,53 44,53 43,58 35,58 27,57 30,42 30,31 34,23'
        ]
      },
      {
        id: 'look-3-b',
        name: 'Bolso Trama Borgoña',
        x: 49,
        y: 66,
        shapes: ['38,61 59,61 66,63 61,73 36,73 31,63']
      }
    ]
  },
  {
    index: 4,
    code: '05',
    title: 'Borgoña de Ciudad',
    edition: 'ABRIGOS & PUNTO',
    subtitle: 'Tapado recto borgoña abierto sobre polera arena, pantalón recto, botines y tote.',
    src: `${PACK_DIR}/look-05-borgona.png`,
    alt: 'Look 05 Borgoña de Ciudad: Tapado Lana Borgoña, Polera Cashmere Arena, Pantalón negro recto, Botines negros y Tote borgoña',
    ratio: 1024 / 1536,
    footY: 0.978,
    garments: [
      {
        id: 'look-4-a',
        name: 'Tapado Lana Borgoña',
        x: 63,
        y: 40,
        shapes: [
          '35,21 44,18 41,37 36,52 38,71 36,73 33,50 29,49 32,34',
          '54,18 65,20 69,36 69,50 63,49 68,54 72,71 66,73 61,56 54,37 53,27'
        ]
      },
      {
        id: 'look-4-b',
        name: 'Polera Cashmere Arena',
        x: 48,
        y: 29,
        shapes: ['44,17 54,16 54,28 54,40 41,40 42,28']
      },
      {
        id: 'extra-pantalon-negro-recto',
        name: 'Pantalón negro recto',
        x: 53,
        y: 61,
        shapes: [
          '41,40 55,40 60,55 66,73 69,87 60,87 54,67 49,54 48,68 49,86 40,86 38,67 37,51'
        ]
      },
      {
        id: 'extra-botines-negros',
        name: 'Botines negros',
        x: 55,
        y: 92,
        shapes: [
          '43,86 49,86 50,92 43,95 39,94 40,91',
          '63,87 69,87 72,95 70,97 63,94 62,90'
        ]
      },
      {
        id: 'extra-tote-borgona',
        name: 'Tote borgoña',
        x: 32,
        y: 71,
        shapes: ['31,54 34,54 35,64 38,81 28,81 26,75 28,64']
      }
    ]
  },
  {
    index: 5,
    code: '06',
    title: 'Palazzo Marfil',
    edition: 'ESENCIALES DE DÍA',
    subtitle: 'Camisa marfil fluida, pantalón palazzo negro, clutch borgoña y zapatos planos.',
    src: `${PACK_DIR}/look-06-palazzo.png`,
    alt: 'Look 06 Palazzo Marfil: Camisa Seda Marfil, Clutch Atelier Borgoña, Pantalón palazzo negro y Zapatos planos negros',
    ratio: 1024 / 1536,
    footY: 0.979,
    garments: [
      {
        id: 'look-5-a',
        name: 'Camisa Seda Marfil',
        x: 51,
        y: 31,
        shapes: [
          '42,19 49,25 54,20 62,23 66,35 67,42 60,42 59,39 39,39 37,43 29,42 30,31 33,23'
        ]
      },
      {
        id: 'look-5-b',
        name: 'Clutch Atelier Borgoña',
        x: 36,
        y: 52,
        shapes: ['28,46 47,47 47,57 25,55']
      },
      {
        id: 'extra-pantalon-palazzo-negro',
        name: 'Pantalón palazzo negro',
        x: 56,
        y: 69,
        shapes: [
          '39,39 59,39 62,53 67,75 73,94 60,95 54,70 49,54 49,73 50,93 41,94 37,75 34,57 47,57 47,47 37,46'
        ]
      },
      {
        id: 'extra-zapatos-planos-negros',
        name: 'Zapatos planos negros',
        x: 63,
        y: 95,
        shapes: [
          '41,92 50,92 49,98 41,98 40,95',
          '65,93 74,93 81,96 79,98 65,97'
        ]
      }
    ]
  }
];

export const PRODUCTS = [
  // ---- 12 Existing Catalog Products (IDs preserved, images updated to producto-look-*.png) ----
  {
    id: 'look-0-a',
    number: '01',
    lookIndex: 0,
    lookTitle: 'Atelier Negro',
    name: 'Vestido Satinado Nocturno',
    category: 'noche',
    categoryLabel: 'Edición Noche',
    price: 4890,
    oldPrice: null,
    sale: false,
    existingCatalog: true,
    image: `${PACK_DIR}/producto-look-0-a.png`,
    description: 'Vestido midi negro de brillo satinado, breteles finos y escote drapeado.',
    detailNote: 'Silueta fluida al cuerpo · Datos ilustrativos de demo',
    sizeLabel: 'Talle',
    requiresSize: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { key: 'negro', label: 'Negro', hex: '#141211', image: `${PACK_DIR}/producto-look-0-a.png` },
      { key: 'champagne', label: 'Champagne', hex: '#d7be98', image: 'assets/dress-champagne.webp' },
      { key: 'borgona', label: 'Borgoña', hex: '#631220', image: 'assets/dress-borgona.webp' }
    ]
  },
  {
    id: 'look-0-b',
    number: '02',
    lookIndex: 0,
    lookTitle: 'Atelier Negro',
    name: 'Sandalias Tira Borgoña',
    category: 'calzado',
    categoryLabel: 'Calzado',
    price: 2790,
    oldPrice: null,
    sale: false,
    existingCatalog: true,
    image: `${PACK_DIR}/producto-look-0-b.png`,
    description: 'Sandalias borgoña de taco fino con pulsera al tobillo y tira delantera delgada.',
    detailNote: 'Calzado de noche · Datos ilustrativos de demo',
    sizeLabel: 'Número',
    requiresSize: true,
    sizes: ['36', '37', '38', '39', '40']
  },
  {
    id: 'look-1-a',
    number: '03',
    lookIndex: 1,
    lookTitle: 'Sastrería Ónix',
    name: 'Blazer Sastrero Ónix',
    category: 'sastreria',
    categoryLabel: 'Sastrería',
    price: 3840,
    oldPrice: 5490,
    sale: true,
    existingCatalog: true,
    image: `${PACK_DIR}/producto-look-1-a.png`,
    description: 'Blazer negro estructurado de un botón con solapas en pico de acabado satinado.',
    detailNote: 'Corte entallado · Selección ilustrativa −30%',
    sizeLabel: 'Talle',
    requiresSize: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'look-1-b',
    number: '04',
    lookIndex: 1,
    lookTitle: 'Sastrería Ónix',
    name: 'Pantalón Pinzado Ónix',
    category: 'sastreria',
    categoryLabel: 'Sastrería',
    price: 3290,
    oldPrice: null,
    sale: false,
    existingCatalog: true,
    image: `${PACK_DIR}/producto-look-1-b.png`,
    description: 'Pantalón negro de tiro alto con doble pinza frontal y pernera amplia.',
    detailNote: 'Caída sastrera · Datos ilustrativos de demo',
    sizeLabel: 'Talle',
    requiresSize: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'look-2-a',
    number: '05',
    lookIndex: 2,
    lookTitle: 'Edición Champagne',
    name: 'Vestido Gala Champagne',
    category: 'noche',
    categoryLabel: 'Edición Noche',
    price: 6290,
    oldPrice: null,
    sale: false,
    existingCatalog: true,
    image: `${PACK_DIR}/producto-look-2-a.png`,
    description: 'Vestido largo tono champagne con hombro asimétrico drapeado y caída fluida.',
    detailNote: 'Largo de noche · Datos ilustrativos de demo',
    sizeLabel: 'Talle',
    requiresSize: true,
    sizes: ['XS', 'S', 'M', 'L']
  },
  {
    id: 'look-2-b',
    number: '06',
    lookIndex: 2,
    lookTitle: 'Edición Champagne',
    name: 'Aros Esculturales Oro',
    category: 'accesorios',
    categoryLabel: 'Accesorios',
    price: 1290,
    oldPrice: null,
    sale: false,
    existingCatalog: true,
    image: `${PACK_DIR}/producto-look-2-b.png`,
    description: 'Aros colgantes dorados de formas orgánicas encadenadas y brillo satinado.',
    detailNote: 'Medida única · Datos ilustrativos de demo',
    sizeLabel: 'Medida',
    requiresSize: false,
    sizes: ['Única']
  },
  {
    id: 'look-3-a',
    number: '07',
    lookIndex: 3,
    lookTitle: 'Entre Calles',
    name: 'Abrigo Escocia',
    category: 'abrigos',
    categoryLabel: 'Abrigos',
    price: 3140,
    oldPrice: 4490,
    sale: true,
    existingCatalog: true,
    image: `${PACK_DIR}/producto-look-3-a.png`,
    description: 'Abrigo a cuadros azul noche y verde oscuro con solapa clásica y bolsillos con tapeta.',
    detailNote: 'Largo medio · Selección ilustrativa −30%',
    sizeLabel: 'Talle',
    requiresSize: true,
    sizes: ['S', 'M', 'L', 'XL']
  },
  {
    id: 'look-3-b',
    number: '08',
    lookIndex: 3,
    lookTitle: 'Entre Calles',
    name: 'Bolso Trama Borgoña',
    category: 'accesorios',
    categoryLabel: 'Accesorios',
    price: 2890,
    oldPrice: null,
    sale: false,
    existingCatalog: true,
    image: `${PACK_DIR}/producto-look-3-b.png`,
    description: 'Bolso estructurado borgoña con textura trenzada, tachas laterales doradas y asa rígida.',
    detailNote: 'Medida única · Datos ilustrativos de demo',
    sizeLabel: 'Medida',
    requiresSize: false,
    sizes: ['Única']
  },
  {
    id: 'look-4-a',
    number: '09',
    lookIndex: 4,
    lookTitle: 'Borgoña de Ciudad',
    name: 'Tapado Lana Borgoña',
    category: 'abrigos',
    categoryLabel: 'Abrigos',
    price: 3630,
    oldPrice: 5190,
    sale: true,
    existingCatalog: true,
    image: `${PACK_DIR}/producto-look-4-a.png`,
    description: 'Tapado largo borgoña de línea recta, solapa clásica y frente estructurado con dos botones.',
    detailNote: 'Corte recto abierto · Selección ilustrativa −30%',
    sizeLabel: 'Talle',
    requiresSize: true,
    sizes: ['XS', 'S', 'M', 'L']
  },
  {
    id: 'look-4-b',
    number: '10',
    lookIndex: 4,
    lookTitle: 'Borgoña de Ciudad',
    name: 'Polera Cashmere Arena',
    category: 'sastreria',
    categoryLabel: 'Sastrería',
    price: 2190,
    oldPrice: null,
    sale: false,
    existingCatalog: true,
    image: `${PACK_DIR}/producto-look-4-b.png`,
    description: 'Polera lisa tono arena de cuello alto doblado con terminación acanalada.',
    detailNote: 'Tejido fino · Datos ilustrativos de demo',
    sizeLabel: 'Talle',
    requiresSize: true,
    sizes: ['XS', 'S', 'M', 'L']
  },
  {
    id: 'look-5-a',
    number: '11',
    lookIndex: 5,
    lookTitle: 'Palazzo Marfil',
    name: 'Camisa Seda Marfil',
    category: 'sastreria',
    categoryLabel: 'Sastrería',
    price: 2490,
    oldPrice: null,
    sale: false,
    existingCatalog: true,
    image: `${PACK_DIR}/producto-look-5-a.png`,
    description: 'Camisa marfil de caída suave con cuello clásico, puños abotonados y cartera frontal.',
    detailNote: 'Calce fluido · Datos ilustrativos de demo',
    sizeLabel: 'Talle',
    requiresSize: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'look-5-b',
    number: '12',
    lookIndex: 5,
    lookTitle: 'Palazzo Marfil',
    name: 'Clutch Atelier Borgoña',
    category: 'accesorios',
    categoryLabel: 'Accesorios',
    price: 1670,
    oldPrice: 2390,
    sale: true,
    existingCatalog: true,
    image: `${PACK_DIR}/producto-look-5-b.png`,
    description: 'Sobre estructurado borgoña liso con solapa de líneas geométricas.',
    detailNote: 'Medida única · Selección ilustrativa −30%',
    sizeLabel: 'Medida',
    requiresSize: false,
    sizes: ['Única']
  },

  // ---- 8 New Complementary Products from manifest.json (explicit illustrative demo data) ----
  {
    id: 'extra-aros-dorados-atelier',
    number: '13',
    lookIndex: 0,
    lookTitle: 'Atelier Negro',
    name: 'Aros dorados Atelier',
    category: 'accesorios',
    categoryLabel: 'Accesorios',
    price: 1190,
    oldPrice: null,
    sale: false,
    existingCatalog: false,
    image: `${PACK_DIR}/producto-extra-aros-dorados-atelier.png`,
    description: 'Argollas doradas anchas de contorno suave y acabado pulido.',
    detailNote: 'Ficha complementaria · Precio y disponibilidad ilustrativos de demo',
    sizeLabel: 'Medida',
    requiresSize: false,
    sizes: ['Única']
  },
  {
    id: 'extra-top-satinado-negro',
    number: '14',
    lookIndex: 1,
    lookTitle: 'Sastrería Ónix',
    name: 'Top satinado negro',
    category: 'sastreria',
    categoryLabel: 'Sastrería',
    price: 1590,
    oldPrice: null,
    sale: false,
    existingCatalog: false,
    image: `${PACK_DIR}/producto-extra-top-satinado-negro.png`,
    description: 'Top negro de escote en V, breteles delgados y caída liviana con brillo suave.',
    detailNote: 'Ficha complementaria · Precio y talles ilustrativos de demo',
    sizeLabel: 'Talle (demo)',
    requiresSize: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'extra-stilettos-negros',
    number: '15',
    lookIndex: 1,
    lookTitle: 'Sastrería Ónix',
    name: 'Stilettos negros',
    category: 'calzado',
    categoryLabel: 'Calzado',
    price: 2890,
    oldPrice: null,
    sale: false,
    existingCatalog: false,
    image: `${PACK_DIR}/producto-extra-stilettos-negros.png`,
    description: 'Zapatos negros lisos de punta afinada y taco aguja alto.',
    detailNote: 'Ficha complementaria · Precio y numeración ilustrativos de demo',
    sizeLabel: 'Número (demo)',
    requiresSize: true,
    sizes: ['36', '37', '38', '39', '40']
  },
  {
    id: 'extra-pantalon-negro-recto',
    number: '16',
    lookIndex: 4,
    lookTitle: 'Borgoña de Ciudad',
    name: 'Pantalón negro recto',
    category: 'sastreria',
    categoryLabel: 'Sastrería',
    price: 2990,
    oldPrice: null,
    sale: false,
    existingCatalog: false,
    image: `${PACK_DIR}/producto-extra-pantalon-negro-recto.png`,
    description: 'Pantalón negro de pierna recta y largo al tobillo con cintura limpia.',
    detailNote: 'Ficha complementaria · Precio y talles ilustrativos de demo',
    sizeLabel: 'Talle (demo)',
    requiresSize: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'extra-botines-negros',
    number: '17',
    lookIndex: 4,
    lookTitle: 'Borgoña de Ciudad',
    name: 'Botines negros',
    category: 'calzado',
    categoryLabel: 'Calzado',
    price: 3490,
    oldPrice: null,
    sale: false,
    existingCatalog: false,
    image: `${PACK_DIR}/producto-extra-botines-negros.png`,
    description: 'Botines negros de caña al tobillo con cierre lateral interior y taco bloque bajo.',
    detailNote: 'Ficha complementaria · Precio y numeración ilustrativos de demo',
    sizeLabel: 'Número (demo)',
    requiresSize: true,
    sizes: ['36', '37', '38', '39', '40']
  },
  {
    id: 'extra-tote-borgona',
    number: '18',
    lookIndex: 4,
    lookTitle: 'Borgoña de Ciudad',
    name: 'Tote borgoña',
    category: 'accesorios',
    categoryLabel: 'Accesorios',
    price: 3190,
    oldPrice: null,
    sale: false,
    existingCatalog: false,
    image: `${PACK_DIR}/producto-extra-tote-borgona.png`,
    description: 'Bolso tote vertical borgoña de acabado liso y asas largas al hombro.',
    detailNote: 'Ficha complementaria · Precio y medidas ilustrativos de demo',
    sizeLabel: 'Medida',
    requiresSize: false,
    sizes: ['Única']
  },
  {
    id: 'extra-pantalon-palazzo-negro',
    number: '19',
    lookIndex: 5,
    lookTitle: 'Palazzo Marfil',
    name: 'Pantalón palazzo negro',
    category: 'sastreria',
    categoryLabel: 'Sastrería',
    price: 3390,
    oldPrice: null,
    sale: false,
    existingCatalog: false,
    image: `${PACK_DIR}/producto-extra-pantalon-palazzo-negro.png`,
    description: 'Pantalón negro largo de tiro alto y pernera amplia con caída recta.',
    detailNote: 'Ficha complementaria · Precio y talles ilustrativos de demo',
    sizeLabel: 'Talle (demo)',
    requiresSize: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'extra-zapatos-planos-negros',
    number: '20',
    lookIndex: 5,
    lookTitle: 'Palazzo Marfil',
    name: 'Zapatos planos negros',
    category: 'calzado',
    categoryLabel: 'Calzado',
    price: 2390,
    oldPrice: null,
    sale: false,
    existingCatalog: false,
    image: `${PACK_DIR}/producto-extra-zapatos-planos-negros.png`,
    description: 'Bailarinas negras lisas de escote limpio y punta suavemente afinada.',
    detailNote: 'Ficha complementaria · Precio y numeración ilustrativos de demo',
    sizeLabel: 'Número (demo)',
    requiresSize: true,
    sizes: ['36', '37', '38', '39', '40']
  }
];

export const PRODUCT_BY_ID = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));

export const formatMoney = n =>
  '$ ' + Number(n).toLocaleString('es-UY', { maximumFractionDigits: 0 });
