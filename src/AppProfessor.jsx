import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Users,
  Plus,
  Trash2,
  GraduationCap,
  LogOut,
  RotateCcw,
} from 'lucide-react';

// =============================================================================
// ARTES OFICIAIS DO PROJETO (GitHub: cfvasto/kwaab-edu)
// =============================================================================
const ARTE_1_URL =
  'https://github.com/cfvasto/kwaab-edu/blob/main/1-inicio.webp?raw=true';
const ARTE_2_URL =
  'https://github.com/cfvasto/kwaab-edu/blob/main/2-materias.webp?raw=true';
const ARTE_4_URL =
  'https://github.com/cfvasto/kwaab-edu/blob/main/4-vazia_inicial%20so%20imagem.webp?raw=true';

// =============================================================================
// INICIALIZAÇÃO DO FIREBASE (CONECTADO AO PROJETO KWAÁB EDU)
// =============================================================================
const appId = 'kwaab-edu';

const firebaseConfig = {
  apiKey: "AIzaSyBGsndw2H52FD7In0QgLbOm_dfEAP-C0Z8",
  authDomain: "kwaab-edu.firebaseapp.com",
  projectId: "kwaab-edu",
  storageBucket: "kwaab-edu.firebasestorage.app",
  messagingSenderId: "733770525150",
  appId: "1:733770525150:web:5d73d11167b0d4a9c8154f"
};

let firebaseApp = null;
let auth = null;
let db = null;

try {
  firebaseApp = initializeApp(firebaseConfig);
  auth = getAuth(firebaseApp);
  db = getFirestore(firebaseApp);
} catch (e) {
  console.warn('Erro ao inicializar Firebase:', e);
}

const INITIAL_CLASSES = {
  'MAT-1A': {
    id: 'MAT-1A',
    name: '7º Ano A',
    shift: 'Manhã',
    students: [
      { id: 's1', name: 'Ana Silva', code: 'ANA1A', progress: 72 },
      { id: 's2', name: 'Lucas Souza', code: 'LUC2B', progress: 48 },
      { id: 's3', name: 'Mariana Costa', code: 'MAR3C', progress: 90 },
      { id: 's4', name: 'Explorador Teste', code: '1', progress: 35 },
    ],
  },
  'MAT-2B': {
    id: 'MAT-2B',
    name: '8º Ano B',
    shift: 'Tarde',
    students: [
      { id: 's5', name: 'Pedro Oliveira', code: 'PED8B', progress: 60 },
      { id: 's6', name: 'Sofia Mendes', code: 'SOF8B', progress: 85 },
    ],
  },
};

// Exemplos da Reta Numérica (Régua de -5 a 5)
const NUMBER_LINE_EXAMPLES = [
  { id: 'ex-1', equation: '3 - 2', start: 3, delta: -2, result: 1 },
  { id: 'ex-2', equation: '5 - 7', start: 5, delta: -7, result: -2 },
  { id: 'ex-3', equation: '-2 - 3', start: -2, delta: -3, result: -5 },
  { id: 'ex-4', equation: '-2 + 5', start: -2, delta: 5, result: 3 },
];

const SUBJECTS_DATA = [
  {
    id: 'mat',
    name: 'Matemática',
    subtitle: 'Território dos Números e da Balança',
    color: 'amber',
    topics: [
      {
        id: 'mat-1',
        bncc: 'EF07MA03',
        title: 'Números Inteiros',
        description: 'Positivos, negativos e a reta numérica no cotidiano.',
        duration: '12 min',
        xp: 100,
        hasNumberLineAnimation: true,
        unit: 'Unidade I',
        grade: '7º Ano',
        explanation:
          'Os números inteiros incluem os positivos (+1, +2, +3...), o zero (0) e os negativos (-1, -2, -3...). Usamos negativos para temperaturas abaixo de zero, saldos bancários devedores e subsolos.',
        questions: [
          {
            q: 'Qual é o resultado de (-5) + (+8)?',
            options: ['-3', '+3', '-13', '+13'],
            answer: 1,
          },
          {
            q: 'Se está -2°C e a temperatura sobe 5°C, qual a nova temperatura?',
            options: ['-7°C', '+3°C', '+7°C', '-3°C'],
            answer: 1,
          },
        ],
      },
      {
        id: 'mat-2',
        bncc: 'EF07MA18',
        title: 'Equação do 1º Grau',
        description:
          'Descubra o valor desconhecido (x) usando a balança de equilíbrio!',
        duration: '18 min',
        xp: 200,
        hasBalanceAnimation: true,
        unit: 'Unidade II',
        grade: '7º Ano',
        explanation:
          'Uma equação do 1º grau funciona como uma balança de dois pratos em equilíbrio. Tudo o que você fizer de um lado (somar, subtrair, dividir ou multiplicar), precisa fazer do outro lado para manter a igualdade!',
        questions: [
          {
            q: 'Na equação 2x + 4 = 10, qual é o valor de x?',
            options: ['x = 2', 'x = 3', 'x = 4', 'x = 5'],
            answer: 1,
          },
          {
            q: 'Se x - 6 = 9, então x vale:',
            options: ['3', '12', '15', '18'],
            answer: 2,
          },
          {
            q: 'Resolvendo 3x = 21, obtemos:',
            options: ['x = 6', 'x = 7', 'x = 8', 'x = 9'],
            answer: 1,
          },
        ],
      },
      {
        id: 'mat-3',
        bncc: 'EF07MA02',
        title: 'Porcentagem e Descontos',
        description: 'Calcule descontos, acréscimos e proporções do dia a dia.',
        duration: '15 min',
        xp: 150,
        unit: 'Unidade II',
        grade: '7º Ano',
        explanation:
          'Porcentagem significa "por cento", ou seja, dividido por 100. Para calcular 20% de 150, fazemos (20 ÷ 100) × 150 = 30.',
        questions: [
          {
            q: 'Quanto é 10% de R$ 250,00?',
            options: ['R$ 20,00', 'R$ 25,00', 'R$ 30,00', 'R$ 50,00'],
            answer: 1,
          },
          {
            q: 'Um livro de R$ 80,00 teve 25% de desconto. Qual o valor final?',
            options: ['R$ 55,00', 'R$ 60,00', 'R$ 65,00', 'R$ 70,00'],
            answer: 1,
          },
        ],
      },
      {
        id: 'mat-4',
        bncc: 'EF07MA23',
        title: 'Ângulos e Retas',
        description: 'Ângulos agudos, retos, obtusos e soma dos ângulos.',
        duration: '14 min',
        xp: 150,
        unit: 'Unidade III',
        grade: '7º Ano',
        explanation:
          'Um ângulo reto mede exatamente 90°. Ângulos menores que 90° são agudos, e maiores que 90° (até 180°) são obtusos.',
        questions: [
          {
            q: 'Um ângulo de 90° é chamado de:',
            options: ['Agudo', 'Reto', 'Obtuso', 'Raso'],
            answer: 1,
          },
        ],
      },
      {
        id: 'mat-6-1',
        bncc: 'EF06MA01',
        title: 'Números Naturais e Operações',
        description: 'Sistema decimal, soma, subtração, multiplicação e divisão.',
        duration: '15 min',
        xp: 120,
        unit: 'Unidade I',
        grade: '6º Ano',
        explanation:
          'Os números naturais (0, 1, 2, 3...) são usados para contar e ordenar. Nosso sistema é decimal: cada 10 unidades formam 1 dezena.',
        questions: [
          {
            q: 'No número 4.520, qual é o valor posicional do algarismo 5?',
            options: ['5', '50', '500', '5.000'],
            answer: 2,
          },
        ],
      },
      {
        id: 'mat-6-2',
        bncc: 'EF06MA07',
        title: 'Frações e Equivalência',
        description: 'Representação de partes do todo e frações equivalentes.',
        duration: '16 min',
        xp: 140,
        unit: 'Unidade II',
        grade: '6º Ano',
        explanation:
          'Uma fração representa uma parte de um inteiro dividido em partes iguais. O denominador indica em quantas partes dividimos e o numerador quantas pegamos.',
        questions: [
          {
            q: 'Qual fração é equivalente a 1/2?',
            options: ['1/3', '2/4', '3/5', '2/3'],
            answer: 1,
          },
        ],
      },
      {
        id: 'mat-6-3',
        bncc: 'EF06MA24',
        title: 'Perímetro e Área de Figuras',
        description: 'Medidas de comprimento e superfície de retângulos e quadrados.',
        duration: '15 min',
        xp: 140,
        unit: 'Unidade III',
        grade: '6º Ano',
        explanation:
          'Perímetro é a soma dos lados de uma figura. Área é a medida da superfície interna (no retângulo: base × altura).',
        questions: [
          {
            q: 'Qual é a área de um quadrado de lado 5 cm?',
            options: ['10 cm²', '20 cm²', '25 cm²', '30 cm²'],
            answer: 2,
          },
        ],
      },
      {
        id: 'mat-8-1',
        bncc: 'EF08MA02',
        title: 'Potenciação e Radiciação',
        description: 'Propriedades das potências e cálculo de raízes quadradas.',
        duration: '16 min',
        xp: 160,
        unit: 'Unidade I',
        grade: '8º Ano',
        explanation:
          'A potenciação é uma multiplicação de fatores iguais (ex: 2³ = 2×2×2 = 8). A radiciação é a operação inversa (ex: √9 = 3).',
        questions: [
          {
            q: 'Qual é o valor de 3² + √16?',
            options: ['10', '12', '13', '15'],
            answer: 2,
          },
        ],
      },
      {
        id: 'mat-8-2',
        bncc: 'EF08MA08',
        title: 'Sistemas de Equações',
        description: 'Resolução de sistemas com duas incógnitas (x e y).',
        duration: '18 min',
        xp: 180,
        unit: 'Unidade II',
        grade: '8º Ano',
        explanation:
          'Um sistema de equações busca o par de valores (x, y) que satisfaz duas equações ao mesmo tempo, usando substituição ou adição.',
        questions: [
          {
            q: 'Se x + y = 10 e x - y = 2, quanto vale x?',
            options: ['4', '5', '6', '8'],
            answer: 2,
          },
        ],
      },
      {
        id: 'mat-8-3',
        bncc: 'EF08MA19',
        title: 'Área de Triângulos e Trapézios',
        description: 'Cálculo de áreas de polígonos e volume de blocos.',
        duration: '15 min',
        xp: 160,
        unit: 'Unidade III',
        grade: '8º Ano',
        explanation:
          'A área do triângulo é (base × altura) ÷ 2. A do trapézio é [(Base maior + base menor) × altura] ÷ 2.',
        questions: [
          {
            q: 'Um triângulo tem base 8 cm e altura 5 cm. Qual sua área?',
            options: ['13 cm²', '20 cm²', '40 cm²', '80 cm²'],
            answer: 1,
          },
        ],
      },
      {
        id: 'mat-9-1',
        bncc: 'EF09MA03',
        title: 'Números Reais e Notação Científica',
        description: 'Representação de números muito grandes ou muito pequenos.',
        duration: '16 min',
        xp: 180,
        unit: 'Unidade I',
        grade: '9º Ano',
        explanation:
          'Na notação científica escrevemos um número entre 1 e 10 multiplicado por uma potência de 10 (ex: 3.000 = 3 × 10³).',
        questions: [
          {
            q: 'Como escrevemos 5.000 em notação científica?',
            options: ['5 × 10²', '5 × 10³', '5 × 10⁴', '50 × 10²'],
            answer: 1,
          },
        ],
      },
      {
        id: 'mat-9-2',
        bncc: 'EF09MA09',
        title: 'Equação do 2º Grau',
        description: 'Resolução de equações quadráticas e fórmula de Bhaskara.',
        duration: '20 min',
        xp: 220,
        unit: 'Unidade II',
        grade: '9º Ano',
        explanation:
          'Equações do 2º grau têm a forma ax² + bx + c = 0. Usamos o discriminante Δ = b² - 4ac para encontrar suas raízes.',
        questions: [
          {
            q: 'Quais são as raízes de x² - 9 = 0?',
            options: ['-3 e +3', '0 e 9', '-9 e +9', 'apenas 3'],
            answer: 0,
          },
        ],
      },
      {
        id: 'mat-9-3',
        bncc: 'EF09MA13',
        title: 'Teorema de Pitágoras',
        description: 'Relações métricas no triângulo retângulo (a² = b² + c²).',
        duration: '18 min',
        xp: 200,
        unit: 'Unidade III',
        grade: '9º Ano',
        explanation:
          'Em todo triângulo retângulo, o quadrado da hipotenusa (lado maior) é igual à soma dos quadrados dos catetos.',
        questions: [
          {
            q: 'Se os catetos medem 3 e 4, quanto mede a hipotenusa?',
            options: ['5', '6', '7', '12'],
            answer: 0,
          },
        ],
      },
    ],
  },
  {
    id: 'por',
    name: 'Língua Portuguesa',
    subtitle: 'Território das Narrativas e da Voz',
    color: 'sky',
    topics: [
      {
        id: 'por-1',
        bncc: 'EF07LP01',
        title: 'Interpretação de Texto',
        description: 'Identifique a ideia central e informações implícitas.',
        duration: '12 min',
        xp: 120,
        unit: 'Unidade I',
        grade: '7º Ano',
        explanation:
          'Interpretar um texto vai além de ler as palavras: é entender a intenção do autor, o contexto e o que está nas entrelinhas.',
        questions: [
          {
            q: 'O que é uma informação implícita em um texto?',
            options: [
              'Algo escrito com letras grandes',
              'Uma ideia sugerida, mas não dita diretamente',
              'O título do texto',
              'A lista de personagens',
            ],
            answer: 1,
          },
        ],
      },
      {
        id: 'por-2',
        bncc: 'EF07LP04',
        title: 'Sujeito e Predicado',
        description: 'Estrutura essencial da oração na prática.',
        duration: '15 min',
        xp: 140,
        unit: 'Unidade II',
        grade: '7º Ano',
        explanation:
          'O sujeito é o ser sobre quem se declara algo. O predicado é tudo aquilo que se declara sobre o sujeito.',
        questions: [
          {
            q: 'Na frase "Os guerreiros protegem a floresta", qual é o sujeito?',
            options: ['protegem', 'a floresta', 'Os guerreiros', 'floresta'],
            answer: 2,
          },
        ],
      },
      {
        id: 'por-3',
        bncc: 'EF07LP12',
        title: 'Coesão e Conectivos',
        description: 'Use mas, porém, portanto e porque para ligar ideias.',
        duration: '14 min',
        xp: 130,
        unit: 'Unidade III',
        grade: '7º Ano',
        explanation:
          'Conectivos dão fluidez ao texto. "Portanto" indica conclusão; "mas/porém" indicam oposição; "porque" indica explicação.',
        questions: [
          {
            q: 'Qual conectivo expressa uma ideia de oposição?',
            options: ['Portanto', 'Porque', 'Porém', 'Logo'],
            answer: 2,
          },
        ],
      },
      {
        id: 'por-6-1',
        bncc: 'EF06LP04',
        title: 'Classes de Palavras',
        description: 'Substantivos, adjetivos, verbos e artigos no texto.',
        duration: '14 min',
        xp: 120,
        unit: 'Unidade I',
        grade: '6º Ano',
        explanation:
          'Substantivos dão nomes às coisas; adjetivos caracterizam; verbos indicam ações ou estados.',
        questions: [
          {
            q: 'Na frase "A árvore alta floresceu", a palavra "alta" é um:',
            options: ['Substantivo', 'Adjetivo', 'Verbo', 'Artigo'],
            answer: 1,
          },
        ],
      },
      {
        id: 'por-8-1',
        bncc: 'EF08LP04',
        title: 'Vozes Verbais',
        description: 'Diferença entre voz ativa, passiva e reflexiva.',
        duration: '15 min',
        xp: 150,
        unit: 'Unidade II',
        grade: '8º Ano',
        explanation:
          'Na voz ativa, o sujeito pratica a ação. Na passiva, ele sofre a ação. Na reflexiva, pratica e sofre ao mesmo tempo.',
        questions: [
          {
            q: '"A carta foi escrita por Ana" está em qual voz?',
            options: ['Ativa', 'Passiva', 'Reflexiva', 'Impessoal'],
            answer: 1,
          },
        ],
      },
      {
        id: 'por-9-1',
        bncc: 'EF09LP08',
        title: 'Período Composto e Subordinação',
        description: 'Orações coordenadas e subordinadas na argumentação.',
        duration: '16 min',
        xp: 160,
        unit: 'Unidade III',
        grade: '9º Ano',
        explanation:
          'Períodos compostos têm duas ou mais orações. As subordinadas dependem sintaticamente da oração principal.',
        questions: [
          {
            q: 'Quantas orações há em "Estudei muito, portanto fui bem"?',
            options: ['Uma', 'Duas', 'Três', 'Nenhuma'],
            answer: 1,
          },
        ],
      },
    ],
  },
  {
    id: 'cie',
    name: 'Ciências',
    subtitle: 'Território da Floresta e da Vida',
    color: 'emerald',
    topics: [
      {
        id: 'cie-1',
        bncc: 'EF07CI07',
        title: 'Ecossistemas Brasileiros',
        description:
          'Amazônia, Cerrado, Mata Atlântica e equilíbrio ambiental.',
        duration: '15 min',
        xp: 150,
        unit: 'Unidade I',
        grade: '7º Ano',
        explanation:
          'Cada bioma brasileiro possui clima, solo, fauna e flora únicos. Preservar esses ecossistemas garante o equilíbrio das chuvas e da biodiversidade.',
        questions: [
          {
            q: 'Qual bioma brasileiro é conhecido como a "caixa d’água do Brasil"?',
            options: ['Pampa', 'Cerrado', 'Caatinga', 'Pantanal'],
            answer: 1,
          },
        ],
      },
      {
        id: 'cie-2',
        bncc: 'EF07CI02',
        title: 'Calor e Temperatura',
        description:
          'Diferença entre calor, temperatura e condução térmica.',
        duration: '14 min',
        xp: 140,
        unit: 'Unidade II',
        grade: '7º Ano',
        explanation:
          'Temperatura mede o grau de agitação das partículas. Calor é a energia térmica em trânsito de um corpo mais quente para um mais frio.',
        questions: [
          {
            q: 'O calor flui naturalmente:',
            options: [
              'Do corpo mais frio para o mais quente',
              'Do corpo mais quente para o mais frio',
              'Apenas na água',
              'Apenas no vácuo',
            ],
            answer: 1,
          },
        ],
      },
      {
        id: 'cie-6-1',
        bncc: 'EF06CI05',
        title: 'A Célula: Unidade da Vida',
        description: 'Estrutura básica da célula animal e vegetal.',
        duration: '14 min',
        xp: 130,
        unit: 'Unidade I',
        grade: '6º Ano',
        explanation:
          'Todos os seres vivos são formados por células. Elas possuem membrana plasmática, citoplasma e material genético.',
        questions: [
          {
            q: 'Qual estrutura envolve e protege a célula?',
            options: ['Núcleo', 'Membrana plasmática', 'Mitocôndria', 'Ribossomo'],
            answer: 1,
          },
        ],
      },
      {
        id: 'cie-8-1',
        bncc: 'EF08CI01',
        title: 'Fontes de Energia',
        description: 'Energias renováveis e não renováveis no planeta.',
        duration: '15 min',
        xp: 150,
        unit: 'Unidade II',
        grade: '8º Ano',
        explanation:
          'Energias renováveis (solar, eólica, hidrelétrica) se regeneram naturalmente; as não renováveis (petróleo, carvão) são limitadas.',
        questions: [
          {
            q: 'Qual das opções é uma fonte renovável de energia?',
            options: ['Petróleo', 'Carvão mineral', 'Energia solar', 'Gás natural'],
            answer: 2,
          },
        ],
      },
      {
        id: 'cie-9-1',
        bncc: 'EF09CI03',
        title: 'Estrutura da Matéria e Átomos',
        description: 'Modelos atômicos, prótons, nêutrons e elétrons.',
        duration: '16 min',
        xp: 170,
        unit: 'Unidade III',
        grade: '9º Ano',
        explanation:
          'O átomo possui um núcleo denso com prótons (positivos) e nêutrons, cercado pela eletrosfera onde ficam os elétrons (negativos).',
        questions: [
          {
            q: 'Qual partícula do átomo possui carga negativa?',
            options: ['Próton', 'Nêutron', 'Elétron', 'Fóton'],
            answer: 2,
          },
        ],
      },
    ],
  },
  {
    id: 'his',
    name: 'História',
    subtitle: 'Território da Ancestralidade',
    color: 'rose',
    topics: [
      {
        id: 'his-1',
        bncc: 'EF07HI03',
        title: 'Povos Originários',
        description: 'Culturas, saberes e diversidade dos povos indígenas.',
        duration: '15 min',
        xp: 150,
        unit: 'Unidade I',
        grade: '7º Ano',
        explanation:
          'Antes de 1500, centenas de povos indígenas habitavam o território brasileiro com línguas, tecnologias agrícolas, artes e organizações sociais próprias.',
        questions: [
          {
            q: 'Os povos indígenas do Brasil tinham uma única língua e cultura?',
            options: [
              'Sim, todos falavam a mesma língua',
              'Não, havia enorme diversidade de línguas e culturas',
              'Apenas no sul do país',
              'Nenhuma das anteriores',
            ],
            answer: 1,
          },
        ],
      },
      {
        id: 'his-2',
        bncc: 'EF07HI01',
        title: 'Navegações e Encontros',
        description: 'O mundo no século XV e as grandes navegações.',
        duration: '14 min',
        xp: 140,
        unit: 'Unidade II',
        grade: '7º Ano',
        explanation:
          'As grandes navegações ampliaram as rotas comerciais marítimas e provocaram o encontro — e muitos conflitos — entre povos da Europa, África e América.',
        questions: [
          {
            q: 'Qual era um dos principais objetivos das grandes navegações?',
            options: [
              'Descobrir novas rotas comerciais para as especiarias',
              'Construir ferrovias',
              'Explorar o espaço',
              'Evitar o comércio marítimo',
            ],
            answer: 0,
          },
        ],
      },
      {
        id: 'his-6-1',
        bncc: 'EF06HI01',
        title: 'Tempo Histórico e Antiguidade',
        description: 'Fontes históricas, linha do tempo e primeiras civilizações.',
        duration: '14 min',
        xp: 130,
        unit: 'Unidade I',
        grade: '6º Ano',
        explanation:
          'Historiadores estudam o passado usando fontes escritas, orais e materiais para compreender como as sociedades mudam ao longo do tempo.',
        questions: [
          {
            q: 'Uma pintura rupestre em uma caverna é um exemplo de:',
            options: ['Fonte material', 'Fonte digital', 'Ficção científica', 'Notícia atual'],
            answer: 0,
          },
        ],
      },
      {
        id: 'his-8-1',
        bncc: 'EF08HI01',
        title: 'Iluminismo e Revoluções',
        description: 'Ideias de liberdade, igualdade e Revolução Industrial.',
        duration: '15 min',
        xp: 150,
        unit: 'Unidade II',
        grade: '8º Ano',
        explanation:
          'O Iluminismo valorizava a razão e os direitos humanos, influenciando revoluções políticas e transformações no mundo moderno.',
        questions: [
          {
            q: 'O Iluminismo defendia principalmente o uso da:',
            options: ['Razão e ciência', 'Força militar', 'Escravidão', 'Censura'],
            answer: 0,
          },
        ],
      },
      {
        id: 'his-9-1',
        bncc: 'EF09HI01',
        title: 'Brasil República e Cidadania',
        description: 'Proclamação da República, lutas sociais e direitos civis.',
        duration: '16 min',
        xp: 160,
        unit: 'Unidade III',
        grade: '9º Ano',
        explanation:
          'A República no Brasil foi proclamada em 1889. Desde então, movimentos sociais ampliaram direitos como o voto feminino e leis trabalhistas.',
        questions: [
          {
            q: 'Em que ano foi proclamada a República no Brasil?',
            options: ['1822', '1888', '1889', '1930'],
            answer: 2,
          },
        ],
      },
    ],
  },
];

export default function AppProfessor() {
  const [user, setUser] = useState(null);
  const [cloudReady, setCloudReady] = useState(false);
  const [cloudSaving, setCloudSaving] = useState(false);
  const hasLoadedFromCloudRef = useRef(false);
  const skipNextSaveRef = useRef(true);

  const [screen, setScreen] = useState('profLogin');
  const [profCode, setProfCode] = useState('');
  const [profError, setProfError] = useState('');

  const [classes, setClasses] = useState(INITIAL_CLASSES);
  const [subjects, setSubjects] = useState(SUBJECTS_DATA);
  const [studentProgress, setStudentProgress] = useState({});
  const [selectedClassId, setSelectedClassId] = useState('MAT-1A');
  const [selectedSubjectId, setSelectedSubjectId] = useState('mat');
  const [selectedTopicId, setSelectedTopicId] = useState('mat-1');

  const [newClassName, setNewClassName] = useState('');
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentCode, setNewStudentCode] = useState('');
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectSubtitle, setNewSubjectSubtitle] = useState('');

  const [editingTrail, setEditingTrail] = useState(false);
  const [editingLesson, setEditingLesson] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicDesc, setNewTopicDesc] = useState('');
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionOptions, setNewQuestionOptions] = useState(['', '', '', '']);
  const [newQuestionAnswer, setNewQuestionAnswer] = useState(0);

  // Estados da animação da Reta Numérica
  const [numberLineExIdx, setNumberLineExIdx] = useState(0);
  const [nlPhase, setNlPhase] = useState('idle');
  const [nlStartStep, setNlStartStep] = useState(0);
  const [nlMoveStep, setNlMoveStep] = useState(0);
  const [nlMoveDone, setNlMoveDone] = useState(false);

  const resetNumberLine = (idx) => {
    setNumberLineExIdx(idx);
    setNlPhase('idle');
    setNlStartStep(0);
    setNlMoveStep(0);
    setNlMoveDone(false);
  };

  const runNumberLineStart = () => {
    const ex = NUMBER_LINE_EXAMPLES[numberLineExIdx];
    const target = Math.abs(ex.start);
    setNlPhase('start');
    setNlStartStep(0);
    setNlMoveStep(0);
    setNlMoveDone(false);
    for (let i = 1; i <= target; i++) {
      setTimeout(() => setNlStartStep(i), i * 280);
    }
  };

  const runNumberLineMove = () => {
    const ex = NUMBER_LINE_EXAMPLES[numberLineExIdx];
    const target = Math.abs(ex.delta);
    setNlPhase('move');
    setNlMoveStep(0);
    setNlMoveDone(false);
    for (let i = 1; i <= target; i++) {
      setTimeout(() => {
        setNlMoveStep(i);
        if (i === target) {
          setNlMoveDone(true);
        }
      }, i * 320);
    }
  };

  // 1) Autenticação inicial na nuvem
  useEffect(() => {
    if (!auth) {
      setCloudReady(true);
      return;
    }
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (e) {
        console.error('Erro na autenticação:', e);
      }
    };
    initAuth();
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  useEffect(() => {
    if (!db || !user) return;
    const ref = doc(db, 'artifacts', appId, 'public', 'data', 'arapya_state', 'main');
    return onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          skipNextSaveRef.current = true;
          if (data.classes) setClasses(data.classes);
          if (Array.isArray(data.subjects)) setSubjects(data.subjects);
          if (data.studentProgress) setStudentProgress(data.studentProgress);
          if (data.selectedClassId) setSelectedClassId(data.selectedClassId);
        }
        hasLoadedFromCloudRef.current = true;
        setCloudReady(true);
      },
      () => setCloudReady(true)
    );
  }, [user]);

  useEffect(() => {
    if (!db || !user || !cloudReady || !hasLoadedFromCloudRef.current) return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    const timer = setTimeout(async () => {
      try {
        setCloudSaving(true);
        const ref = doc(db, 'artifacts', appId, 'public', 'data', 'arapya_state', 'main');
        await setDoc(ref, { classes, subjects, selectedClassId, updatedAt: Date.now() }, { merge: true });
      } catch (e) {
        console.error('Erro ao salvar na nuvem:', e);
      } finally {
        setCloudSaving(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [user, cloudReady, classes, subjects, selectedClassId]);

  const handleProfLogin = (e) => {
    e.preventDefault();
    const code = profCode.trim().toUpperCase();
    if (code === '1' || code === 'PROF' || code === '1234') {
      setProfError('');
      setScreen('profMenu');
    } else {
      setProfError('Código docente inválido. Use 1, PROF ou 1234.');
    }
  };

  const getStudentProgressPercent = (studentId) => {
    const total = subjects.reduce((acc, s) => acc + (s.topics?.length || 0), 0);
    if (total === 0) return 0;
    const done = (studentProgress[studentId] || []).length;
    return Math.min(100, Math.round((done / total) * 100));
  };

  const handleAddClass = (e) => {
    e.preventDefault();
    if (!newClassName.trim()) return;
    const id = `CLS-${Date.now()}`;
    setClasses((prev) => ({
      ...prev,
      [id]: { id, name: newClassName.trim(), shift: 'Manhã', students: [] },
    }));
    setSelectedClassId(id);
    setNewClassName('');
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    const name = newStudentName.trim();
    const code = newStudentCode.trim().toUpperCase();
    if (!name || !code || !classes[selectedClassId]) return;
    setClasses((prev) => ({
      ...prev,
      [selectedClassId]: {
        ...prev[selectedClassId],
        students: [
          ...prev[selectedClassId].students,
          { id: `st-${Date.now()}`, name, code, progress: 0 },
        ],
      },
    }));
    setNewStudentName('');
    setNewStudentCode('');
  };

  const handleRemoveStudent = (studentId) => {
    if (!classes[selectedClassId]) return;
    setClasses((prev) => ({
      ...prev,
      [selectedClassId]: {
        ...prev[selectedClassId],
        students: prev[selectedClassId].students.filter((s) => s.id !== studentId),
      },
    }));
  };

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;
    const newSubj = {
      id: `subj-${Date.now()}`,
      name: newSubjectName.trim(),
      subtitle: newSubjectSubtitle.trim() || 'Novo território do conhecimento',
      color: 'amber',
      allowedClasses: [selectedClassId],
      topics: [],
    };
    setSubjects((prev) => [...prev, newSubj]);
    setNewSubjectName('');
    setNewSubjectSubtitle('');
  };

  const handleRemoveSubjectFromClass = (subjectId) => {
    setSubjects((prev) =>
      prev.map((s) => {
        if (s.id !== subjectId) return s;
        const current = Array.isArray(s.allowedClasses) ? s.allowedClasses : Object.keys(classes);
        return { ...s, allowedClasses: current.filter((id) => id !== selectedClassId) };
      })
    );
  };

  const handleUpdateTopicField = (subjectId, topicId, field, value) => {
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              topics: (s.topics || []).map((t) =>
                t.id === topicId ? { ...t, [field]: value } : t
              ),
            }
          : s
      )
    );
  };

  const handleAddTopic = (e, subjectId) => {
    e.preventDefault();
    if (!newTopicTitle.trim()) return;
    const newTopic = {
      id: `${subjectId}-${Date.now()}`,
      bncc: 'BNCC',
      title: newTopicTitle.trim(),
      description: newTopicDesc.trim() || 'Descrição do tópico.',
      duration: '15 min',
      xp: 100,
      unit: 'Unidade I',
      grade: '7º Ano',
      explanation: 'Adicione aqui a explicação deste tópico.',
      questions: [],
    };
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === subjectId ? { ...s, topics: [...(s.topics || []), newTopic] } : s
      )
    );
    setNewTopicTitle('');
    setNewTopicDesc('');
  };

  const handleDeleteTopic = (subjectId, topicId) => {
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === subjectId
          ? { ...s, topics: (s.topics || []).filter((t) => t.id !== topicId) }
          : s
      )
    );
  };

  const handleMoveTopic = (subjectId, topicIndex, direction) => {
    setSubjects((prev) =>
      prev.map((s) => {
        if (s.id !== subjectId) return s;
        const newTopics = [...(s.topics || [])];
        const targetIndex = topicIndex + direction;
        if (targetIndex < 0 || targetIndex >= newTopics.length) return s;
        const temp = newTopics[topicIndex];
        newTopics[topicIndex] = newTopics[targetIndex];
        newTopics[targetIndex] = temp;
        return { ...s, topics: newTopics };
      })
    );
  };

  const handleAddQuestion = (e, subjectId, topicId) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;
    const cleanOptions = newQuestionOptions.map(
      (o, i) => o.trim() || `Opção ${i + 1}`
    );
    const newQ = {
      q: newQuestionText.trim(),
      options: cleanOptions,
      answer: Number(newQuestionAnswer) || 0,
    };
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              topics: (s.topics || []).map((t) =>
                t.id === topicId
                  ? { ...t, questions: [...(t.questions || []), newQ] }
                  : t
              ),
            }
          : s
      )
    );
    setNewQuestionText('');
    setNewQuestionOptions(['', '', '', '']);
    setNewQuestionAnswer(0);
  };

  const handleDeleteQuestion = (subjectId, topicId, qIndex) => {
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              topics: (s.topics || []).map((t) =>
                t.id === topicId
                  ? {
                      ...t,
                      questions: (t.questions || []).filter((_, i) => i !== qIndex),
                    }
                  : t
              ),
            }
          : s
      )
    );
  };
  // =========================================================================
  // TELA: LOGIN DO PROFESSOR
  // =========================================================================
  if (screen === 'profLogin') {
    return (
      <div
        className="min-h-screen w-full bg-stone-950 bg-cover bg-center flex items-center justify-center p-4"
        style={{ backgroundImage: `url('${ARTE_1_URL}')` }}
      >
        <form
          onSubmit={handleProfLogin}
          className="relative w-full max-w-[440px] bg-gradient-to-b from-[#2b261d]/95 via-[#1f1b14]/95 to-[#17140f]/95 backdrop-blur-md border-2 border-[#a8894c]/85 rounded-lg p-7 sm:p-9 shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_0_24px_rgba(0,0,0,0.7)] space-y-5 text-[#f3dfb1]"
        >
          {/* Moldura interna dupla fina */}
          <div className="pointer-events-none absolute inset-[6px] border border-[#c8a052]/40 rounded-[4px]" />

          {/* Ornamentos geométricos nos 4 cantos (estilo Tupi / grega indígena) */}
          <svg className="pointer-events-none absolute top-[6px] left-[6px] w-7 h-7 text-[#c8a052]/80" viewBox="0 0 28 28" fill="none">
            <path d="M1 27V1H27M1 10H10V1M5 27V14H14V5H27" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          <svg className="pointer-events-none absolute top-[6px] right-[6px] w-7 h-7 text-[#c8a052]/80 -scale-x-100" viewBox="0 0 28 28" fill="none">
            <path d="M1 27V1H27M1 10H10V1M5 27V14H14V5H27" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          <svg className="pointer-events-none absolute bottom-[6px] left-[6px] w-7 h-7 text-[#c8a052]/80 -scale-y-100" viewBox="0 0 28 28" fill="none">
            <path d="M1 27V1H27M1 10H10V1M5 27V14H14V5H27" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          <svg className="pointer-events-none absolute bottom-[6px] right-[6px] w-7 h-7 text-[#c8a052]/80 -scale-x-100 -scale-y-100" viewBox="0 0 28 28" fill="none">
            <path d="M1 27V1H27M1 10H10V1M5 27V14H14V5H27" stroke="currentColor" strokeWidth="1.2" />
          </svg>

          {/* Cabeçalho */}
          <div className="relative z-10 text-center space-y-1.5 pt-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#f5e3b8] flex items-center justify-center gap-2 tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
              <GraduationCap className="w-5 h-5 text-[#d4af5a]" />
              Acesso Docente
            </h2>
            <p className="text-xs sm:text-sm text-[#d9c8a3]/85">
              Para teste use <strong className="text-[#f5e3b8]">1</strong>,{' '}
              <strong className="text-[#f5e3b8]">PROF</strong> ou{' '}
              <strong className="text-[#f5e3b8]">1234</strong>.
            </p>
          </div>

          {/* Campo de Código em pedra escura */}
          <div className="relative z-10 space-y-2">
            <input
              type="password"
              value={profCode}
              onChange={(e) => setProfCode(e.target.value)}
              placeholder="Código docente"
              className="w-full px-4 py-3 rounded-[4px] bg-gradient-to-b from-[#2f2c26] to-[#23201b] border border-[#6e5f44] text-[#f5e3b8] placeholder-[#9c927d] text-center text-base sm:text-lg tracking-wider shadow-[inset_0_2px_8px_rgba(0,0,0,0.75)] focus:outline-none focus:border-[#d4af5a]"
            />
            {profError && <p className="text-xs text-rose-400 text-center">{profError}</p>}
          </div>

          {/* Botão chanfrado com borda dourada em relevo */}
          <div className="relative z-10 pt-1">
            <button
              type="submit"
              className="group relative w-full h-[54px] flex items-center justify-center cursor-pointer transition-transform duration-150 active:scale-[0.985]"
            >
              {/* Fundo e bordas hexagonais em SVG para ficar fiel ao chanfro da imagem */}
              <svg
                className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]"
                viewBox="0 0 360 54"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="kwaabGoldBorder" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#f0d182" />
                    <stop offset="50%" stopColor="#a98038" />
                    <stop offset="100%" stopColor="#6c4f1f" />
                  </linearGradient>
                  <linearGradient id="kwaabStoneFill" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#524634" />
                    <stop offset="48%" stopColor="#352c20" />
                    <stop offset="100%" stopColor="#262018" />
                  </linearGradient>
                </defs>
                {/* Contorno externo chanfrado dourado */}
                <polygon
                  points="20,2 340,2 358,27 340,52 20,52 2,27"
                  fill="url(#kwaabStoneFill)"
                  stroke="url(#kwaabGoldBorder)"
                  strokeWidth="2.5"
                />
                {/* Linha interna dourada */}
                <polygon
                  points="23,6 337,6 353,27 337,48 23,48 7,27"
                  fill="none"
                  stroke="#d4af5a"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />
                {/* Losangos dourados laterais */}
                <polygon points="18,22 23,27 18,32 13,27" fill="url(#kwaabGoldBorder)" />
                <polygon points="342,22 347,27 342,32 337,27" fill="url(#kwaabGoldBorder)" />
              </svg>

              {/* Brilho sutil no hover */}
              <span className="pointer-events-none absolute inset-x-5 inset-y-1 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-b from-[#f0d182]/15 to-transparent rounded-sm" />

              {/* Conteúdo do botão */}
              <span className="relative z-10 flex items-center justify-center gap-2.5 text-[#f3dfb1] group-hover:text-[#fff1c9] font-bold uppercase tracking-[0.14em] text-sm sm:text-[15px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                <GraduationCap className="w-4 h-4 text-[#e6c168]" />
                ENTRAR NO PAINEL
              </span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  // =========================================================================
  // TELA: MENU DOCENTE
  // =========================================================================
  if (screen === 'profMenu') {
    return (
      <div
        className="min-h-screen w-full bg-stone-950 bg-cover bg-center flex items-center justify-center p-4"
        style={{ backgroundImage: `url('${ARTE_4_URL}')` }}
      >
        <div className="w-full max-w-lg bg-stone-950/85 backdrop-blur-md border border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-amber-50 space-y-5">
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-bold text-amber-300">Menu Docente</h1>
            <p className="text-xs text-emerald-300">
              {cloudSaving ? 'Salvando na nuvem...' : 'Sincronizado com o app dos alunos'}
            </p>
          </div>
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setScreen('profSelectClass')}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-stone-900 hover:bg-stone-800 border border-amber-500/40 cursor-pointer"
            >
              <span className="inline-flex items-center gap-3 font-bold text-amber-200">
                <BookOpen className="w-5 h-5 text-amber-400" /> Matérias e Tópicos
              </span>
              <ChevronRight className="w-5 h-5 text-amber-400" />
            </button>
            <button
              type="button"
              onClick={() => setScreen('profClasses')}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-stone-900 hover:bg-stone-800 border border-amber-500/40 cursor-pointer"
            >
              <span className="inline-flex items-center gap-3 font-bold text-amber-200">
                <Users className="w-5 h-5 text-emerald-400" /> Turmas e Alunos
              </span>
              <ChevronRight className="w-5 h-5 text-amber-400" />
            </button>
            <button
              type="button"
              onClick={() => {
                setProfCode('');
                setScreen('profLogin');
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-stone-900/70 border border-stone-700 text-stone-300 text-sm cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Sair
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TELA: SELECIONAR TURMA
  // =========================================================================
  if (screen === 'profSelectClass') {
    const classList = Object.values(classes);
    return (
      <div
        className="min-h-screen w-full bg-stone-950 bg-cover bg-center p-4 flex items-center justify-center"
        style={{ backgroundImage: `url('${ARTE_4_URL}')` }}
      >
        <div className="w-full max-w-md bg-stone-950/88 backdrop-blur-md border border-amber-500/40 rounded-3xl p-6 shadow-2xl text-amber-50 space-y-5">
          <button type="button" onClick={() => setScreen('profMenu')} className="inline-flex items-center gap-1 text-amber-200 text-sm cursor-pointer">
            <ChevronLeft className="w-4 h-4" /> Menu Docente
          </button>
          <h1 className="text-2xl font-bold text-amber-300 text-center">Qual turma você quer ver?</h1>
          <div className="relative">
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full appearance-none px-4 py-3 rounded-2xl bg-stone-900 border border-amber-500/50 text-amber-100 font-semibold text-sm cursor-pointer"
            >
              {classList.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.students.length} aluno{c.students.length === 1 ? '' : 's'})
                </option>
              ))}
            </select>
            <ChevronDown className="w-5 h-5 text-amber-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
          </div>
          <button
            type="button"
            onClick={() => setScreen('profSubjects')}
            className="w-full py-3 rounded-2xl bg-amber-500 text-stone-950 font-bold cursor-pointer"
          >
            Entrar na Turma
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TELA: TURMAS E ALUNOS
  // =========================================================================
  if (screen === 'profClasses') {
    const cls = classes[selectedClassId] || Object.values(classes)[0];
    return (
      <div
        className="min-h-screen w-full bg-stone-950 bg-cover bg-center p-4 sm:p-6 flex flex-col items-center"
        style={{ backgroundImage: `url('${ARTE_4_URL}')` }}
      >
        <div className="w-full max-w-4xl bg-stone-950/88 backdrop-blur-md border border-amber-500/40 rounded-3xl p-6 shadow-2xl text-amber-50 space-y-5">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => setScreen('profMenu')} className="inline-flex items-center gap-1 text-amber-200 text-sm cursor-pointer">
              <ChevronLeft className="w-4 h-4" /> Menu Docente
            </button>
            <h1 className="text-xl font-bold text-amber-300">Turmas e Alunos</h1>
            <span className="text-xs text-emerald-300">{Object.keys(classes).length} turma(s)</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.values(classes).map((c) => (
              <button
                type="button"
                key={c.id}
                onClick={() => setSelectedClassId(c.id)}
                className={`px-3.5 py-2 rounded-xl text-sm font-bold border cursor-pointer ${
                  cls?.id === c.id ? 'bg-amber-500 text-stone-950 border-amber-300' : 'bg-stone-900 text-amber-100 border-stone-700'
                }`}
              >
                {c.name} ({c.students.length})
              </button>
            ))}
          </div>

          <form onSubmit={handleAddClass} className="flex gap-2">
            <input
              type="text"
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              placeholder="Nova turma (ex: 9º Ano A)"
              className="flex-1 px-3 py-2 rounded-xl bg-stone-900 border border-stone-700 text-sm"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 text-stone-950 font-bold text-sm cursor-pointer">
              <Plus className="w-4 h-4 inline mr-1" /> Criar Turma
            </button>
          </form>

          {cls && (
            <div className="space-y-3">
              {cls.students.map((st) => (
                <div key={st.id} className="flex items-center justify-between p-3 rounded-xl bg-stone-900 border border-stone-800">
                  <div>
                    <div className="font-bold text-sm text-amber-100">{st.name}</div>
                    <div className="text-xs text-stone-400">
                      Código: <span className="font-mono">{st.code}</span> · Progresso: <span className="text-emerald-300">{getStudentProgressPercent(st.id)}%</span>
                    </div>
                  </div>
                  <button type="button" onClick={() => handleRemoveStudent(st.id)} className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <form onSubmit={handleAddStudent} className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-stone-800">
                <input
                  type="text"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  placeholder="Nome do aluno"
                  className="px-3 py-2 rounded-xl bg-stone-900 border border-stone-700 text-sm"
                />
                <input
                  type="text"
                  value={newStudentCode}
                  onChange={(e) => setNewStudentCode(e.target.value)}
                  placeholder="Código (ex: JOAO7A)"
                  className="px-3 py-2 rounded-xl bg-stone-900 border border-stone-700 text-sm uppercase"
                />
                <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-500 text-stone-950 font-bold text-sm cursor-pointer">
                  Adicionar Aluno
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // TELA: MATÉRIAS DA TURMA
  // =========================================================================
  if (screen === 'profSubjects') {
    const activeClass = classes[selectedClassId];
    const classSubjects = subjects.filter((s) =>
      !Array.isArray(s.allowedClasses) ? true : s.allowedClasses.includes(selectedClassId)
    );
    return (
      <div
        className="min-h-screen w-full bg-stone-950 bg-cover bg-center p-4 sm:p-6 flex flex-col items-center"
        style={{ backgroundImage: `url('${ARTE_2_URL}')` }}
      >
        <div className="w-full max-w-4xl bg-stone-950/88 backdrop-blur-md border border-amber-500/40 rounded-3xl p-6 shadow-2xl text-amber-50 space-y-5">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => setScreen('profSelectClass')} className="inline-flex items-center gap-1 text-amber-200 text-sm cursor-pointer">
              <ChevronLeft className="w-4 h-4" /> Trocar Turma
            </button>
            <h1 className="text-xl font-bold text-amber-300">Matérias — {activeClass?.name}</h1>
            <span className="text-xs text-emerald-300">{classSubjects.length} disciplina(s)</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {classSubjects.map((subj) => (
              <div key={subj.id} className="p-4 rounded-2xl bg-stone-900 border border-amber-500/35 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-amber-300">{subj.name}</h2>
                    <p className="text-xs text-stone-400">{subj.subtitle}</p>
                  </div>
                  <button type="button" onClick={() => handleRemoveSubjectFromClass(subj.id)} className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubjectId(subj.id);
                    if (subj.topics?.length > 0) {
                      setSelectedTopicId(subj.topics[0].id);
                    }
                    setScreen('trail');
                  }}
                  className="w-full py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-200 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  Gerenciar assuntos ({subj.topics?.length || 0})
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddSubject} className="p-4 rounded-2xl bg-stone-900 border border-dashed border-amber-500/50 space-y-3">
            <div className="text-sm font-bold text-amber-300">Nova matéria para {activeClass?.name}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={newSubjectName}
                onChange={(e) => setNewSubjectName(e.target.value)}
                placeholder="Nome da matéria"
                className="px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-sm"
              />
              <input
                type="text"
                value={newSubjectSubtitle}
                onChange={(e) => setNewSubjectSubtitle(e.target.value)}
                placeholder="Subtítulo"
                className="px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-sm"
              />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-500 text-stone-950 font-bold text-sm cursor-pointer">
              + Adicionar Matéria nesta Turma
            </button>
          </form>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TELA: TRILHA DE ASSUNTOS DA MATÉRIA
  // =========================================================================
  if (screen === 'trail') {
    const selectedSubject =
      subjects.find((s) => s.id === selectedSubjectId) || subjects[0];
    const topics = selectedSubject?.topics || [];

    return (
      <div
        className="min-h-screen w-full bg-stone-950 bg-cover bg-center p-4 sm:p-6 flex flex-col items-center"
        style={{ backgroundImage: `url('${ARTE_2_URL}')` }}
      >
        <div className="w-full max-w-4xl bg-stone-950/88 backdrop-blur-md border border-amber-500/40 rounded-3xl p-6 shadow-2xl text-amber-50 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingTrail(false);
                setScreen('profSubjects');
              }}
              className="inline-flex items-center gap-1 text-amber-200 text-sm cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Matérias da Turma
            </button>
            <h1 className="text-xl font-bold text-amber-300">
              {selectedSubject?.name}
            </h1>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingTrail((prev) => !prev)}
                className="px-3 py-1 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-semibold cursor-pointer"
              >
                {editingTrail ? 'Concluir Edição' : 'Editar Trilha'}
              </button>
              <span className="text-xs text-emerald-300 font-semibold">
                {topics.length} assunto(s)
              </span>
            </div>
          </div>

          {topics.length === 0 ? (
            <div className="p-6 rounded-2xl bg-stone-900/80 border border-stone-800 text-center text-sm text-stone-400">
              Nenhum assunto cadastrado nesta matéria ainda. Use o formulário abaixo para adicionar.
            </div>
          ) : (
            <div className="space-y-3">
              {topics.map((topic, idx) => (
                <div
                  key={topic.id}
                  className="p-4 rounded-2xl bg-stone-900/90 border border-amber-500/35 hover:border-amber-400 flex flex-col gap-3"
                >
                  {editingTrail ? (
                    <div className="space-y-2.5 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={topic.title}
                          onChange={(e) =>
                            handleUpdateTopicField(selectedSubject.id, topic.id, 'title', e.target.value)
                          }
                          placeholder="Título do assunto"
                          className="px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-amber-100 font-bold"
                        />
                        <input
                          type="text"
                          value={topic.description}
                          onChange={(e) =>
                            handleUpdateTopicField(selectedSubject.id, topic.id, 'description', e.target.value)
                          }
                          placeholder="Descrição curta"
                          className="px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-stone-200"
                        />
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <select
                          value={topic.unit || 'Unidade I'}
                          onChange={(e) =>
                            handleUpdateTopicField(selectedSubject.id, topic.id, 'unit', e.target.value)
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-stone-950 border border-stone-700 text-amber-200"
                        >
                          <option value="Unidade I">Unidade I</option>
                          <option value="Unidade II">Unidade II</option>
                          <option value="Unidade III">Unidade III</option>
                        </select>
                        <select
                          value={topic.grade || '7º Ano'}
                          onChange={(e) =>
                            handleUpdateTopicField(selectedSubject.id, topic.id, 'grade', e.target.value)
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-stone-950 border border-stone-700 text-amber-200"
                        >
                          <option value="6º Ano">6º Ano</option>
                          <option value="7º Ano">7º Ano</option>
                          <option value="8º Ano">8º Ano</option>
                          <option value="9º Ano">9º Ano</option>
                        </select>
                        <input
                          type="text"
                          value={topic.duration || '15 min'}
                          onChange={(e) =>
                            handleUpdateTopicField(selectedSubject.id, topic.id, 'duration', e.target.value)
                          }
                          placeholder="Duração"
                          className="px-2.5 py-1.5 rounded-lg bg-stone-950 border border-stone-700 text-amber-100"
                        />
                        <input
                          type="number"
                          value={topic.xp ?? 100}
                          onChange={(e) =>
                            handleUpdateTopicField(selectedSubject.id, topic.id, 'xp', Number(e.target.value))
                          }
                          placeholder="XP"
                          className="px-2.5 py-1.5 rounded-lg bg-stone-950 border border-stone-700 text-amber-100"
                        />
                      </div>
                      <div className="flex items-center justify-end gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => handleMoveTopic(selectedSubject.id, idx, -1)}
                          disabled={idx === 0}
                          className="p-1.5 rounded-lg bg-stone-950 hover:bg-stone-800 disabled:opacity-30 text-amber-300 cursor-pointer"
                          title="Subir"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveTopic(selectedSubject.id, idx, 1)}
                          disabled={idx === topics.length - 1}
                          className="p-1.5 rounded-lg bg-stone-950 hover:bg-stone-800 disabled:opacity-30 text-amber-300 cursor-pointer"
                          title="Descer"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTopic(selectedSubject.id, topic.id)}
                          className="p-1.5 rounded-lg bg-stone-950 hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                          title="Excluir assunto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTopicId(topic.id);
                            setEditingLesson(true);
                            setScreen('lesson');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          Editar Conteúdo
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTopicId(topic.id);
                          setEditingLesson(false);
                          setScreen('lesson');
                        }}
                        className="flex-1 text-left space-y-1 cursor-pointer min-w-[200px]"
                      >
                        <div className="text-base font-bold text-amber-200">
                          {topic.title}
                        </div>
                        <p className="text-xs text-stone-400">{topic.description}</p>
                        <div className="text-[11px] text-amber-300/75">
                          {topic.unit || 'Unidade I'} · {topic.grade || '7º Ano'} · {topic.duration || '15 min'} · +{topic.xp || 100} XP
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTopicId(topic.id);
                          setEditingLesson(false);
                          setScreen('lesson');
                        }}
                        className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        Abrir
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => handleAddTopic(e, selectedSubject.id)}
            className="p-4 rounded-2xl bg-stone-900/90 border border-dashed border-amber-500/50 space-y-3"
          >
            <div className="text-sm font-bold text-amber-300">
              Adicionar novo assunto em {selectedSubject?.name}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={newTopicTitle}
                onChange={(e) => setNewTopicTitle(e.target.value)}
                placeholder="Título do assunto (ex: Frações)"
                className="px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-sm text-amber-50"
              />
              <input
                type="text"
                value={newTopicDesc}
                onChange={(e) => setNewTopicDesc(e.target.value)}
                placeholder="Descrição curta"
                className="px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-sm text-amber-50"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Adicionar Assunto
            </button>
          </form>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TELA: LIÇÃO / TÓPICO (COM EDIÇÃO COMPLETA)
  // =========================================================================
  if (screen === 'lesson') {
    const selectedSubject =
      subjects.find((s) => s.id === selectedSubjectId) || subjects[0];
    const selectedTopic =
      selectedSubject?.topics?.find((t) => t.id === selectedTopicId) ||
      selectedSubject?.topics?.[0];

    if (!selectedTopic) return null;

    const nlExample =
      NUMBER_LINE_EXAMPLES[numberLineExIdx] || NUMBER_LINE_EXAMPLES[0];
    const nlNumbers = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
    const isMovingLeft = nlExample.delta < 0;
    const startDir = nlExample.start >= 0 ? 1 : -1;
    const moveDir = nlExample.delta >= 0 ? 1 : -1;
    const startLitNumbers = Array.from(
      { length: nlStartStep },
      (_, i) => (i + 1) * startDir
    );
    const moveLitNumbers = Array.from(
      { length: nlMoveStep },
      (_, i) => nlExample.start + (i + 1) * moveDir
    );
    const nlOpLabel =
      nlExample.delta < 0
        ? `- ${Math.abs(nlExample.delta)}`
        : `+ ${nlExample.delta}`;

    return (
      <div
        className="min-h-screen w-full bg-stone-950 bg-cover bg-center p-4 sm:p-6 flex flex-col items-center"
        style={{ backgroundImage: `url('${ARTE_2_URL}')` }}
      >
        <div className="w-full max-w-3xl bg-stone-950/88 backdrop-blur-md border border-amber-500/40 rounded-3xl p-6 shadow-2xl text-amber-50 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingLesson(false);
                setScreen('trail');
              }}
              className="inline-flex items-center gap-1 text-amber-200 text-sm cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Voltar para Trilha
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingLesson((prev) => !prev)}
                className="px-3 py-1 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-semibold cursor-pointer"
              >
                {editingLesson ? 'Fechar Edição' : 'Editar Tópico'}
              </button>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/20 text-amber-300">
                {selectedSubject?.name}
              </span>
            </div>
          </div>

          {editingLesson && (
            <div className="p-4 rounded-2xl bg-stone-900/95 border border-amber-500/40 space-y-3 text-xs">
              <div className="font-bold text-amber-300 text-sm">
                Editar conteúdo deste tópico
              </div>
              <input
                type="text"
                value={selectedTopic.title}
                onChange={(e) =>
                  handleUpdateTopicField(selectedSubject.id, selectedTopic.id, 'title', e.target.value)
                }
                placeholder="Título do tópico"
                className="w-full px-3 py-2 rounded-lg bg-stone-950 border border-stone-700 text-amber-50"
              />
              <input
                type="text"
                value={selectedTopic.description}
                onChange={(e) =>
                  handleUpdateTopicField(selectedSubject.id, selectedTopic.id, 'description', e.target.value)
                }
                placeholder="Descrição curta"
                className="w-full px-3 py-2 rounded-lg bg-stone-950 border border-stone-700 text-amber-50"
              />
              <textarea
                rows={3}
                value={selectedTopic.explanation}
                onChange={(e) =>
                  handleUpdateTopicField(selectedSubject.id, selectedTopic.id, 'explanation', e.target.value)
                }
                placeholder="Explicação do tópico"
                className="w-full px-3 py-2 rounded-lg bg-stone-950 border border-stone-700 text-amber-50"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={selectedTopic.duration}
                  onChange={(e) =>
                    handleUpdateTopicField(selectedSubject.id, selectedTopic.id, 'duration', e.target.value)
                  }
                  placeholder="Duração (ex: 12 min)"
                  className="px-3 py-2 rounded-lg bg-stone-950 border border-stone-700 text-amber-50"
                />
                <input
                  type="number"
                  value={selectedTopic.xp}
                  onChange={(e) =>
                    handleUpdateTopicField(selectedSubject.id, selectedTopic.id, 'xp', Number(e.target.value))
                  }
                  placeholder="XP"
                  className="px-3 py-2 rounded-lg bg-stone-950 border border-stone-700 text-amber-50"
                />
              </div>

              <label className="flex items-center gap-2 pt-1 text-xs font-semibold text-amber-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(selectedTopic.hasNumberLineAnimation)}
                  onChange={(e) =>
                    handleUpdateTopicField(
                      selectedSubject.id,
                      selectedTopic.id,
                      'hasNumberLineAnimation',
                      e.target.checked
                    )
                  }
                  className="w-4 h-4 accent-amber-400 cursor-pointer"
                />
                Habilitar animação da Reta Numérica (régua -5 a 5)
              </label>

              <label className="flex items-center gap-2 pt-1 text-xs font-semibold text-sky-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(selectedTopic.hasBalanceAnimation)}
                  onChange={(e) =>
                    handleUpdateTopicField(
                      selectedSubject.id,
                      selectedTopic.id,
                      'hasBalanceAnimation',
                      e.target.checked
                    )
                  }
                  className="w-4 h-4 accent-sky-400 cursor-pointer"
                />
                Habilitar animação da Balança neste tópico
              </label>

              <form
                onSubmit={(e) => handleAddQuestion(e, selectedSubject.id, selectedTopic.id)}
                className="p-3 rounded-xl bg-stone-950 border border-dashed border-emerald-500/40 space-y-2 mt-2"
              >
                <div className="font-semibold text-emerald-300">
                  Adicionar nova pergunta
                </div>
                <input
                  type="text"
                  value={newQuestionText}
                  onChange={(e) => setNewQuestionText(e.target.value)}
                  placeholder="Nova pergunta..."
                  className="w-full px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-amber-50"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {newQuestionOptions.map((opt, idx) => (
                    <input
                      key={idx}
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewQuestionOptions((prev) =>
                          prev.map((o, i) => (i === idx ? val : o))
                        );
                      }}
                      placeholder={`Opção ${idx + 1}`}
                      className="px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-amber-50"
                    />
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <select
                    value={newQuestionAnswer}
                    onChange={(e) => setNewQuestionAnswer(Number(e.target.value))}
                    className="px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-emerald-300"
                  >
                    <option value={0}>Correta: Opção 1</option>
                    <option value={1}>Correta: Opção 2</option>
                    <option value={2}>Correta: Opção 3</option>
                    <option value={3}>Correta: Opção 4</option>
                  </select>
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold cursor-pointer"
                  >
                    + Adicionar Pergunta
                  </button>
                </div>
              </form>
            </div>
          )}

          <div>
            <h1 className="text-2xl font-bold text-amber-300">
              {selectedTopic.title}
            </h1>
            <p className="text-sm text-stone-300">{selectedTopic.description}</p>
          </div>

          <p className="text-sm sm:text-base text-amber-100/90 leading-relaxed bg-stone-900/70 p-4 rounded-2xl border border-stone-800">
            {selectedTopic.explanation}
          </p>

          {/* ANIMAÇÃO: RÉGUA / RETA NUMÉRICA DE -5 A +5 */}
          {selectedTopic.hasNumberLineAnimation && (
            <div className="p-4 sm:p-5 rounded-2xl bg-stone-900/90 border border-amber-500/40 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-extrabold tracking-widest uppercase">
                    EXEMPLO
                  </span>
                  <div className="font-bold text-amber-300 text-sm sm:text-base">
                    Reta Numérica (-5 a +5)
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {NUMBER_LINE_EXAMPLES.map((ex, idx) => (
                    <button
                      type="button"
                      key={ex.id}
                      onClick={() => resetNumberLine(idx)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                        idx === numberLineExIdx
                          ? 'bg-amber-500 text-stone-950 border-amber-300'
                          : 'bg-stone-950 text-amber-100 border-stone-700 hover:border-amber-500/50'
                      }`}
                    >
                      {ex.equation}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 py-2 min-h-[56px]">
                <span
                  className={`px-3 py-1 rounded-xl font-mono font-extrabold border-2 transition-all duration-300 ${
                    nlPhase === 'start'
                      ? 'bg-amber-400 text-stone-950 border-amber-200 text-3xl sm:text-4xl scale-110 shadow-xl ring-4 ring-amber-400/40'
                      : 'bg-stone-950 text-amber-200 border-amber-500/30 text-xl sm:text-2xl'
                  }`}
                >
                  {nlExample.start}
                </span>

                <span
                  className={`px-3 py-1 rounded-xl font-mono font-extrabold border-2 transition-all duration-300 ${
                    nlPhase === 'move'
                      ? isMovingLeft
                        ? 'bg-rose-500 text-white border-rose-200 text-3xl sm:text-4xl scale-110 shadow-xl ring-4 ring-rose-400/40'
                        : 'bg-sky-500 text-white border-sky-200 text-3xl sm:text-4xl scale-110 shadow-xl ring-4 ring-sky-400/40'
                      : 'bg-stone-950 text-amber-200 border-amber-500/30 text-xl sm:text-2xl'
                  }`}
                >
                  {nlOpLabel}
                </span>

                {nlPhase === 'result' && (
                  <>
                    <span className="text-2xl font-bold text-amber-400">=</span>
                    <span className="px-4 py-1.5 rounded-xl bg-emerald-500/20 border-2 border-emerald-400 font-mono text-3xl sm:text-4xl font-extrabold text-emerald-300 shadow-xl scale-110">
                      {nlExample.result > 0
                        ? `+${nlExample.result}`
                        : nlExample.result}
                    </span>
                  </>
                )}
              </div>

              <div className="pt-3 pb-2 overflow-x-auto">
                <div className="min-w-[360px] flex items-center justify-between relative px-2">
                  <div className="absolute left-3 right-3 top-1/2 -translate-y-1/2 h-1 bg-stone-700 rounded-full" />
                  {nlNumbers.map((num) => {
                    const isStartLit =
                      nlPhase !== 'idle' &&
                      num !== 0 &&
                      startLitNumbers.includes(num);
                    const isMoveLit =
                      (nlPhase === 'move' || nlPhase === 'result') &&
                      moveLitNumbers.includes(num);
                    const isResult =
                      nlPhase === 'result' && num === nlExample.result;

                    let cellStyle =
                      'bg-stone-950 text-stone-400 border-stone-700';
                    if (isResult) {
                      cellStyle =
                        'bg-emerald-500 text-stone-950 border-emerald-200 scale-125 shadow-xl ring-4 ring-emerald-400/40 font-extrabold z-20';
                    } else if (isMoveLit) {
                      cellStyle = isMovingLeft
                        ? 'bg-rose-500 text-white border-rose-200 scale-110 font-extrabold shadow-lg z-10'
                        : 'bg-sky-500 text-white border-sky-200 scale-110 font-extrabold shadow-lg z-10';
                    } else if (isStartLit) {
                      cellStyle =
                        'bg-amber-400 text-stone-950 border-amber-200 font-extrabold shadow-md z-10';
                    }

                    return (
                      <div
                        key={num}
                        className="flex flex-col items-center gap-1.5 relative z-10"
                      >
                        <div
                          className={`w-7 h-7 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center text-xs sm:text-sm font-mono transition-all duration-300 ${cellStyle}`}
                        >
                          {num}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-amber-100/90 text-center font-medium">
                {nlPhase === 'idle' &&
                  'Clique em INICIAR para ver a animação na régua.'}
                {nlPhase === 'start' &&
                  `Caminhando até o ${nlExample.start} (sem iluminar o zero). Clique em PRÓXIMO para continuar.`}
                {nlPhase === 'move' && !nlMoveDone &&
                  `${
                    isMovingLeft ? 'Retrocedendo' : 'Avançando'
                  } ${Math.abs(nlExample.delta)} casa(s), uma de cada vez...`}
                {nlPhase === 'move' && nlMoveDone &&
                  'Movimento concluído! Clique em PRÓXIMO para revelar o resultado.'}
                {nlPhase === 'result' &&
                  `Resultado final: ${nlExample.result}!`}
              </p>

              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => resetNumberLine(numberLineExIdx)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-300 text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reiniciar
                </button>

                {nlPhase === 'idle' && (
                  <button
                    type="button"
                    onClick={runNumberLineStart}
                    className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-extrabold tracking-wide cursor-pointer shadow-md"
                  >
                    INICIAR
                  </button>
                )}

                {nlPhase === 'start' && (
                  <button
                    type="button"
                    onClick={runNumberLineMove}
                    className="px-4 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-extrabold tracking-wide cursor-pointer shadow-md"
                  >
                    PRÓXIMO
                  </button>
                )}

                {nlPhase === 'move' && nlMoveDone && (
                  <button
                    type="button"
                    onClick={() => setNlPhase('result')}
                    className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-extrabold tracking-wide cursor-pointer shadow-md"
                  >
                    PRÓXIMO
                  </button>
                )}

                {nlPhase === 'result' &&
                  numberLineExIdx < NUMBER_LINE_EXAMPLES.length - 1 && (
                    <button
                      type="button"
                      onClick={() => resetNumberLine(numberLineExIdx + 1)}
                      className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-extrabold tracking-wide cursor-pointer shadow-md"
                    >
                      Próximo Exemplo
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
              </div>
            </div>
          )}

          {(selectedTopic.questions || []).length > 0 && (
            <div className="space-y-3">
              <div className="text-sm font-bold text-emerald-300">
                Exercícios ({selectedTopic.questions.length})
              </div>
              {selectedTopic.questions.map((qItem, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-stone-900/80 border border-stone-800 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-sm text-amber-100">
                      {idx + 1}. {qItem.q}
                    </p>
                    {editingLesson && (
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(selectedSubject.id, selectedTopic.id, idx)}
                        className="p-1 rounded-lg hover:bg-rose-500/20 text-rose-400 cursor-pointer shrink-0"
                        title="Excluir pergunta"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {qItem.options.map((opt, oIdx) => (
                      <div
                        key={oIdx}
                        className={`px-3 py-2 rounded-xl border text-xs ${
                          oIdx === qItem.answer
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                            : 'bg-stone-950 border-stone-700 text-stone-300'
                        }`}
                      >
                        {opt}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}
