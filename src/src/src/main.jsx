import React from 'react';
import ReactDOM from 'react-dom/client';
import AppAluno from './AppAluno.jsx';
import AppProfessor from './AppProfessor.jsx';

const isProfessor = import.meta.env.VITE_MODO === 'professor';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isProfessor ? <AppProfessor /> : <AppAluno />}
  </React.StrictMode>
);
