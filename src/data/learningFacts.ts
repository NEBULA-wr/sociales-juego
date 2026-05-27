export interface FactItem {
  id: string;
  category: string;
  title: string;
  summary: string;
  details: string[];
  emoji: string;
  color: string;
}

export const LEARNING_FACTS: FactItem[] = [
  {
    id: 'f1',
    category: 'Historia',
    title: 'Los Padres de la Patria',
    summary: 'Los tres grandes patriotas fundadores de la República Dominicana liderando la sociedad secreta La Trinitaria.',
    emoji: '🇩🇴',
    color: 'from-blue-600 to-indigo-700',
    details: [
      '**Juan Pablo Duarte (1813-1876):** El ideólogo principal del proyecto de independencia nacional. Fundó la sociedad secreta *La Trinitaria* en 1838 para educar y movilizar al pueblo contra el yugo extranjero.',
      '**Francisco del Rosario Sánchez (1817-1861):** Estratega y firme defensor soberano. Izó la primera bandera dominicana en la Puerta del Conde el 27 de febrero de 1844 ante el grito de libertad.',
      '**Matías Ramón Mella (1816-1864):** El brazo militar decisivo de la causa. Disparó el célebre trabucazo libertador la noche del 27 de febrero de 1844 en la Puerta de la Misericordia, llamando al pueblo a la insurrección.'
    ]
  },
  {
    id: 'f2',
    category: 'Símbolos Patrios',
    title: 'Nuestra Identidad Nacional',
    summary: 'La Bandera, el Escudo, el Himno Nacional y otros símbolos declarados por la constitución.',
    emoji: '🛡️',
    color: 'from-red-600 to-amber-600',
    details: [
      '**La Bandera:** Es el máximo símbolo de libertad. El azul representa el cielo que protege la patria, el rojo la sangre derramada por los patriotas, y la cruz blanca la paz y la unión del pueblo.',
      '**El Escudo de Armas:** Es el único escudo en todo el mundo que lleva una Biblia abierta en el centro (en el evangelio de San Juan 8:32: "Y conoceréis la verdad, y la verdad os hará libres"). Lleva encima el lema "Dios, Patria y Libertad".',
      '**El Himno Nacional:** Compuesto por las gloriosas estrofas líricas creadas por Emilio Prud-Homme, con acordes musicales épicos del maestro José Reyes.',
      '**La Cigua Palmera:** Ave nacional endémica. Vive en colonias ingeniosas de grandes nidos y se encuentra por todas las regiones del país.'
    ]
  },
  {
    id: 'f3',
    category: 'Geografía',
    title: 'Tesoros de la Naturaleza',
    summary: 'La gran variedad orográfica, ecológica y biológica que adorna la isla de Quisqueya.',
    emoji: '🌴',
    color: 'from-emerald-600 to-teal-700',
    details: [
      '**Pico Duarte:** Con 3,087 metros de altura, es el punto culminante de la Cordillera Central y de toda la región de las Antillas.',
      '**Lago Enriquillo:** Un misterio ecológico de agua hipersalada situado a 40 metros bajo el nivel del mar, poblado por iguanas raras de las rocas y cocodrilos americanos.',
      '**Los Haitises:** Un parque nacional salpicado de mogotes, manglares y cavernas vírgenes donde los aborígenes taínos dejaron grabados glifos y pictografías místicas.',
      '**Río Yaque del Norte:** El río de mayor longitud del país, fluyendo a lo largo de las fértiles tierras del Cibao brindando vida e irrigación.'
    ]
  },
  {
    id: 'f4',
    category: 'Cultura y Tradición',
    title: 'Ritmo, Sabor y Folklore',
    summary: 'La mezcla rica de raíces africanas, taínas y españolas que componen la alegría de nuestra gente.',
    emoji: '🎶',
    color: 'from-pink-600 to-rose-600',
    details: [
      '**Merengue:** Declarado Patrimonio Inmaterial de la Humanidad por la UNESCO. Se baila con el compás alegre del güiro, la tambora y el acordeón en cada rincón del país.',
      '**Bachata:** Un género romántico, poético e inmensamente popular en todo el planeta que nació en los sectores populares de la sociedad dominicana.',
      '**Carnaval:** El Carnaval de La Vega es legendario. Sus diablos cojuelos con máscaras de papel maché y trajes brillantes de cascabeles asustan y divierten a locales por igual.',
      '**El Mangú:** El plato de desayuno por excelencia, consistente en plátanos verdes hervidos y machacados con mantequilla, servido con cebollas fritas en vinagre y el famoso "tres golpes" (queso frito, salami y huevo).'
    ]
  }
];
