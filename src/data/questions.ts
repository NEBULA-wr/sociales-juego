import { QuizQuestion } from '../types';

export const QUESTIONS_POOL: QuizQuestion[] = [
  // HISTORIA
  {
    id: 'h1',
    question: '¿En qué año se firmó la primera Constitución de la República Dominicana en San Cristóbal?',
    options: ['1844', '1865', '1916', '1963'],
    correctIndex: 0,
    explanation: 'La primera Constitución dominicana fue firmada el 6 de noviembre de 1844 en San Cristóbal, meses después de la proclamación de la Independencia.',
    xpReward: 30,
    coinReward: 50,
    knowledgeCategory: 'history'
  },
  {
    id: 'h2',
    question: '¿Quién es considerada la cacica taína que gobernó el cacicazgo de Jaragua y defendió su cultura?',
    options: ['Anacaona', 'María Trinidad Sánchez', 'Salomé Ureña', 'Juana Saltitopa'],
    correctIndex: 0,
    explanation: 'Anacaona fue una de las líderes taínas más importantes, célebre por su belleza, inteligencia y composiciones líricas (areítos).',
    xpReward: 30,
    coinReward: 50,
    knowledgeCategory: 'history'
  },
  {
    id: 'h3',
    question: '¿Qué líder militar e intelectual dirigió la Guerra de la Restauración contra España?',
    options: ['Gregorio Luperón', 'Juan Pablo Duarte', 'Francisco del Rosario Sánchez', 'Matías Ramón Mella'],
    correctIndex: 0,
    explanation: 'El General Gregorio Luperón fue el héroe civil militar de la Restauración (1863-1865), garantizando la soberanía dominicana tras la anexión.',
    xpReward: 35,
    coinReward: 60,
    knowledgeCategory: 'history'
  },
  {
    id: 'h4',
    question: '¿Cuál de las heroínas nacionales confeccionó junto a Concepción Bona la primera bandera dominicana?',
    options: ['María Trinidad Sánchez', 'Abigail Mejía', 'Ercilia Pepín', 'Anacaona'],
    correctIndex: 0,
    explanation: 'María Trinidad Sánchez y Concepción Bona confeccionaron la primera Bandera Nacional, izada el 27 de febrero de 1844.',
    xpReward: 30,
    coinReward: 50,
    knowledgeCategory: 'history'
  },

  // GEOGRAFÍA
  {
    id: 'g1',
    question: '¿Cómo se llama el pico más alto de las Antillas, situado en la República Dominicana?',
    options: ['Pico Duarte', 'Pico Isabel de Torres', 'Monte Isabela', 'La Pelona'],
    correctIndex: 0,
    explanation: 'El Pico Duarte, ubicado en la Cordillera Central, tiene una elevación de 3,087 metros sobre el nivel del mar.',
    xpReward: 30,
    coinReward: 50,
    knowledgeCategory: 'geography'
  },
  {
    id: 'g2',
    question: '¿Qué lago dominicano es el punto más bajo de todo el Caribe y es conocido por sus cocodrilos?',
    options: ['Lago Enriquillo', 'Laguna de Rincón', 'Laguna de Oviedo', 'Presa de Hatillo'],
    correctIndex: 0,
    explanation: 'El Lago Enriquillo se encuentra a unos 40 metros bajo el nivel del mar y alberga una población notable de cocodrilos americanos.',
    xpReward: 30,
    coinReward: 50,
    knowledgeCategory: 'geography'
  },
  {
    id: 'g3',
    question: '¿Qué bahía de la República Dominicana es de importancia mundial por la visita de las ballenas jorobadas?',
    options: ['Bahía de Samaná', 'Bahía de Ocoa', 'Bahía de Neiba', 'Bahía de las Águilas'],
    correctIndex: 0,
    explanation: 'Cada año, entre enero y marzo, miles de ballenas jorobadas acuden a la Bahía de Samaná para aparearse y dar a luz.',
    xpReward: 35,
    coinReward: 60,
    knowledgeCategory: 'geography'
  },

  // CÍVICA Y CIUDADANÍA
  {
    id: 'c1',
    question: '¿Cuál fue el propósito fundamental de la reforma a la Constitución dominicana del año 2010?',
    options: [
      'Fortalecer la dictadura unipersonal',
      'Garantizar y tutelar los derechos fundamentales y deberes ciudadanos',
      'Reducir los símbolos patrios a la mitad',
      'Disolver la asamblea parlamentaria indefinidamente'
    ],
    correctIndex: 1,
    explanation: 'La Constitución de 2010 reestructuró el Estado como Social y Democrático de Derecho, consagrando los derechos humanos e introduciendo el Tribunal Constitucional.',
    xpReward: 30,
    coinReward: 50,
    knowledgeCategory: 'civics'
  },
  {
    id: 'c2',
    question: '¿Cuál es la flor nacional de la República Dominicana, declarada en 2011?',
    options: ['Rosa de Bayahíbe', 'Flor de Caoba', 'Orquídea de Jarabacoa', 'Girasol Quisqueyano'],
    correctIndex: 0,
    explanation: 'La Rosa de Bayahíbe (Pereskia quisqueyana) es un arbusto endémico raro que tiene hermosas flores de color rosa.',
    xpReward: 30,
    coinReward: 50,
    knowledgeCategory: 'civics'
  },
  {
    id: 'c3',
    question: '¿Cuáles son los tres poderes constitucionales reconocidos en el Estado Dominicano?',
    options: [
      'Legislativo, Ejecutivo y Judicial',
      'Militar, Religioso y Civil',
      'Municipal, Provincial y Distrital',
      'Financiero, Educativo y Sanitario'
    ],
    correctIndex: 0,
    explanation: 'El Estado se divide en Poder Legislativo (Senado y Cámara), Poder Ejecutivo (Presidente de la República) y Poder Judicial (Cortes y Jueces).',
    xpReward: 30,
    coinReward: 50,
    knowledgeCategory: 'civics'
  },

  // ECONOMÍA
  {
    id: 'e1',
    question: '¿Cuál es el principal destino de exportación minera y recurso natural metálico de la mina de Pueblo Viejo en Cotuí?',
    options: ['Oro', 'Carbón', 'Petróleo', 'Litio'],
    correctIndex: 0,
    explanation: 'La mina de Pueblo Viejo en Cotuí es una de las minas de oro más grandes del mundo, liderando las exportaciones metálicas dominicanas.',
    xpReward: 35,
    coinReward: 55,
    knowledgeCategory: 'economy'
  },
  {
    id: 'e2',
    question: '¿Qué sector económico dominicano genera la mayor cantidad de divisas extranjeras directas y empleo hotelero?',
    options: ['Turismo', 'Pesca pesbacteriana', 'Siderurgia pesada', 'Exportación de vehículos'],
    correctIndex: 0,
    explanation: 'El Turismo es la gran locomotora económica del país, atrayendo a millones de visitantes por sus playas de Punta Cana, Puerto Plata y Samaná.',
    xpReward: 30,
    coinReward: 50,
    knowledgeCategory: 'economy'
  },
  {
    id: 'e3',
    question: '¿Cuál es la moneda de curso legal oficial en todo el territorio dominicano?',
    options: ['Peso Dominicano (DOP)', 'Dólar de las Antillas', 'Euro Caribeño', 'Real de Santo Domingo'],
    correctIndex: 0,
    explanation: 'El Peso Dominicano (designado por el símbolo RD$ o $ con el código ISO DOP) es la moneda nacional única.',
    xpReward: 25,
    coinReward: 40,
    knowledgeCategory: 'economy'
  },

  // CULTURA Y SOCIEDAD
  {
    id: 'cu1',
    question: '¿Cuáles son los dos géneros musicales dominicanos declarados Patrimonio Inmaterial de la Humanidad por la UNESCO?',
    options: [
      'Merengue y Bachata',
      'Salsa y Reguetón',
      'Dembow y Son',
      'Cumbia y Vallenato'
    ],
    correctIndex: 0,
    explanation: 'El Merengue (declarado en 2016) y la Bachata (declarada en 2019) son ritmos autóctonos que han conquistado el mundo entero.',
    xpReward: 30,
    coinReward: 50,
    knowledgeCategory: 'culture'
  },
  {
    id: 'cu2',
    question: '¿Cuál es el plato típico nacional compuesto por arroz blanco, habichuelas guisadas y carne, llamado popularmente...?',
    options: ['La Bandera Dominicana', 'El Sancocho', 'El Mangú de Plátano', 'El Chafán de Pollo'],
    correctIndex: 0,
    explanation: 'La Bandera Dominicana es el almuerzo tradicional, representando los colores de la bandera nacional (arroz blanco, frijoles rojos y carne dorada).',
    xpReward: 30,
    coinReward: 50,
    knowledgeCategory: 'culture'
  },
  {
    id: 'cu3',
    question: '¿Qué carnaval dominicano es famoso a nivel mundial por sus coloridos y elaborados trajes de "Diablos Cojuelos" con vejigas?',
    options: ['Carnaval de La Vega', 'Carnaval de Santiago', 'Carnaval de Cabral', 'Carnaval de Punta Cana'],
    correctIndex: 0,
    explanation: 'El Carnaval Vegano es el más antiguo y famoso del país, caracterizado por sus impresionantes caretas hechas a mano en La Vega.',
    xpReward: 35,
    coinReward: 55,
    knowledgeCategory: 'culture'
  },
  {
    id: 'cu4',
    question: '¿Qué término deportivo, popularizado por peloteros dominicanos en Grandes Ligas, representa la garra y energía del béisbol criollo?',
    options: ['Plátano Power', 'Mangú Force', 'Caribe Boom', 'Quisqueya Run'],
    correctIndex: 0,
    explanation: 'El "Plátano Power" simboliza el orgullo y el poder de los jugadores de béisbol de la República Dominicana en las Grandes Ligas (MLB).',
    xpReward: 30,
    coinReward: 50,
    knowledgeCategory: 'culture'
  }
];
