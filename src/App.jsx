 import './theme-dark.css';
import './mobile.css';
import GestionPC from './GestionPC';
import Intervention from './Intervention';
import { useState, useEffect } from 'react';
import React from 'react';
import pcLogo from './assets/pc-logo.png';
import Stock from './Stock';
import BilanGlobal from './BilanGlobal';
import Devis from './Devis';
import Documentation from './Documentation';

const onglets = [
  { cle: 'pc', label: 'PC', icon: (
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="12" rx="2" stroke="#b0b3b8" strokeWidth="2"/><path d="M8 21h8" stroke="#b0b3b8" strokeWidth="2" strokeLinecap="round"/></svg>
  ) },
  { cle: 'intervention', label: 'Intervention', icon: (
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="#b0b3b8" strokeWidth="2"/><path d="M12 8v4l3 3" stroke="#b0b3b8" strokeWidth="2" strokeLinecap="round"/></svg>
  ) },
  { cle: 'docs', label: 'Documentations', icon: (
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2" stroke="#b0b3b8" strokeWidth="2"/><path d="M8 4v16" stroke="#b0b3b8" strokeWidth="2"/></svg>
  ) },
  { cle: 'stock', label: 'Stock', icon: (
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2" stroke="#b0b3b8" strokeWidth="2"/><path d="M16 3v4M8 3v4" stroke="#b0b3b8" strokeWidth="2"/></svg>
  ) },
  { cle: 'devis', label: 'Devis', icon: (
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2" stroke="#b0b3b8" strokeWidth="2"/><path d="M8 8h8M8 12h8M8 16h4" stroke="#b0b3b8" strokeWidth="2"/></svg>
  ) },
  { cle: 'bilan', label: 'Bilan global', icon: (
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2" stroke="#b0b3b8" strokeWidth="2"/><path d="M8 4v16" stroke="#b0b3b8" strokeWidth="2"/></svg>
  ) },
];

const categoriesComposants = [
  'Batterie',
  'RAM',
  'Résistance',
  'IC',
  'Autre',
];

const initialStock = [
  { id: 1, nom: 'Batterie 18650', type: 'Batterie', quantite: 12, reference: 'BAT-18650', commentaire: 'Pour PC portables Lenovo', prix: 12.99 },
  { id: 2, nom: 'RAM 8Go DDR4', type: 'RAM', quantite: 7, reference: 'RAM-8G-DDR4', commentaire: 'Compatible Dell/HP', prix: 24.50 },
  { id: 3, nom: 'Résistance 10kΩ', type: 'Résistance', quantite: 200, reference: 'RES-10K', commentaire: '', prix: 0.15 },
  { id: 4, nom: 'IC LM358', type: 'IC', quantite: 35, reference: 'IC-LM358', commentaire: 'Double ampli op', prix: 1.99 },
];

const initialPCs = [
  { id: 1, nom: 'PC-001', status: 'En ligne', lastSeen: '2 min', ip: '192.168.1.101', prixInitial: '', prixFinal: '', commentaire: '' },
  { id: 2, nom: 'PC-002', status: 'HS', lastSeen: '1h', ip: '192.168.1.102', prixInitial: '', prixFinal: '', commentaire: '' },
  { id: 3, nom: 'PC-003', status: 'En ligne', lastSeen: '5 min', ip: '192.168.1.103', prixInitial: '', prixFinal: '', commentaire: '' },
  { id: 4, nom: 'PC-004', status: 'En maintenance', lastSeen: '2h', ip: '192.168.1.104', prixInitial: '', prixFinal: '', commentaire: '' },
];

function App() {
  const [onglet, setOnglet] = useState('pc');
  const [deco, setDeco] = useState(false);
  const [isAuth, setIsAuth] = useState(false);
  const [login, setLogin] = useState({ nom: '', mdp: '' });
  const [err, setErr] = useState('');
  const [particles, setParticles] = useState([]);
  
  // Récupération des données sauvegardées depuis localStorage
  const [pcs, setPcs] = useState(() => {
    const saved = localStorage.getItem('lernReact_pcs');
    return saved ? JSON.parse(saved) : initialPCs;
  });
  
  const [stock, setStock] = useState(() => {
    const saved = localStorage.getItem('lernReact_stock');
    return saved ? JSON.parse(saved) : initialStock;
  });
  
  const [devis, setDevis] = useState(() => {
    const saved = localStorage.getItem('lernReact_devis');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [documentations, setDocumentations] = useState(() => {
    const saved = localStorage.getItem('lernReact_documentations');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Génération des particules
  useEffect(() => {
    const newParticles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 1,
      duration: Math.random() * 10 + 5,
      delay: Math.random() * 5,
    }));
    setParticles(newParticles);
  }, []);

  // Sauvegarde automatique des données dans localStorage
  useEffect(() => {
    localStorage.setItem('lernReact_pcs', JSON.stringify(pcs));
  }, [pcs]);

  useEffect(() => {
    localStorage.setItem('lernReact_stock', JSON.stringify(stock));
  }, [stock]);

  useEffect(() => {
    localStorage.setItem('lernReact_devis', JSON.stringify(devis));
  }, [devis]);

  useEffect(() => {
    localStorage.setItem('lernReact_documentations', JSON.stringify(documentations));
  }, [documentations]);

  // Connexion
  if (!isAuth) {
    return (
      <div className="min-h-screen w-screen flex items-center justify-center bg-gradient-to-br from-dark-300 via-dark-200 to-dark-100 relative overflow-hidden">
        {/* Effets de fond animés */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_40%,rgba(14,165,233,0.15),transparent_70%)] animate-pulse-slow" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_40%_60%,rgba(14,165,233,0.1),transparent_70%)] animate-pulse-slow [animation-delay:1.5s]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(14,165,233,0.08),transparent_70%)] animate-pulse-slow [animation-delay:3s]" />
        
        {/* Grille de fond animée */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(14,165,233,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(14,165,233,0.05)_1px,transparent_1px)] bg-[size:20px_20px] [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black_70%)]" />
        
        {/* Particules animées */}
        <div className="absolute inset-0 overflow-hidden">
          {particles.map(particle => (
            <div
              key={particle.id}
              className="absolute w-1 h-1 bg-primary-400/30 rounded-full animate-float"
              style={{
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                animationDuration: `${particle.duration}s`,
                animationDelay: `${particle.delay}s`
              }}
            />
          ))}
        </div>
        
        <form onSubmit={e => {
          e.preventDefault();
          if (login.nom === 'Arnaud' && login.mdp === '1234') {
            setIsAuth(true); setErr(''); setLogin({ nom: '', mdp: '' });
          } else {
            setErr('Nom ou mot de passe incorrect');
          }
        }} className="w-full max-w-md mx-4 p-6 lg:p-8 bg-dark-100/80 rounded-2xl border border-primary-500/20 shadow-2xl relative z-10 transform hover:scale-[1.02] transition-transform duration-300 animate-scale-in">
          {/* Logo et titre avec animation */}
          <div className="flex flex-col items-center mb-8 relative">
            <div className="absolute -inset-4 bg-primary-500/30 rounded-full blur-2xl animate-pulse-slow" />
            <img src={pcLogo} alt="Logo" className="w-24 mb-4 filter drop-shadow-lg relative z-10 animate-bounce-slow bg-dark-100 p-2 rounded-full" />
            <div className="text-primary-400 font-semibold tracking-wide mb-2 relative z-10 animate-fade-in">Arnaud Coustillet</div>
            <h1 className="text-3xl font-bold text-white tracking-tight relative z-10 animate-slide-up">Connexion</h1>
          </div>

          {/* Champs de formulaire avec effets */}
          <div className="space-y-4 relative z-10">
            <div className="relative group animate-slide-up [animation-delay:0.1s]">
              <div className="absolute inset-0 bg-primary-500/5 rounded-xl blur-xl group-focus-within:bg-primary-500/10 transition-colors duration-300" />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-400/70 group-focus-within:text-primary-400 transition-colors">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2"/><path d="M4 20c0-2.2 3.6-4 8-4s8 1.8 8 4" stroke="currentColor" strokeWidth="2"/></svg>
              </span>
              <input 
                autoFocus 
                placeholder="Nom d'utilisateur" 
                value={login.nom} 
                onChange={e=>setLogin({...login,nom:e.target.value})} 
                className="w-full pl-12 pr-4 py-3 bg-dark-200/50 border border-primary-500/30 rounded-xl text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all group-hover:border-primary-500/50 relative z-10"
              />
            </div>
            <div className="relative group animate-slide-up [animation-delay:0.2s]">
              <div className="absolute inset-0 bg-primary-500/5 rounded-xl blur-xl group-focus-within:bg-primary-500/10 transition-colors duration-300" />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-400/70 group-focus-within:text-primary-400 transition-colors">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="9" rx="2" stroke="currentColor" strokeWidth="2"/><path d="M12 15v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </span>
              <input 
                type="password" 
                placeholder="Mot de passe" 
                value={login.mdp} 
                onChange={e=>setLogin({...login,mdp:e.target.value})} 
                className="w-full pl-12 pr-4 py-3 bg-dark-200/50 border border-primary-500/30 rounded-xl text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all group-hover:border-primary-500/50 relative z-10"
              />
            </div>
          </div>

          {/* Message d'erreur avec animation */}
          {err && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-center text-sm font-medium animate-shake">
              {err}
            </div>
          )}

          {/* Bouton de connexion avec effet de lueur */}
          <button 
            type="submit" 
            className="w-full mt-6 py-3 px-4 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white font-semibold rounded-xl shadow-lg shadow-primary-500/20 hover:shadow-primary-500/30 transition-all duration-300 relative group overflow-hidden animate-slide-up [animation-delay:0.3s]"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
            <span className="relative">Se connecter</span>
          </button>
        </form>
      </div>
    );
  }

  if (deco) {
    return (
      <div className="min-h-screen w-screen flex items-center justify-center bg-gradient-to-br from-dark-300 via-dark-200 to-dark-100 relative overflow-hidden">
        <div className="text-4xl font-bold text-red-400 mb-6 animate-fade-in">Vous êtes déconnecté</div>
        <button 
          onClick={() => { setDeco(false); setIsAuth(false); }}
          className="px-8 py-3 bg-primary-500/20 hover:bg-primary-500/30 text-primary-400 rounded-xl transition-all duration-300 font-medium animate-slide-up"
        >
          Se reconnecter
        </button>
      </div>
    );
  }

  let contenu = null;
  if (onglet === 'pc') contenu = <GestionPC pcs={pcs} setPcs={setPcs} />;
  else if (onglet === 'intervention') contenu = <Intervention pcs={pcs} setPcs={setPcs} stock={stock} setStock={setStock} />;
  else if (onglet === 'docs') contenu = <Documentation documentations={documentations} setDocumentations={setDocumentations} />;
  else if (onglet === 'stock') contenu = <Stock stock={stock} setStock={setStock} categories={categoriesComposants} />;
  else if (onglet === 'devis') contenu = <Devis devis={devis} setDevis={setDevis} />;
  else if (onglet === 'bilan') contenu = <BilanGlobal pcs={pcs} stock={stock} />;
  else contenu = <div className="p-10 text-gray-400 animate-fade-in">Fonctionnalité à venir…</div>;

  return (
    <div className="min-h-screen flex flex-col">
      <div className="min-h-screen w-screen bg-gradient-to-br from-dark-300 via-dark-200 to-dark-100 relative overflow-hidden">
        {/* Effets de fond animés */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_40%,rgba(14,165,233,0.15),transparent_70%)] animate-pulse-slow" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_40%_60%,rgba(14,165,233,0.1),transparent_70%)] animate-pulse-slow [animation-delay:1.5s]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(14,165,233,0.08),transparent_70%)] animate-pulse-slow [animation-delay:3s]" />
        
        {/* Grille de fond animée */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(14,165,233,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(14,165,233,0.05)_1px,transparent_1px)] bg-[size:20px_20px] [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black_70%)]" />
        
        {/* Particules animées */}
        <div className="absolute inset-0 overflow-hidden">
          {particles.map(particle => (
            <div
              key={particle.id}
              className="absolute w-1 h-1 bg-primary-400/30 rounded-full animate-float"
              style={{
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                animationDuration: `${particle.duration}s`,
                animationDelay: `${particle.delay}s`
              }}
            />
          ))}
        </div>

        {/* Sidebar avec effet de verre */}
        <aside className={`fixed top-0 left-0 h-screen w-72 lg:w-80 xl:w-72 bg-dark-100/80 border-r border-primary-500/20 p-4 lg:p-8 flex flex-col z-10 transform transition-transform duration-300 hover:translate-x-1 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}>
          <div className="flex flex-col items-center mb-8 relative group">
            <div className="absolute -inset-4 bg-primary-500/30 rounded-full blur-2xl animate-pulse-slow group-hover:bg-primary-500/40 transition-colors duration-300" />
            <img src={pcLogo} alt="Logo" className="w-32 mb-4 filter drop-shadow-lg relative z-10 transform transition-transform duration-300 group-hover:scale-105 bg-dark-100 p-2 rounded-full" />
            <div className="text-primary-400 font-semibold tracking-wide relative z-10">Arnaud Coustillet</div>
          </div>

          <nav className="flex flex-col gap-2 relative z-10">
            {onglets.map((o, index) => (
              <a
                key={o.cle}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group animate-slide-up [animation-delay:${index * 0.1}s] ${
                  onglet === o.cle 
                    ? 'bg-primary-500/20 text-primary-400 shadow-lg shadow-primary-500/10' 
                    : 'text-gray-400 hover:bg-dark-200/50 hover:text-white'
                }`}
                href="#"
                onClick={e => { e.preventDefault(); setOnglet(o.cle); }}
              >
                <span className="flex items-center transform transition-transform duration-300 group-hover:scale-110">
                  {o.icon}
                </span>
                <span className="font-medium">{o.label}</span>
                {onglet === o.cle && (
                  <span className="ml-auto w-1.5 h-1.5 bg-primary-400 rounded-full animate-pulse" />
                )}
              </a>
            ))}
          </nav>

          <div className="flex-1" />
          
          <button 
            onClick={() => setDeco(true)}
            className="flex items-center gap-2 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-all duration-300 group animate-slide-up [animation-delay:0.6s]"
          >
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" className="transform transition-transform duration-300 group-hover:rotate-180">
              <path d="M16 17l-4 4m0 0l-4-4m4 4V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="font-medium">Déconnexion</span>
          </button>
        </aside>

        {/* Bouton hamburger pour mobile */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="fixed top-4 left-4 lg:hidden z-20 p-2 bg-dark-100/80 border border-primary-500/30 rounded-lg text-primary-400 hover:bg-primary-500/20 transition-all"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Overlay pour fermer la sidebar sur mobile */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-10 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Contenu principal avec animation de transition */}
        <div className="ml-0 lg:ml-72 p-4 lg:p-8 relative z-10">
          <main className="w-full transform transition-all duration-300 hover:scale-[1.01] animate-fade-in">
            <div className="bg-dark-100/80 rounded-2xl border border-primary-500/20 p-4 lg:p-8 shadow-xl">
              {contenu}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
