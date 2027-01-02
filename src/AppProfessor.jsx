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
  ChevronDown,
  Users,
  Plus,
  Trash2,
  GraduationCap,
  LogOut,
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
// INICIALIZAÇÃO SEGURA DO FIREBASE
// =============================================================================
const appId =
  typeof __app_id !== 'undefined' ? __app_id : 'kwaab-edu-preview';

let firebaseApp = null;
let auth = null;
let db = null;

try {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    const firebaseConfig = JSON.parse(__firebase_config);
    firebaseApp = initializeApp(firebaseConfig);
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
  }
} catch (e) {
  console.warn('Firebase não inicializado (rodando em modo local):', e);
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
  const [subjects, setSubjects] = useState([]);
  const [studentProgress, setStudentProgress] = useState({});
  const [selectedClassId, setSelectedClassId] = useState('MAT-1A');

  const [newClassName, setNewClassName] = useState('');
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentCode, setNewStudentCode] = useState('');
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectSubtitle, setNewSubjectSubtitle] = useState('');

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
          className="w-full max-w-md bg-stone-950/85 backdrop-blur-md border border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 text-amber-50"
        >
          <div className="text-center space-y-2">
            <h2 className="text-xl font-bold text-amber-100 flex items-center justify-center gap-2">
              <GraduationCap className="w-5 h-5 text-amber-400" />
              Acesso Docente
            </h2>
            <p className="text-xs sm:text-sm text-amber-100/75">
              Para teste use <strong>1</strong>, <strong>PROF</strong> ou <strong>1234</strong>.
            </p>
          </div>
          <div className="space-y-2">
            <input
              type="password"
              value={profCode}
              onChange={(e) => setProfCode(e.target.value)}
              placeholder="Código docente"
              className="w-full px-4 py-3 rounded-xl bg-stone-900 border border-amber-500/40 text-amber-50 text-center text-lg tracking-widest focus:outline-none focus:border-amber-400"
            />
            {profError && <p className="text-xs text-rose-400 text-center">{profError}</p>}
          </div>
          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-stone-950 font-bold shadow-lg cursor-pointer"
          >
            Entrar no Painel
          </button>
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
              <div key={subj.id} className="p-4 rounded-2xl bg-stone-900 border border-amber-500/35 flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-bold text-amber-300">{subj.name}</h2>
                  <p className="text-xs text-stone-400">{subj.subtitle}</p>
                </div>
                <button type="button" onClick={() => handleRemoveSubjectFromClass(subj.id)} className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer">
                  <Trash2 className="w-4 h-4" />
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

  return null;
}
