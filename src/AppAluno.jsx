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
  Sparkles,
  BookOpen,
  Award,
  Map,
  Compass,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  RotateCcw,
  Check,
  Scale,
} from 'lucide-react';

// =============================================================================
// ARTES OFICIAIS DO PROJETO (GitHub: cfvasto/kwaab-edu)
// =============================================================================
const ARTE_1_URL =
  'https://github.com/cfvasto/kwaab-edu/blob/main/1-inicio.webp?raw=true';
const ARTE_2_URL =
  'https://github.com/cfvasto/kwaab-edu/blob/main/2-materias.webp?raw=true';
const ARTE_3_URL =
  'https://github.com/cfvasto/kwaab-edu/blob/main/3-avatar.webp?raw=true';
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
// =============================================================================
// DADOS PADRÃO (CASO NÃO HAJA CONEXÃO COM A NUVEM)
// =============================================================================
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
        ],
      },
    ],
  },
];

const BALANCE_STEPS = [
  {
    title: 'Passo 1: A Balança em Equilíbrio',
    equation: '2x + 4 = 10',
    leftLabel: '2x + 4',
    rightLabel: '10',
    leftBlocks: ['x', 'x', '+4'],
    rightBlocks: ['+4', '+6'],
    note: 'Os dois lados têm o mesmo peso! Queremos descobrir quanto vale cada caixa "x".',
  },
  {
    title: 'Passo 2: Tiramos 4 dos dois lados',
    equation: '2x + 4 - 4 = 10 - 4',
    leftLabel: '2x',
    rightLabel: '6',
    leftBlocks: ['x', 'x'],
    rightBlocks: ['+6'],
    note: 'Para manter o equilíbrio, tiramos 4 do lado esquerdo e 4 do lado direito. Agora sobram 2x = 6.',
  },
  {
    title: 'Passo 3: Dividimos os dois lados por 2',
    equation: '2x ÷ 2 = 6 ÷ 2',
    leftLabel: 'x',
    rightLabel: '3',
    leftBlocks: ['x'],
    rightBlocks: ['+3'],
    note: 'Dividindo igualmente os dois pratos por 2, descobrimos que cada caixa x pesa exatamente 3!',
  },
  {
    title: 'Passo 4: Solução Encontrada!',
    equation: 'x = 3',
    leftLabel: '2(3) + 4 = 10',
    rightLabel: '10',
    leftBlocks: ['3', '3', '+4'],
    rightBlocks: ['10'],
    note: 'Prova real: 2 × 3 + 4 = 6 + 4 = 10. Equação resolvida com equilíbrio perfeito!',
  },
];

const NUMBER_LINE_EXAMPLES = [
  { id: 'ex-1', equation: '3 - 2', start: 3, delta: -2, result: 1 },
  { id: 'ex-2', equation: '5 - 7', start: 5, delta: -7, result: -2 },
  { id: 'ex-3', equation: '-2 - 3', start: -2, delta: -3, result: -5 },
  { id: 'ex-4', equation: '-2 + 5', start: -2, delta: 5, result: 3 },
];

export default function AppAluno() {
  const [user, setUser] = useState(null);
  const [cloudReady, setCloudReady] = useState(false);
  const [cloudSaving, setCloudSaving] = useState(false);
  const hasLoadedFromCloudRef = useRef(false);

  const [screen, setScreen] = useState('login');
  const [classes, setClasses] = useState(INITIAL_CLASSES);
  const [subjects, setSubjects] = useState(SUBJECTS_DATA);
  const [visibleUnits, setVisibleUnits] = useState({
    'Unidade I': true,
    'Unidade II': true,
    'Unidade III': true,
  });
  const [balanceSteps, setBalanceSteps] = useState(BALANCE_STEPS);
  const [studentProgress, setStudentProgress] = useState({});

  const [studentCode, setStudentCode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [currentStudent, setCurrentStudent] = useState(null);
  const [selectedClassId, setSelectedClassId] = useState('MAT-1A');
  const [selectedSubjectId, setSelectedSubjectId] = useState('mat');
  const [selectedTopicId, setSelectedTopicId] = useState('mat-1');
  const [selectedElement, setSelectedElement] = useState('Raízes');
  const [allowPeerVisibility, setAllowPeerVisibility] = useState(false);
  const [trailGradeFilter, setTrailGradeFilter] = useState('Todos');
  const [lessonTab, setLessonTab] = useState('entenda');
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizChecked, setQuizChecked] = useState(false);

  // Estados da animação da balança e reta numérica
  const [balanceStep, setBalanceStep] = useState(0);
  const [numberLineExIdx, setNumberLineExIdx] = useState(0);
  const [nlPhase, setNlPhase] = useState('idle');
  const [nlStartStep, setNlStartStep] = useState(0);
  const [nlMoveStep, setNlMoveStep] = useState(0);

  // Autenticação e leitura em tempo real da nuvem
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
          if (data.classes) setClasses(data.classes);
          if (Array.isArray(data.subjects) && data.subjects.length > 0) setSubjects(data.subjects);
          if (data.visibleUnits) setVisibleUnits(data.visibleUnits);
          if (Array.isArray(data.balanceSteps)) setBalanceSteps(data.balanceSteps);
          if (data.studentProgress) setStudentProgress(data.studentProgress);
        }
        hasLoadedFromCloudRef.current = true;
        setCloudReady(true);
      },
      () => setCloudReady(true)
    );
  }, [user]);

  const saveProgressToCloud = async (updatedProgress) => {
    if (!db || !user || !hasLoadedFromCloudRef.current) return;
    try {
      setCloudSaving(true);
      const ref = doc(db, 'artifacts', appId, 'public', 'data', 'arapya_state', 'main');
      await setDoc(ref, { studentProgress: updatedProgress, updatedAt: Date.now() }, { merge: true });
    } catch (e) {
      console.error('Erro ao salvar progresso:', e);
    } finally {
      setCloudSaving(false);
    }
  };

  const myDoneTopics = currentStudent?.id
    ? studentProgress[currentStudent.id] || []
    : [];

  const markTopicCompleted = (topicId) => {
    if (!currentStudent?.id) return;
    const list = studentProgress[currentStudent.id] || [];
    if (list.includes(topicId)) return;
    const updated = { ...studentProgress, [currentStudent.id]: [...list, topicId] };
    setStudentProgress(updated);
    saveProgressToCloud(updated);
  };

  const selectedSubject =
    subjects.find((s) => s.id === selectedSubjectId) || subjects[0];
  const selectedTopic =
    selectedSubject?.topics?.find((t) => t.id === selectedTopicId) ||
    selectedSubject?.topics?.[0];

  const handleStudentLogin = (e) => {
    e.preventDefault();
    const code = studentCode.trim().toUpperCase();
    if (!code) {
      setLoginError('Digite seu código de acesso (ex: 1, ANA1A, LUC2B).');
      return;
    }
    let foundStudent = null;
    let foundClassId = null;
    Object.values(classes).forEach((cls) => {
      const st = cls.students.find((s) => s.code.toUpperCase() === code);
      if (st) {
        foundStudent = st;
        foundClassId = cls.id;
      }
    });
    if (foundStudent) {
      setCurrentStudent(foundStudent);
      setSelectedClassId(foundClassId);
      setLoginError('');
      setScreen('welcome');
    } else {
      setLoginError('Código não encontrado. Tente 1, ANA1A, LUC2B ou MAR3C.');
    }
  };

  // Helpers da Reta Numérica
  const resetNumberLine = (idx) => {
    setNumberLineExIdx(idx);
    setNlPhase('idle');
    setNlStartStep(0);
    setNlMoveStep(0);
  };

  const runNumberLineStart = () => {
    const ex = NUMBER_LINE_EXAMPLES[numberLineExIdx];
    const target = Math.abs(ex.start);
    setNlPhase('start');
    setNlStartStep(0);
    setNlMoveStep(0);
    for (let i = 1; i <= target; i++) {
      setTimeout(() => setNlStartStep(i), i * 280);
    }
  };

  const runNumberLineMove = () => {
    const ex = NUMBER_LINE_EXAMPLES[numberLineExIdx];
    const target = Math.abs(ex.delta);
    setNlPhase('move');
    setNlMoveStep(0);
    for (let i = 1; i <= target; i++) {
      setTimeout(() => {
        setNlMoveStep(i);
        if (i === target) {
          setTimeout(() => setNlPhase('result'), 350);
        }
      }, i * 320);
    }
  };

  // =========================================================================
  // TELA: LOGIN DO ALUNO
  // =========================================================================
  if (screen === 'login') {
    return (
      <div
        className="min-h-screen w-full bg-stone-950 bg-cover bg-center flex items-center justify-center p-4"
        style={{ backgroundImage: `url('${ARTE_1_URL}')` }}
      >
        <form
          onSubmit={handleStudentLogin}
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
              <Compass className="w-5 h-5 text-[#e6c168]" />
              Área do Explorador
            </h2>
            <p className="text-xs sm:text-sm text-[#d9c8a3]/85">
              Digite seu código de acesso (ex:{' '}
              <strong className="text-[#f5e3b8]">1</strong>,{' '}
              <strong className="text-[#f5e3b8]">ANA1A</strong>,{' '}
              <strong className="text-[#f5e3b8]">LUC2B</strong>)
            </p>
          </div>

          {/* Campo de Código em pedra escura */}
          <div className="relative z-10 space-y-2">
            <input
              type="text"
              value={studentCode}
              onChange={(e) => setStudentCode(e.target.value)}
              placeholder="Ex: 1, ANA1A, LUC2B..."
              className="w-full px-4 py-3 rounded-[4px] bg-gradient-to-b from-[#2f2c26] to-[#23201b] border border-[#6e5f44] text-[#f5e3b8] placeholder-[#9c927d] text-center text-lg font-semibold uppercase tracking-widest shadow-[inset_0_2px_8px_rgba(0,0,0,0.75)] focus:outline-none focus:border-[#d4af5a]"
            />
            {loginError && (
              <p className="text-xs text-rose-400 text-center">{loginError}</p>
            )}
          </div>

          {/* Botão chanfrado bronze/âmbar dourado */}
          <div className="relative z-10 pt-1">
            <button
              type="submit"
              className="group relative w-full h-[54px] flex items-center justify-center cursor-pointer transition-transform duration-150 active:scale-[0.985]"
            >
              <svg
                className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.8)]"
                viewBox="0 0 360 54"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="kwaabAlunoGoldBorder" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#f5d88c" />
                    <stop offset="50%" stopColor="#c28e34" />
                    <stop offset="100%" stopColor="#7a5116" />
                  </linearGradient>
                  <linearGradient id="kwaabAlunoBronzeFill" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#c9852e" />
                    <stop offset="48%" stopColor="#9c5d18" />
                    <stop offset="100%" stopColor="#6b3b0d" />
                  </linearGradient>
                </defs>
                {/* Contorno externo chanfrado dourado */}
                <polygon
                  points="20,2 340,2 358,27 340,52 20,52 2,27"
                  fill="url(#kwaabAlunoBronzeFill)"
                  stroke="url(#kwaabAlunoGoldBorder)"
                  strokeWidth="2.5"
                />
                {/* Linha interna dourada */}
                <polygon
                  points="23,6 337,6 353,27 337,48 23,48 7,27"
                  fill="none"
                  stroke="#f5d88c"
                  strokeOpacity="0.55"
                  strokeWidth="1"
                />
                {/* Losangos dourados laterais */}
                <polygon points="18,22 23,27 18,32 13,27" fill="url(#kwaabAlunoGoldBorder)" />
                <polygon points="342,22 347,27 342,32 337,27" fill="url(#kwaabAlunoGoldBorder)" />
              </svg>

              {/* Brilho sutil no hover */}
              <span className="pointer-events-none absolute inset-x-5 inset-y-1 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-b from-[#ffe29a]/20 to-transparent rounded-sm" />

              {/* Conteúdo do botão */}
              <span className="relative z-10 flex items-center justify-center gap-2.5 text-[#fff1d0] group-hover:text-white font-bold uppercase tracking-[0.14em] text-sm sm:text-[15px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                <Sparkles className="w-4 h-4 text-[#ffe399]" />
                ENTRAR NA JORNADA
              </span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  // =========================================================================
  // TELA: BOAS-VINDAS
  // =========================================================================
  if (screen === 'welcome') {
    const currentClass = classes[selectedClassId] || Object.values(classes)[0];
    return (
      <div
        className="min-h-screen w-full bg-stone-950 bg-cover bg-center flex items-center justify-center p-4"
        style={{ backgroundImage: `url('${ARTE_4_URL}')` }}
      >
        <div className="w-full max-w-xl bg-stone-950/80 backdrop-blur-md border border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-amber-50 space-y-6">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-semibold uppercase">
              <CheckCircle2 className="w-4 h-4" />
              {cloudSaving ? 'Salvando...' : cloudReady ? 'Conectado' : 'Local'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-amber-300">
              Bem-vindo ao KWAÁB EDU!
            </h1>
            <p className="text-sm sm:text-base text-amber-100/80">
              Olá, <strong className="text-amber-300">{currentStudent?.name}</strong> — turma{' '}
              <strong className="text-amber-300">{currentClass?.name}</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setScreen('territories')}
              className="flex items-center justify-center gap-2.5 p-4 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-stone-950 font-bold shadow-lg cursor-pointer"
            >
              <Map className="w-5 h-5" />
              Matérias
            </button>
            <button
              type="button"
              onClick={() => setScreen('avatar')}
              className="flex items-center justify-center gap-2.5 p-4 rounded-2xl bg-stone-800/90 hover:bg-stone-700 border border-amber-500/40 text-amber-100 font-semibold cursor-pointer"
            >
              <Sparkles className="w-5 h-5 text-amber-400" />
              Meu Avatar
            </button>
            <button
              type="button"
              onClick={() => setScreen('tasks')}
              className="flex items-center justify-center gap-2.5 p-4 rounded-2xl bg-stone-800/90 hover:bg-stone-700 border border-amber-500/40 text-amber-100 font-semibold cursor-pointer"
            >
              <Award className="w-5 h-5 text-emerald-400" />
              Tarefas
            </button>
            <button
              type="button"
              onClick={() => setScreen('howToStudy')}
              className="flex items-center justify-center gap-2.5 p-4 rounded-2xl bg-stone-800/90 hover:bg-stone-700 border border-amber-500/40 text-amber-100 font-semibold cursor-pointer"
            >
              <BookOpen className="w-5 h-5 text-sky-400" />
              Como Estudar
            </button>
          </div>

          <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-stone-900/70 border border-amber-500/25 cursor-pointer">
            <input
              type="checkbox"
              checked={allowPeerVisibility}
              onChange={(e) => setAllowPeerVisibility(e.target.checked)}
              className="mt-1 w-4 h-4 accent-amber-500 rounded"
            />
            <span className="text-xs sm:text-sm text-amber-100/90">
              <strong className="text-amber-300">Ver e ser visto pelos colegas:</strong> compartilha seu avatar e progresso com a turma.
            </span>
          </label>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => {
                setCurrentStudent(null);
                setStudentCode('');
                setScreen('login');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-stone-300 text-sm cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Sair
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TELA: AVATAR
  // =========================================================================
  if (screen === 'avatar') {
    const elements = ['Vento', 'Raízes', 'Águas', 'Fogo'];
    return (
      <div
        className="min-h-screen w-full bg-stone-950 bg-cover bg-center flex items-center justify-center p-4"
        style={{ backgroundImage: `url('${ARTE_3_URL}')` }}
      >
        <div className="w-full max-w-lg bg-stone-950/85 backdrop-blur-md border border-amber-500/40 rounded-3xl p-6 shadow-2xl text-amber-50 space-y-5">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-amber-300">Escolha seu Elemento</h2>
            <p className="text-sm text-amber-100/75">
              Elemento atual: <strong className="text-amber-300">{selectedElement}</strong>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {elements.map((el) => (
              <button
                type="button"
                key={el}
                onClick={() => setSelectedElement(el)}
                className={`p-4 rounded-2xl border font-bold cursor-pointer ${
                  selectedElement === el
                    ? 'bg-amber-500 text-stone-950 border-amber-300'
                    : 'bg-stone-900/80 text-amber-100 border-amber-500/30'
                }`}
              >
                {el}
              </button>
            ))}
          </div>
          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setScreen('welcome')}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-stone-200 text-sm cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Voltar
            </button>
            <button
              type="button"
              onClick={() => setScreen('territories')}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-500 text-stone-950 font-bold text-sm cursor-pointer"
            >
              Ir para Matérias
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TELA: MATÉRIAS / TERRITÓRIOS
  // =========================================================================
  if (screen === 'territories') {
    const visibleSubjects = subjects.filter((subj) =>
      !Array.isArray(subj.allowedClasses) ? true : subj.allowedClasses.includes(selectedClassId)
    );
    return (
      <div
        className="min-h-screen w-full bg-stone-950 bg-cover bg-center p-4 sm:p-6 flex flex-col items-center"
        style={{ backgroundImage: `url('${ARTE_2_URL}')` }}
      >
        <div className="w-full max-w-4xl space-y-6">
          <div className="flex items-center justify-between bg-stone-950/80 backdrop-blur-md border border-amber-500/40 rounded-2xl px-4 py-3">
            <button
              type="button"
              onClick={() => setScreen('welcome')}
              className="inline-flex items-center gap-1.5 text-amber-200 text-sm cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Voltar
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-amber-300">
              Territórios do Saber
            </h1>
            <span className="text-xs text-emerald-300 font-semibold">
              {myDoneTopics.length} concluído(s)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {visibleSubjects.map((subj) => {
              const doneCount = subj.topics.filter((t) => myDoneTopics.includes(t.id)).length;
              return (
                <button
                  type="button"
                  key={subj.id}
                  onClick={() => {
                    setSelectedSubjectId(subj.id);
                    if (subj.topics?.length) setSelectedTopicId(subj.topics[0].id);
                    setScreen('trail');
                  }}
                  className="text-left p-5 rounded-3xl bg-stone-950/80 hover:bg-stone-900/90 backdrop-blur-md border border-amber-500/35 hover:border-amber-400 shadow-xl space-y-3 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-xl font-bold text-amber-300">{subj.name}</h2>
                      <p className="text-xs text-amber-100/75">{subj.subtitle}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold">
                      {doneCount}/{subj.topics.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-emerald-300 font-semibold">
                    <span>Explorar trilha</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TELA: TRILHA DE ASSUNTOS
  // =========================================================================
  if (screen === 'trail') {
    const topics = selectedSubject?.topics || [];
    const grades = ['Todos', '6º Ano', '7º Ano', '8º Ano', '9º Ano'];
    const filteredTopics = topics.filter((topic) => {
      const unitOk = visibleUnits[topic.unit || 'Unidade I'] !== false;
      const gradeOk = trailGradeFilter === 'Todos' || (topic.grade || '7º Ano') === trailGradeFilter;
      return unitOk && gradeOk;
    });

    return (
      <div
        className="min-h-screen w-full bg-stone-950 bg-cover bg-center p-4 sm:p-6 flex flex-col items-center"
        style={{ backgroundImage: `url('${ARTE_2_URL}')` }}
      >
        <div className="w-full max-w-4xl bg-stone-950/88 backdrop-blur-md border border-amber-500/40 rounded-3xl p-5 sm:p-6 shadow-2xl text-amber-50 space-y-5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setScreen('territories')}
              className="inline-flex items-center gap-1.5 text-amber-200 text-sm cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Territórios
            </button>
            <h1 className="text-xl font-bold text-amber-300">{selectedSubject?.name}</h1>
            <span className="text-xs text-amber-200/80">{filteredTopics.length} assunto(s)</span>
          </div>

          <div className="flex flex-wrap gap-1.5 p-3 rounded-2xl bg-stone-900/80 border border-stone-800">
            {grades.map((g) => (
              <button
                type="button"
                key={g}
                onClick={() => setTrailGradeFilter(g)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  trailGradeFilter === g
                    ? 'bg-amber-500 text-stone-950 border-amber-300'
                    : 'bg-stone-950 text-stone-300 border-stone-700'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredTopics.map((topic) => {
              const isDone = myDoneTopics.includes(topic.id);
              return (
                <button
                  type="button"
                  key={topic.id}
                  onClick={() => {
                    setSelectedTopicId(topic.id);
                    setLessonTab('entenda');
                    setSelectedAnswers({});
                    setQuizChecked(false);
                    setScreen('lesson');
                  }}
                  className="w-full text-left p-4 rounded-2xl bg-stone-900/90 border border-amber-500/35 hover:border-amber-400 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-amber-200">{topic.title}</span>
                      {isDone && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                          <Check className="w-3 h-3" /> Concluído
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-400">{topic.description}</p>
                    <div className="text-[11px] text-amber-300/75">
                      {topic.unit || 'Unidade I'} · {topic.duration || '15 min'} · +{topic.xp || 100} XP
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-amber-300 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TELA: LIÇÃO / TÓPICO
  // =========================================================================
  if (screen === 'lesson' && selectedTopic) {
    const step = balanceSteps[balanceStep] || balanceSteps[0];
    const nlExample = NUMBER_LINE_EXAMPLES[numberLineExIdx] || NUMBER_LINE_EXAMPLES[0];
    const nlNumbers = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
    const isMovingLeft = nlExample.delta < 0;
    const startDir = nlExample.start >= 0 ? 1 : -1;
    const moveDir = nlExample.delta >= 0 ? 1 : -1;
    const startLitNumbers = Array.from({ length: nlStartStep }, (_, i) => (i + 1) * startDir);
    const moveLitNumbers = Array.from({ length: nlMoveStep }, (_, i) => nlExample.start + (i + 1) * moveDir);

    return (
      <div
        className="min-h-screen w-full bg-stone-950 bg-cover bg-center p-4 sm:p-6 flex flex-col items-center"
        style={{ backgroundImage: `url('${ARTE_2_URL}')` }}
      >
        <div className="w-full max-w-3xl bg-stone-950/88 backdrop-blur-md border border-amber-500/40 rounded-3xl p-5 sm:p-6 shadow-2xl text-amber-50 space-y-5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setScreen('trail')}
              className="inline-flex items-center gap-1.5 text-amber-200 text-sm cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Trilha
            </button>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/20 text-amber-300">
              {selectedSubject.name}
            </span>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-amber-300">{selectedTopic.title}</h1>
            <p className="text-xs sm:text-sm text-stone-300">{selectedTopic.description}</p>
          </div>

          <div className="flex gap-2 border-b border-stone-800 pb-3">
            <button
              type="button"
              onClick={() => setLessonTab('entenda')}
              className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
                lessonTab === 'entenda' ? 'bg-amber-500 text-stone-950' : 'bg-stone-900 text-stone-300'
              }`}
            >
              Entenda
            </button>
            <button
              type="button"
              onClick={() => setLessonTab('exercicios')}
              className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
                lessonTab === 'exercicios' ? 'bg-amber-500 text-stone-950' : 'bg-stone-900 text-stone-300'
              }`}
            >
              Exercícios ({selectedTopic.questions?.length || 0})
            </button>
          </div>

          {lessonTab === 'entenda' ? (
            <div className="space-y-5">
              <p className="text-sm sm:text-base text-amber-100/90 leading-relaxed bg-stone-900/70 p-4 rounded-2xl border border-stone-800">
                {selectedTopic.explanation}
              </p>

              {selectedTopic.hasNumberLineAnimation && (
                <div className="p-4 rounded-2xl bg-stone-900/90 border border-amber-500/40 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-amber-300 text-sm">Reta Numérica (-5 a +5)</span>
                    <div className="flex gap-1.5">
                      {NUMBER_LINE_EXAMPLES.map((ex, idx) => (
                        <button
                          type="button"
                          key={ex.id}
                          onClick={() => resetNumberLine(idx)}
                          className={`px-2 py-1 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                            idx === numberLineExIdx ? 'bg-amber-500 text-stone-950 border-amber-300' : 'bg-stone-950 text-amber-100 border-stone-700'
                          }`}
                        >
                          {ex.equation}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-2 py-2 overflow-x-auto">
                    {nlNumbers.map((num) => {
                      const isStartLit = nlPhase !== 'idle' && num !== 0 && startLitNumbers.includes(num);
                      const isMoveLit = (nlPhase === 'move' || nlPhase === 'result') && moveLitNumbers.includes(num);
                      const isResult = nlPhase === 'result' && num === nlExample.result;
                      let style = 'bg-stone-950 text-stone-400 border-stone-700';
                      if (isResult) style = 'bg-emerald-500 text-stone-950 border-emerald-200 scale-110 font-extrabold';
                      else if (isMoveLit) style = isMovingLeft ? 'bg-rose-500 text-white border-rose-200 font-bold' : 'bg-sky-500 text-white border-sky-200 font-bold';
                      else if (isStartLit) style = 'bg-amber-400 text-stone-950 border-amber-200 font-bold';
                      return (
                        <div key={num} className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-mono ${style}`}>
                          {num}
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <button type="button" onClick={() => resetNumberLine(numberLineExIdx)} className="px-3 py-1.5 rounded-lg bg-stone-800 text-amber-300 text-xs font-semibold cursor-pointer">
                      <RotateCcw className="w-3.5 h-3.5 inline mr-1" /> Reiniciar
                    </button>
                    {nlPhase === 'idle' && (
                      <button type="button" onClick={runNumberLineStart} className="px-4 py-1.5 rounded-lg bg-amber-500 text-stone-950 text-xs font-bold cursor-pointer">
                        INICIAR
                      </button>
                    )}
                    {nlPhase === 'start' && (
                      <button type="button" onClick={runNumberLineMove} className="px-4 py-1.5 rounded-lg bg-rose-500 text-white text-xs font-bold cursor-pointer">
                        PRÓXIMO
                      </button>
                    )}
                  </div>
                </div>
              )}

              {selectedTopic.hasBalanceAnimation && (
                <div className="p-4 rounded-2xl bg-stone-900/90 border border-sky-500/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-bold text-sky-300 text-sm">
                      <Scale className="w-4 h-4" /> {step.title}
                    </span>
                    <span className="font-mono text-xs text-sky-200">{step.equation}</span>
                  </div>
                  <p className="text-xs text-sky-100/90 text-center">{step.note}</p>
                  <div className="flex justify-center gap-2">
                    <button type="button" onClick={() => setBalanceStep((p) => Math.max(0, p - 1))} disabled={balanceStep === 0} className="px-3 py-1 rounded bg-stone-800 text-xs cursor-pointer disabled:opacity-40">Anterior</button>
                    <button type="button" onClick={() => setBalanceStep((p) => Math.min(balanceSteps.length - 1, p + 1))} disabled={balanceStep === balanceSteps.length - 1} className="px-3 py-1 rounded bg-sky-500 text-stone-950 font-bold text-xs cursor-pointer disabled:opacity-40">Próximo</button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {(selectedTopic.questions || []).map((question, qIdx) => {
                const chosen = selectedAnswers[qIdx];
                const isCorrect = chosen === question.answer;
                return (
                  <div key={qIdx} className="p-4 rounded-2xl bg-stone-900/80 border border-stone-800 space-y-3">
                    <p className="font-semibold text-sm text-amber-100">{qIdx + 1}. {question.q}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {question.options.map((opt, oIdx) => {
                        let style = 'bg-stone-950 border-stone-700 text-stone-200';
                        if (chosen === oIdx) {
                          style = quizChecked
                            ? isCorrect
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                              : 'bg-rose-500/20 border-rose-400 text-rose-200'
                            : 'bg-amber-500/20 border-amber-400 text-amber-200';
                        } else if (quizChecked && oIdx === question.answer) {
                          style = 'bg-emerald-500/15 border-emerald-500/60 text-emerald-300';
                        }
                        return (
                          <button
                            type="button"
                            key={oIdx}
                            onClick={() => {
                              setSelectedAnswers((prev) => ({ ...prev, [qIdx]: oIdx }));
                              setQuizChecked(false);
                            }}
                            className={`text-left px-3 py-2 rounded-xl border text-xs sm:text-sm cursor-pointer ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setQuizChecked(true);
                  markTopicCompleted(selectedTopic.id);
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-sm cursor-pointer"
              >
                Verificar Respostas
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // TELAS: TAREFAS E COMO ESTUDAR
  // =========================================================================
  if (screen === 'tasks') {
    return (
      <div className="min-h-screen w-full bg-stone-950 bg-cover bg-center p-4 flex items-center justify-center" style={{ backgroundImage: `url('${ARTE_4_URL}')` }}>
        <div className="w-full max-w-lg bg-stone-950/85 backdrop-blur-md border border-amber-500/40 rounded-3xl p-6 text-amber-50 space-y-4">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => setScreen('welcome')} className="inline-flex items-center gap-1 text-amber-200 text-sm cursor-pointer"><ChevronLeft className="w-4 h-4" /> Voltar</button>
            <h2 className="text-lg font-bold text-amber-300">Minhas Tarefas</h2>
            <span className="w-10" />
          </div>
          <div className="p-3.5 rounded-2xl bg-stone-900 border border-amber-500/30 flex justify-between text-sm">
            <span>Explorar Reta Numérica (-5 a 5)</span>
            <span className="text-emerald-300 font-bold text-xs">+100 XP</span>
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'howToStudy') {
    return (
      <div className="min-h-screen w-full bg-stone-950 bg-cover bg-center p-4 flex items-center justify-center" style={{ backgroundImage: `url('${ARTE_4_URL}')` }}>
        <div className="w-full max-w-lg bg-stone-950/85 backdrop-blur-md border border-amber-500/40 rounded-3xl p-6 text-amber-50 space-y-4">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => setScreen('welcome')} className="inline-flex items-center gap-1 text-amber-200 text-sm cursor-pointer"><ChevronLeft className="w-4 h-4" /> Voltar</button>
            <h2 className="text-lg font-bold text-amber-300">Como Estudar</h2>
            <span className="w-10" />
          </div>
          <ol className="list-decimal list-inside space-y-2 text-sm text-amber-100/90">
            <li>Escolha uma matéria em <strong>Territórios do Saber</strong>.</li>
            <li>Leia a explicação e explore as animações interativas.</li>
            <li>Resolva os exercícios para ganhar XP.</li>
          </ol>
        </div>
      </div>
    );
  }

  return null;
}
