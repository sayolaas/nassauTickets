import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Totem from './telas/Totem.jsx';
import Painel from './telas/Painel.jsx';
import Atendente from './telas/Atendente.jsx';
import './estilos/estilo.css';

// Navegação simples pelo final do endereço: #totem, #painel ou #atendente
const TELAS = { '#totem': Totem, '#painel': Painel, '#atendente': Atendente };

function App() {
  const [rota, setRota] = useState(window.location.hash);

  useEffect(() => {
    const aoMudar = () => setRota(window.location.hash);
    window.addEventListener('hashchange', aoMudar);
    return () => window.removeEventListener('hashchange', aoMudar);
  }, []);

  const Tela = TELAS[rota] ?? Totem;
  return <main><Tela /></main>;
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
