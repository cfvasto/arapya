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
  Check,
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
  const [peerProfiles, setPeerProfiles] = useState({});
  const [lessonTab, setLessonTab] = useState('entenda');
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizChecked, setQuizChecked] = useState(false);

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

  // Pré-carrega as imagens de fundo assim que o app abre
  useEffect(() => {
    [ARTE_1_URL, ARTE_2_URL, ARTE_3_URL, ARTE_4_URL].forEach((url) => {
      const img = new Image();
      img.src = url;
    });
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
          if (data.peerProfiles && typeof data.peerProfiles === 'object') {
            setPeerProfiles(data.peerProfiles);
          }
        }
        hasLoadedFromCloudRef.current = true;
        setCloudReady(true);
      },
      () => setCloudReady(true)
    );
  }, [user]);

  const savePeerProfileToCloud = async (studentId, nextVisible, nextElement) => {
    if (!studentId) return;
    const nextProfile = {
      visible: Boolean(nextVisible),
      element: nextElement || 'Raízes',
      classId: selectedClassId,
      updatedAt: Date.now(),
    };
    const updatedProfiles = {
      ...peerProfiles,
      [studentId]: nextProfile,
    };
    setPeerProfiles(updatedProfiles);

    if (!db || !user || !hasLoadedFromCloudRef.current) return;
    try {
      setCloudSaving(true);
      const ref = doc(db, 'artifacts', appId, 'public', 'data', 'arapya_state', 'main');
      await setDoc(
        ref,
        {
          peerProfiles: {
            [studentId]: nextProfile,
          },
          updatedAt: Date.now(),
        },
        { merge: true }
      );
    } catch (e) {
      console.error('Erro ao salvar perfil de colega:', e);
    } finally {
      setCloudSaving(false);
    }
  };

  const myDoneTopics = currentStudent?.id
    ? studentProgress[currentStudent.id] || []
    : [];

  const selectedSubject =
    subjects.find((s) => s.id === selectedSubjectId) || subjects[0];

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
      const savedProfile = peerProfiles[foundStudent.id];
      if (savedProfile) {
        setAllowPeerVisibility(Boolean(savedProfile.visible));
        if (savedProfile.element) setSelectedElement(savedProfile.element);
      } else {
        setAllowPeerVisibility(false);
      }
      setLoginError('');
      setScreen('welcome');
    } else {
      setLoginError('Código não encontrado. Tente 1, ANA1A, LUC2B ou MAR3C.');
    }
  };

  // Determina qual arte deve estar visível no fundo (sem desmontar as imagens)
  const activeBgUrl =
    screen === 'login'
      ? ARTE_1_URL
      : screen === 'avatar'
      ? ARTE_3_URL
      : screen === 'territories' || screen === 'trail'
      ? ARTE_2_URL
      : ARTE_4_URL;

  const renderFixedBackground = () => (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-stone-950">
      {[ARTE_1_URL, ARTE_2_URL, ARTE_3_URL, ARTE_4_URL].map((url) => (
        <img
          key={url}
          src={url}
          alt=""
          loading="eager"
          decoding="sync"
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
            activeBgUrl === url ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}
    </div>
  );

  // =========================================================================
  // TELA: LOGIN DO ALUNO
  // =========================================================================
  if (screen === 'login') {
    return (
      <div className="relative min-h-screen w-full flex items-center justify-center p-4">
        {renderFixedBackground()}
        <form
          onSubmit={handleStudentLogin}
          className="relative z-10 w-full max-w-[440px] bg-gradient-to-b from-[#2b261d]/95 via-[#1f1b14]/95 to-[#17140f]/95 backdrop-blur-md border-2 border-[#a8894c]/85 rounded-lg p-7 sm:p-9 shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_0_24px_rgba(0,0,0,0.7)] space-y-5 text-[#f3dfb1]"
        >
          <div className="pointer-events-none absolute inset-[6px] border border-[#c8a052]/40 rounded-[4px]" />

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

          <div className="relative z-10 text-center space-y-1.5 pt-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#f5e3b8] flex items-center justify-center gap-2 tracking-wide">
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

          <div className="relative z-10 space-y-2">
            <input
              type="text"
              value={studentCode}
              onChange={(e) => setStudentCode(e.target.value)}
              placeholder="Ex: 1, ANA1A, LUC2B..."
              className="w-full px-4 py-3 rounded-[4px] bg-gradient-to-b from-[#2f2c26] to-[#23201b] border border-[#6e5f44] text-[#f5e3b8] placeholder-[#9c927d] text-center text-lg font-semibold uppercase tracking-widest focus:outline-none focus:border-[#d4af5a]"
            />
            {loginError && (
              <p className="text-xs text-rose-400 text-center">{loginError}</p>
            )}
          </div>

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
                <polygon
                  points="20,2 340,2 358,27 340,52 20,52 2,27"
                  fill="url(#kwaabAlunoBronzeFill)"
                  stroke="url(#kwaabAlunoGoldBorder)"
                  strokeWidth="2.5"
                />
                <polygon
                  points="23,6 337,6 353,27 337,48 23,48 7,27"
                  fill="none"
                  stroke="#f5d88c"
                  strokeOpacity="0.55"
                  strokeWidth="1"
                />
                <polygon points="18,22 23,27 18,32 13,27" fill="url(#kwaabAlunoGoldBorder)" />
                <polygon points="342,22 347,27 342,32 337,27" fill="url(#kwaabAlunoGoldBorder)" />
              </svg>
              <span className="relative z-10 flex items-center justify-center gap-2.5 text-[#fff1d0] group-hover:text-white font-bold uppercase tracking-[0.14em] text-sm sm:text-[15px]">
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
    const visiblePeers = allowPeerVisibility
      ? (currentClass?.students || []).filter(
          (st) => st.id !== currentStudent?.id && peerProfiles[st.id]?.visible
        )
      : [];
    return (
      <div className="relative min-h-screen w-full flex items-center justify-center p-4">
        {renderFixedBackground()}
        <div className="relative z-10 w-full max-w-xl bg-stone-950/80 backdrop-blur-md border border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-amber-50 space-y-6">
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
              onChange={(e) => {
                const checked = e.target.checked;
                setAllowPeerVisibility(checked);
                savePeerProfileToCloud(currentStudent?.id, checked, selectedElement);
              }}
              className="mt-1 w-4 h-4 accent-amber-500 rounded"
            />
            <span className="text-xs sm:text-sm text-amber-100/90">
              <strong className="text-amber-300">Ver e ser visto pelos colegas:</strong> compartilha seu avatar e progresso com a turma.
            </span>
          </label>

          {allowPeerVisibility && (
            <div className="p-4 rounded-2xl bg-stone-900/80 border border-amber-500/30 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-amber-300">
                  Colegas da turma ({currentClass?.name})
                </h3>
                <span className="text-xs text-emerald-300 font-semibold">
                  {visiblePeers.length} online
                </span>
              </div>
              {visiblePeers.length === 0 ? (
                <p className="text-xs text-stone-400">
                  Nenhum colega da sua turma ativou esta opção ainda.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {visiblePeers.map((peer) => {
                    const peerProfile = peerProfiles[peer.id] || {};
                    const peerDone = (studentProgress[peer.id] || []).length;
                    return (
                      <div
                        key={peer.id}
                        className="p-3 rounded-xl bg-stone-950/90 border border-amber-500/25 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-amber-100 truncate">
                            {peer.name}
                          </div>
                          <div className="text-[11px] text-amber-300/80">
                            Elemento: {peerProfile.element || 'Raízes'}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold shrink-0">
                          {peerDone} tópico(s)
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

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
    const elementConfigs = {
      Vento: {
        label: 'Vento',
        title: 'Espírito das Brisas',
        desc: 'Ágil e curioso, guia-se pelas correntes do céu.',
        ring: 'border-sky-300/70 shadow-sky-500/30',
        bg: 'from-sky-900/70 via-cyan-950/80 to-stone-950',
        accent: '#7dd3fc',
        accentDark: '#0284c7',
        badge: 'bg-sky-500/20 text-sky-200 border-sky-400/50',
      },
      Raízes: {
        label: 'Raízes',
        title: 'Guardião da Mata',
        desc: 'Firme e sábio, conecta o saber à terra viva.',
        ring: 'border-emerald-300/70 shadow-emerald-500/30',
        bg: 'from-emerald-900/70 via-green-950/80 to-stone-950',
        accent: '#6ee7b7',
        accentDark: '#059669',
        badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50',
      },
      Águas: {
        label: 'Águas',
        title: 'Navegador dos Rios',
        desc: 'Fluido e atento, descobre caminhos profundos.',
        ring: 'border-blue-300/70 shadow-blue-500/30',
        bg: 'from-blue-900/70 via-indigo-950/80 to-stone-950',
        accent: '#93c5fd',
        accentDark: '#2563eb',
        badge: 'bg-blue-500/20 text-blue-200 border-blue-400/50',
      },
      Fogo: {
        label: 'Fogo',
        title: 'Chama do Saber',
        desc: 'Corajoso e vibrante, ilumina os desafios.',
        ring: 'border-orange-300/70 shadow-orange-500/30',
        bg: 'from-orange-900/70 via-amber-950/80 to-stone-950',
        accent: '#fdba74',
        accentDark: '#ea580c',
        badge: 'bg-orange-500/20 text-orange-200 border-orange-400/50',
      },
    };

    const elements = ['Vento', 'Raízes', 'Águas', 'Fogo'];
    const activeCfg = elementConfigs[selectedElement] || elementConfigs['Raízes'];

    return (
      <div className="relative min-h-screen w-full flex items-center justify-center p-4">
        {renderFixedBackground()}
        <div className="relative z-10 w-full max-w-lg bg-stone-950/88 backdrop-blur-md border border-amber-500/40 rounded-3xl p-6 shadow-2xl text-amber-50 space-y-5">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-bold text-amber-300">Escolha seu Elemento</h2>
            <p className="text-xs sm:text-sm text-amber-100/75">
              Toque em um elemento para transformar seu avatar.
            </p>
          </div>

          <div
            className={`relative mx-auto w-full max-w-xs rounded-3xl bg-gradient-to-b ${activeCfg.bg} border-2 ${activeCfg.ring} shadow-2xl p-5 flex flex-col items-center gap-3 transition-all duration-300`}
          >
            <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-[0_10px_20px_rgba(0,0,0,0.65)]">
              <circle cx="90" cy="90" r="76" fill={activeCfg.accentDark} fillOpacity="0.22" stroke={activeCfg.accent} strokeWidth="2" strokeDasharray={selectedElement === 'Vento' ? '10 6' : 'none'} />

              {selectedElement === 'Vento' && (
                <g fill="none" stroke={activeCfg.accent} strokeWidth="3.5" strokeLinecap="round">
                  <path d="M22 86 C38 66, 52 72, 58 84" />
                  <path d="M18 100 C36 86, 50 92, 56 102" />
                  <path d="M158 86 C142 66, 128 72, 122 84" />
                  <path d="M162 100 C144 86, 130 92, 124 102" />
                  <path d="M90 22 C82 36, 84 46, 90 52 C96 46, 98 36, 90 22 Z" fill={activeCfg.accent} fillOpacity="0.85" />
                </g>
              )}

              {selectedElement === 'Raízes' && (
                <g>
                  <path d="M90 20 C76 34, 76 50, 90 56 C104 50, 104 34, 90 20 Z" fill="#34d399" />
                  <path d="M58 46 C44 40, 38 52, 52 64 C62 60, 64 52, 58 46 Z" fill="#10b981" />
                  <path d="M122 46 C136 40, 142 52, 128 64 C118 60, 116 52, 122 46 Z" fill="#10b981" />
                  <path d="M50 144 C44 156, 36 160, 30 162" stroke="#6ee7b7" strokeWidth="4" strokeLinecap="round" fill="none" />
                  <path d="M130 144 C136 156, 144 160, 150 162" stroke="#6ee7b7" strokeWidth="4" strokeLinecap="round" fill="none" />
                </g>
              )}

              {selectedElement === 'Águas' && (
                <g>
                  <path d="M90 18 C78 36, 74 44, 74 50 A16 16 0 0 0 106 50 C106 44, 102 36, 90 18 Z" fill="#60a5fa" stroke="#dbeafe" strokeWidth="2" />
                  <path d="M22 126 Q38 112 52 126 T82 126" stroke="#93c5fd" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                  <path d="M98 126 Q114 112 128 126 T158 126" stroke="#93c5fd" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                </g>
              )}

              {selectedElement === 'Fogo' && (
                <g>
                  <path d="M90 14 C72 34, 68 48, 76 58 C82 50, 86 44, 90 36 C94 44, 98 50, 104 58 C112 48, 108 34, 90 14 Z" fill="#fb923c" />
                  <path d="M54 68 C42 54, 46 42, 58 48 C58 56, 62 62, 62 68 Z" fill="#f97316" />
                  <path d="M126 68 C138 54, 134 42, 122 48 C122 56, 118 62, 118 68 Z" fill="#f97316" />
                  <circle cx="34" cy="78" r="4" fill="#fde047" />
                  <circle cx="146" cy="78" r="4" fill="#fde047" />
                </g>
              )}

              <path
                d="M48 156 C52 122, 68 112, 90 112 C112 112, 128 122, 132 156 Z"
                fill={activeCfg.accentDark}
                stroke={activeCfg.accent}
                strokeWidth="2.5"
              />
              <polygon points="90,124 98,136 90,148 82,136" fill={activeCfg.accent} />
              <circle cx="90" cy="84" r="30" fill="#c68b59" stroke={activeCfg.accent} strokeWidth="2.5" />
              <circle cx="79" cy="82" r="3.2" fill="#1c1917" />
              <circle cx="101" cy="82" r="3.2" fill="#1c1917" />
              <path
                d={selectedElement === 'Fogo' ? 'M80 96 Q90 104 100 96' : 'M81 95 Q90 102 99 95'}
                stroke="#1c1917"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
              />
              <path d="M62 72 Q90 64 118 72" stroke={activeCfg.accent} strokeWidth="4" fill="none" strokeLinecap="round" />
            </svg>

            <div className="text-center space-y-1">
              <span className={`inline-block px-3 py-0.5 rounded-full border text-xs font-bold ${activeCfg.badge}`}>
                {activeCfg.label} · {activeCfg.title}
              </span>
              <p className="text-xs text-stone-300 max-w-[240px]">
                {activeCfg.desc}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {elements.map((el) => {
              const cfg = elementConfigs[el];
              const isSelected = selectedElement === el;
              return (
                <button
                  type="button"
                  key={el}
                  onClick={() => {
                    setSelectedElement(el);
                    if (allowPeerVisibility && currentStudent?.id) {
                      savePeerProfileToCloud(currentStudent.id, allowPeerVisibility, el);
                    }
                  }}
                  className={`p-3.5 rounded-2xl border font-bold transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                    isSelected
                      ? 'bg-amber-500 text-stone-950 border-amber-300 shadow-lg scale-[1.02]'
                      : 'bg-stone-900/80 text-amber-100 border-amber-500/30 hover:border-amber-400'
                  }`}
                >
                  <span>{el}</span>
                  <span className={`text-[10px] font-medium ${isSelected ? 'text-stone-900' : 'text-stone-400'}`}>
                    {cfg.title}
                  </span>
                </button>
              );
            })}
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
      <div className="relative min-h-screen w-full p-4 sm:p-6 flex flex-col items-center">
        {renderFixedBackground()}
        <div className="relative z-10 w-full max-w-4xl space-y-6">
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
    const filteredTopics = topics.filter((topic) => {
      const unitOk = visibleUnits[topic.unit || 'Unidade I'] !== false;
      const classOk = !Array.isArray(topic.allowedClasses)
        ? true
        : topic.allowedClasses.includes(selectedClassId);
      return unitOk && classOk;
    });

    return (
      <div className="relative min-h-screen w-full p-4 sm:p-6 flex flex-col items-center">
        {renderFixedBackground()}
        <div className="relative z-10 w-full max-w-4xl bg-stone-950/88 backdrop-blur-md border border-amber-500/40 rounded-3xl p-5 sm:p-6 shadow-2xl text-amber-50 space-y-5">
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

          {filteredTopics.length === 0 ? (
            <div className="p-6 rounded-2xl bg-stone-900/80 border border-stone-800 text-center text-sm text-stone-400">
              Nenhum assunto disponibilizado pelo professor nesta matéria ainda.
            </div>
          ) : (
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
      <div className="relative min-h-screen w-full p-4 flex items-center justify-center">
        {renderFixedBackground()}
        <div className="relative z-10 w-full max-w-lg bg-stone-950/85 backdrop-blur-md border border-amber-500/40 rounded-3xl p-6 text-amber-50 space-y-4">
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
      <div className="relative min-h-screen w-full p-4 flex items-center justify-center">
        {renderFixedBackground()}
        <div className="relative z-10 w-full max-w-lg bg-stone-950/85 backdrop-blur-md border border-amber-500/40 rounded-3xl p-6 text-amber-50 space-y-4">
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
