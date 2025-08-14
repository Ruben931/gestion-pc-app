import { useState } from 'react';

const GestionPC = ({ pcs, setPcs }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPC, setSelectedPC] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isViewing, setIsViewing] = useState(false);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedPCs, setSelectedPCs] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [newPC, setNewPC] = useState({ 
    marque: '',
    modele: '',
    processeur: '',
    ram: '',
    stockage: '',
    prixInitial: '',
    image: '' 
  });
  const [etatFiltre, setEtatFiltre] = useState('Tous');
  const [showVenteModal, setShowVenteModal] = useState(false);
  const [pcAVendre, setPcAVendre] = useState(null);
  const [venteInfo, setVenteInfo] = useState({
    prixVente: '',
    dateVente: new Date().toISOString().split('T')[0]
  });
  const [expandedPCs, setExpandedPCs] = useState({});
  const [bilanGlobal, setBilanGlobal] = useState([]);

  const filteredPCs = pcs.filter(pc =>
    (etatFiltre === 'Tous' || pc.status === etatFiltre) &&
    (pc.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pc.ip.includes(searchTerm))
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedPC) return;

    const updatedPCs = pcs.map(pc =>
      pc.id === selectedPC.id
        ? {
            ...pc,
            nom: selectedPC.nom,
            marque: selectedPC.marque,
            modele: selectedPC.modele,
            processeur: selectedPC.processeur,
            ram: selectedPC.ram,
            prixAchat: selectedPC.prixAchat,
            prixVente: selectedPC.prixVente,
            dateAchat: selectedPC.dateAchat,
            status: selectedPC.status
          }
        : pc
    );

    setPcs(updatedPCs);
    setIsViewing(false);
    setSelectedPC(null);
  };

  const handleAddPC = (e) => {
    e.preventDefault();
    const newId = pcs.length > 0 ? Math.max(...pcs.map(pc => pc.id)) + 1 : 1;
    const pcToAdd = {
      id: newId,
      nom: newPC.nom,
      marque: newPC.marque,
      modele: newPC.modele,
      processeur: newPC.processeur,
      ram: newPC.ram,
      prixAchat: newPC.prixAchat,
      prixVente: newPC.prixVente,
      dateAchat: newPC.dateAchat,
      status: 'Maintenant',
      lastSeen: 'À l\'instant',
      commentaire: '',
      image: newPC.image || ''
    };
    setPcs([...pcs, pcToAdd]);
    setNewPC({
      nom: '',
      marque: '',
      modele: '',
      processeur: '',
      ram: '',
      prixAchat: '',
      prixVente: '',
      dateAchat: '',
      image: ''
    });
    setIsAdding(false);
    setIsViewing(false);
  };

  const handleStatusChange = (pcId, newStatus) => {
    const newPcs = pcs.map(pc => 
      pc.id === pcId 
        ? { ...pc, status: newStatus, lastSeen: newStatus === 'En ligne' ? 'À l\'instant' : pc.lastSeen }
        : pc
    );
    setPcs(newPcs);
    if (selectedPC && selectedPC.id === pcId) {
      const updated = newPcs.find(pc => pc.id === pcId);
      setSelectedPC(updated);
    }
  };

  // Gestion des champs prix et commentaire dans le modal
  const handleDetailChange = (field, value) => {
    if (!selectedPC) return;
    setPcs(pcs.map(pc =>
      pc.id === selectedPC.id ? { ...pc, [field]: value } : pc
    ));
    setSelectedPC({ ...selectedPC, [field]: value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setNewPC((prev) => ({ ...prev, image: ev.target.result }));
    };
    reader.readAsDataURL(file);
  };

  const toggleExpand = (pcId) => {
    setExpandedPCs(prev => ({
      ...prev,
      [pcId]: !prev[pcId]
    }));
  };

  const handleVentePC = (pcId) => {
    const pc = pcs.find(p => p.id === pcId);
            const piecesVendues = (pc.piecesMaintenance || []).filter(piece => piece.type === 'Utilisé');
    setBilanGlobal(prev => [...prev, ...piecesVendues]);
    setPcs(pcs.map(p =>
      p.id === pcId ? { ...p, status: 'Vendu' } : p
    ));
  };

  return (
    <div className="space-y-8">
      {/* En-tête avec recherche, tri et bouton d'ajout */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="relative w-full sm:w-72 group">
            <div className="absolute inset-0 bg-primary-500/10 rounded-xl blur-xl group-hover:bg-primary-500/20 transition-all duration-500" />
            <input
              type="text"
              placeholder="Rechercher un PC..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-dark-200/50 border border-primary-500/30 rounded-xl text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all relative z-10"
            />
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400/70 group-focus-within:text-primary-400 transition-colors duration-300" fill="none" viewBox="0 0 24 24">
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          {/* Menu déroulant de tri par état */}
          <div className="relative">
            <select
              value={etatFiltre}
              onChange={e => setEtatFiltre(e.target.value)}
              className="w-full sm:w-48 px-4 py-3 bg-dark-200/80 border border-primary-500/30 rounded-xl text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all font-semibold text-base appearance-none pr-10 shadow hover:shadow-glow group"
              style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'20\' height=\'20\' fill=\'none\' viewBox=\'0 0 24 24\'%3E%3Cpath d=\'M6 9l6 6 6-6\' stroke=\'%23b0b3b8\' stroke-width=\'2\' stroke-linecap=\'round\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center' }}
            >
              <option value="Tous" className="text-white">🔎 Tous</option>
              <option value="En ligne" className="text-green-400">🟢 En ligne</option>
              <option value="HS" className="text-red-400">🔴 HS</option>
              <option value="En maintenance" className="text-yellow-400">🟡 En maintenance</option>
              <option value="En vente" className="bg-dark-100 text-blue-400">En vente</option>
            </select>
            {/* Icône de flèche custom */}
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-primary-400">
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" stroke="#b0b3b8" strokeWidth="2" strokeLinecap="round"/></svg>
            </div>
          </div>
          <button
            onClick={() => {
              setIsSelectionMode(!isSelectionMode);
              if (!isSelectionMode) {
                setSelectedPCs([]);
              }
            }}
            className={`px-4 py-2 rounded-lg transition-colors ${
              isSelectionMode 
                ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30' 
                : 'bg-primary-500/20 text-primary-400 hover:bg-primary-500/30'
            }`}
          >
            {isSelectionMode ? 'Annuler la sélection' : 'Sélectionner'}
          </button>
          {isSelectionMode && selectedPCs.length > 0 && (
            <button
              onClick={() => setShowDeleteModal(true)}
              className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
            >
              Supprimer la sélection ({selectedPCs.length})
            </button>
          )}
        </div>
        <button
          onClick={() => {
            setIsAdding(true);
            setIsViewing(true);
          }}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3.5 bg-primary-500/20 hover:bg-primary-500/30 text-primary-400 rounded-xl transition-all duration-300 group hover:scale-105 hover:shadow-glow"
        >
          <svg className="w-5 h-5 transform transition-transform duration-300 group-hover:rotate-90" fill="none" viewBox="0 0 24 24">
            <path d="M12 4v16m8-8H4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="font-medium">Ajouter un PC</span>
        </button>
      </div>

      {/* Liste des PC */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        {filteredPCs.map((pc, idx) => {
          let borderColor = 'border-primary-500/30';
          let badgeColor = 'bg-gray-500/20 text-gray-300';
          let icon = null;
          if (pc.status === 'En ligne') {
            borderColor = 'border-green-500/40';
            badgeColor = 'bg-green-500/20 text-green-400';
            icon = (
              <svg className="w-5 h-5 text-green-400 mr-2" fill="none" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            );
          } else if (pc.status === 'HS') {
            borderColor = 'border-red-500/40';
            badgeColor = 'bg-red-500/20 text-red-400';
            icon = (
              <svg className="w-5 h-5 text-red-400 mr-2" fill="none" viewBox="0 0 24 24"><path d="M12 8v4m0 4h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/></svg>
            );
          } else if (pc.status === 'En maintenance') {
            borderColor = 'border-yellow-400/40';
            badgeColor = 'bg-yellow-500/20 text-yellow-400';
            icon = (
              <svg className="w-5 h-5 text-yellow-400 mr-2" fill="none" viewBox="0 0 24 24"><path d="M12 8v4m0 4h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/></svg>
            );
          }
          return (
            <div
              key={pc.id}
              onClick={() => {
                if (isSelectionMode) {
                  if (selectedPCs.includes(pc.id)) {
                    setSelectedPCs(selectedPCs.filter(id => id !== pc.id));
                  } else {
                    setSelectedPCs([...selectedPCs, pc.id]);
                  }
                } else {
                  const updatedPcs = pcs.map(item =>
                    item.id === pc.id ? { ...item, lastSeen: "À l'instant" } : item
                  );
                  setPcs(updatedPcs);
                  setSelectedPC({ ...pc, lastSeen: "À l'instant" });
                }
              }}
              className={`relative bg-dark-100/60 rounded-2xl ${borderColor} border-2 p-6 cursor-pointer transition-all duration-300 hover:scale-[1.03] hover:shadow-glow-xl group shadow-lg shadow-primary-500/10 animate-fade-in-down overflow-hidden`}
              style={{ animationDelay: `${idx * 0.07}s` }}
            >
              {isSelectionMode && (
                <div className="absolute top-4 left-4 z-10">
                  <input
                    type="checkbox"
                    checked={selectedPCs.includes(pc.id)}
                    onChange={(e) => {
                      e.stopPropagation();
                      if (e.target.checked) {
                        setSelectedPCs([...selectedPCs, pc.id]);
                      } else {
                        setSelectedPCs(selectedPCs.filter(id => id !== pc.id));
                      }
                    }}
                    className="w-5 h-5 rounded border-primary-500/30 bg-dark-200 text-primary-500 focus:ring-primary-500/20"
                  />
                </div>
              )}
              {/* Glow animé au survol */}
              <div className="absolute inset-0 pointer-events-none rounded-2xl group-hover:shadow-[0_0_40px_10px_rgba(59,130,246,0.15)] transition-all duration-500" />
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  {pc.image ? (
                    <img src={pc.image} alt="PC" className="w-24 h-24 object-cover rounded-xl border border-primary-500/30 mr-4" />
                  ) : (
                    <div className="w-24 h-24 rounded-xl bg-dark-200 border border-primary-500/20 flex items-center justify-center mr-4">
                      <svg className="w-12 h-12 text-primary-400" fill="none" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-white truncate">{pc.nom}</h3>
                    </div>
                    
                    {/* Affichage du bénéfice */}
                    {pc.prixInitial && pc.prixFinal && (
                      <div className="mt-2 mb-2">
                        {(() => {
                          const prixInitial = parseFloat(pc.prixInitial) || 0;
                          const prixFinal = parseFloat(pc.prixFinal) || 0;
                          const benefice = prixFinal - prixInitial;
                          const isBenefice = benefice > 0;
                          const isPerte = benefice < 0;
                          
                          return (
                            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold ${
                              isBenefice 
                                ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                                : isPerte 
                                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                                  : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                            }`}>
                              <span className="flex items-center gap-1">
                                {isBenefice && (
                                  <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24">
                                    <path d="M7 14l3-3 2 2 3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                  </svg>
                                )}
                                {isPerte && (
                                  <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24">
                                    <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                  </svg>
                                )}
                                {!isBenefice && !isPerte && (
                                  <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24">
                                    <path d="M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                                  </svg>
                                )}
                                Bénéfice:
                              </span>
                              <span className={`font-bold ${
                                isBenefice ? 'text-green-300' : isPerte ? 'text-red-300' : 'text-gray-300'
                              }`}>
                                {benefice > 0 ? '+' : ''}{benefice.toFixed(2)}€
                              </span>
                            </div>
                          );
                        })()}
                      </div>
                    )}
                    
                    <div className="mt-2 space-y-1 text-sm text-gray-400">
                      <p>Marque: {pc.marque || 'Non spécifiée'}</p>
                      <div className="relative">
                        <p className="truncate">Modèle: {pc.modele || 'Non spécifié'}</p>
                        <div className={`absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-dark-100 via-dark-100/90 via-dark-100/70 via-dark-100/40 to-transparent transition-opacity duration-300 ${expandedPCs[pc.id] ? 'opacity-0' : 'opacity-100'}`} />
                      </div>
                      <div className={`overflow-hidden transition-all duration-300 ${expandedPCs[pc.id] ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                        <div className="pt-2">
                          <p>Processeur: {pc.processeur || 'Non spécifié'}</p>
                          <p>RAM: {pc.ram ? `${pc.ram} GB` : 'Non spécifiée'}</p>
                          <p>Prix d'achat: {pc.prixAchat ? `${pc.prixAchat}€` : 'Non spécifié'}</p>
                          <p>Prix de vente: {pc.prixVente ? `${pc.prixVente}€` : 'Non spécifié'}</p>
                          <p>Date d'achat: {pc.dateAchat || 'Non spécifiée'}</p>
                          <p className="text-xs text-gray-500">Dernière vue: {pc.lastSeen}</p>
                        </div>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleExpand(pc.id);
                        }}
                        className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1"
                      >
                        {expandedPCs[pc.id] ? (
                          <>
                            <span>Moins</span>
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                            </svg>
                          </>
                        ) : (
                          <>
                            <span>Plus</span>
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
                <div className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide shadow ${badgeColor} transition-all duration-300`}>{pc.status}</div>
              </div>
              <div className="flex items-center justify-between text-sm text-gray-400 mt-2">
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  Dernière vue : {pc.lastSeen}
                </span>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPC(pc);
                    setIsViewing(true);
                  }}
                  className="p-1.5 hover:text-primary-400 hover:bg-primary-500/10 rounded-lg transition-all duration-300"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" stroke="currentColor" strokeWidth="2" />
                    <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setPcAVendre(pc);
                    setVenteInfo({
                      prixVente: '',
                      dateVente: new Date().toISOString().split('T')[0]
                    });
                    setShowVenteModal(true);
                  }}
                  className="px-3 py-1.5 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
                >
                  Vendre
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Effet de flou sur le fond */}
      {isViewing && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={() => setIsViewing(false)}
        />
      )}

      {/* Modal de détails */}
      {selectedPC && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="bg-dark-100/90 rounded-2xl border border-primary-500/20 p-6 w-full max-w-lg transform transition-all duration-300 scale-100 shadow-2xl shadow-primary-500/20 animate-scale-in z-10 relative max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6 sticky top-0 bg-dark-100/90 py-2">
              <div>
                <h2 className="text-2xl font-bold text-white">{selectedPC.nom}</h2>
              </div>
              <button
                onClick={() => {
                  setSelectedPC(null);
                  setIsViewing(false);
                }}
                className="p-2 hover:bg-dark-200/50 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24">
                  <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-dark-200/50 rounded-xl hover:bg-dark-200/70 transition-colors duration-300">
                  <div className="text-sm text-gray-400 mb-2">Statut</div>
                  <select
                    value={selectedPC.status}
                    onChange={(e) => handleStatusChange(selectedPC.id, e.target.value)}
                    className="w-full bg-dark-100/50 border border-primary-500/30 rounded-lg px-3 py-2 text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                  >
                    <option value="En ligne" className="bg-dark-100 text-green-400">En ligne</option>
                    <option value="HS" className="bg-dark-100 text-red-400">HS</option>
                    <option value="En maintenance" className="bg-dark-100 text-yellow-400">En maintenance</option>
                    <option value="En vente" className="bg-dark-100 text-blue-400">En vente</option>
                  </select>
                </div>
                <div className="p-4 bg-dark-200/50 rounded-xl hover:bg-dark-200/70 transition-colors duration-300">
                  <div className="text-sm text-gray-400 mb-2">Dernière vue</div>
                  <div className="text-white font-medium flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    {selectedPC.lastSeen}
                  </div>
                </div>
              </div>
              {/* Champs prix et bénéfice */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Prix initial (€)</label>
                  <input
                    type="number"
                    min="0"
                    value={selectedPC.prixInitial || ''}
                    onChange={e => handleDetailChange('prixInitial', e.target.value)}
                    className="w-full px-3 py-2 bg-dark-200/50 border border-primary-500/30 rounded-lg text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Prix final (€)</label>
                  <input
                    type="number"
                    min="0"
                    value={selectedPC.prixFinal || ''}
                    onChange={e => handleDetailChange('prixFinal', e.target.value)}
                    className="w-full px-3 py-2 bg-dark-200/50 border border-primary-500/30 rounded-lg text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                    placeholder="0"
                  />
                </div>
              </div>
              {/* Affichage du bénéfice */}
              <div className="p-4 bg-dark-200/50 rounded-xl mt-2">
                <div className="text-sm text-gray-400 mb-1">Bénéfice</div>
                {selectedPC.prixInitial && selectedPC.prixFinal ? (
                  (() => {
                    const prixInitial = parseFloat(selectedPC.prixInitial) || 0;
                    const prixFinal = parseFloat(selectedPC.prixFinal) || 0;
                    const benefice = prixFinal - prixInitial;
                    const isBenefice = benefice > 0;
                    const isPerte = benefice < 0;
                    
                    return (
                      <div className={`text-lg font-bold ${
                        isBenefice ? 'text-green-400' : isPerte ? 'text-red-400' : 'text-gray-400'
                      }`}>
                        {benefice > 0 ? '+' : ''}{benefice.toFixed(2)} €
                        <span className={`ml-2 text-sm ${
                          isBenefice ? 'text-green-500' : isPerte ? 'text-red-500' : 'text-gray-500'
                        }`}>
                          ({isBenefice ? 'Gain' : isPerte ? 'Perte' : 'Équilibre'})
                        </span>
                      </div>
                    );
                  })()
                ) : (
                  <div className="text-lg font-bold text-gray-400">--</div>
                )}
              </div>
              {/* Zone de commentaire */}
              <div className="mt-2">
                <label className="block text-sm text-gray-400 mb-1">Commentaire</label>
                <textarea
                  value={selectedPC.commentaire || ''}
                  onChange={e => handleDetailChange('commentaire', e.target.value)}
                  className="w-full px-3 py-2 bg-dark-200/50 border border-primary-500/30 rounded-lg text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all min-h-[60px]"
                  placeholder="Ajouter un commentaire..."
                />
              </div>
              {/* Zone d'image */}
              <div className="mt-4">
                <label className="block text-sm text-gray-400 mb-2">Image du PC</label>
                <div className="flex items-center gap-4">
                  {selectedPC.image ? (
                    <img src={selectedPC.image} alt="PC" className="w-24 h-24 object-cover rounded-xl border border-primary-500/30" />
                  ) : (
                    <div className="w-24 h-24 rounded-xl bg-dark-200 border border-primary-500/20 flex items-center justify-center">
                      <svg className="w-8 h-8 text-primary-400" fill="none" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </div>
                  )}
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            handleDetailChange('image', ev.target.result);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="w-full px-4 py-2 bg-dark-200/50 border border-primary-500/30 rounded-xl text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-primary-500/20 file:text-primary-400 hover:file:bg-primary-500/30 transition-all cursor-pointer"
                    />
                    {selectedPC.image && (
                      <button
                        onClick={() => handleDetailChange('image', '')}
                        className="mt-2 text-sm text-red-400 hover:text-red-300 transition-colors"
                      >
                        Supprimer l'image
                      </button>
                    )}
                  </div>
                </div>
              </div>
              {selectedPC.historiqueVente && selectedPC.historiqueVente.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-lg font-bold text-primary-400 mb-2">Historique des ventes</h3>
                  <ul className="space-y-2">
                    {selectedPC.historiqueVente.map((vente, idx) => (
                      <li key={idx} className="bg-dark-200/50 rounded-xl p-3 flex flex-col md:flex-row md:items-center md:justify-between">
                        <span>Date de vente : <span className="text-white font-bold">{vente.dateVente}</span></span>
                        <span>Prix d'achat : <span className="text-white">{vente.prixAchat} €</span></span>
                        <span>Prix de vente : <span className="text-white">{vente.prixVente} €</span></span>
                        <span>Bénéfice : <span className="text-green-400 font-bold">{vente.benefice} €</span></span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal d'ajout */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="bg-dark-100/90 rounded-2xl border border-primary-500/20 p-6 w-full max-w-lg transform transition-all duration-300 scale-100 shadow-2xl shadow-primary-500/20 animate-scale-in z-10 relative max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6 sticky top-0 bg-dark-100/90 py-2">
              <h2 className="text-2xl font-bold text-white">Ajouter un PC</h2>
              <button
                onClick={() => {
                  setIsAdding(false);
                  setIsViewing(false);
                  setNewPC({
                    nom: '',
                    marque: '',
                    modele: '',
                    processeur: '',
                    ram: '',
                    prixAchat: '',
                    prixVente: '',
                    dateAchat: '',
                    image: ''
                  });
                }}
                className="p-2 hover:bg-dark-200/50 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24">
                  <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleAddPC} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Nom</label>
                  <input
                    type="text"
                    value={newPC.nom}
                    onChange={(e) => setNewPC({...newPC, nom: e.target.value})}
                    className="w-full bg-dark-200 border border-primary-500/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
                    placeholder="Nom"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Marque</label>
                  <input
                    type="text"
                    value={newPC.marque}
                    onChange={(e) => setNewPC({...newPC, marque: e.target.value})}
                    className="w-full bg-dark-200 border border-primary-500/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
                    placeholder="Marque"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Modèle</label>
                  <input
                    type="text"
                    value={newPC.modele}
                    onChange={(e) => setNewPC({...newPC, modele: e.target.value})}
                    className="w-full bg-dark-200 border border-primary-500/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
                    placeholder="Modèle"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Processeur</label>
                  <input
                    type="text"
                    value={newPC.processeur}
                    onChange={(e) => setNewPC({...newPC, processeur: e.target.value})}
                    className="w-full bg-dark-200 border border-primary-500/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
                    placeholder="Processeur"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">RAM (GB)</label>
                  <input
                    type="number"
                    value={newPC.ram}
                    onChange={(e) => setNewPC({...newPC, ram: e.target.value})}
                    className="w-full bg-dark-200 border border-primary-500/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
                    placeholder="RAM"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Prix d'achat (€)</label>
                  <input
                    type="number"
                    value={newPC.prixAchat}
                    onChange={(e) => setNewPC({...newPC, prixAchat: e.target.value})}
                    className="w-full bg-dark-200 border border-primary-500/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
                    placeholder="Prix d'achat"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Prix de vente (€)</label>
                  <input
                    type="number"
                    value={newPC.prixVente}
                    onChange={(e) => setNewPC({...newPC, prixVente: e.target.value})}
                    className="w-full bg-dark-200 border border-primary-500/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
                    placeholder="Prix de vente"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Date d'achat</label>
                  <input
                    type="date"
                    value={newPC.dateAchat}
                    onChange={(e) => setNewPC({...newPC, dateAchat: e.target.value})}
                    className="w-full bg-dark-200 border border-primary-500/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Image du PC</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full px-4 py-2 bg-dark-200/50 border border-primary-500/30 rounded-xl text-white 
                    file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm 
                    file:bg-primary-500/20 file:text-primary-400 hover:file:bg-primary-500/30 
                    transition-all cursor-pointer"
                  />
                  {newPC.image && (
                    <img src={newPC.image} alt="Aperçu" className="mt-2 w-20 h-20 object-cover rounded-xl border border-primary-500/30" />
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsAdding(false);
                    setIsViewing(false);
                    setNewPC({
                      nom: '',
                      marque: '',
                      modele: '',
                      processeur: '',
                      ram: '',
                      prixAchat: '',
                      prixVente: '',
                      dateAchat: '',
                      image: ''
                    });
                  }}
                  className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-500/20 text-primary-400 rounded-lg hover:bg-primary-500/30 transition-colors"
                >
                  Ajouter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showVenteModal && pcAVendre && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-dark-100 rounded-2xl border border-primary-500/30 p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-primary-400 mb-4">Vendre le PC : {pcAVendre.nom}</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Prix de vente</label>
                <input
                  type="number"
                  value={venteInfo.prixVente}
                  onChange={(e) => setVenteInfo({...venteInfo, prixVente: e.target.value})}
                  className="w-full bg-dark-200 border border-primary-500/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
                  placeholder="Prix de vente en €"
                />
              </div>
              
              <div>
                <label className="block text-sm text-gray-400 mb-1">Date de vente</label>
                <input
                  type="date"
                  value={venteInfo.dateVente}
                  onChange={(e) => setVenteInfo({...venteInfo, dateVente: e.target.value})}
                  className="w-full bg-dark-200 border border-primary-500/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowVenteModal(false)}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  const benefice = Number(venteInfo.prixVente) - Number(pcAVendre.prixInitial);
                  const updatedPC = {
                    ...pcAVendre,
                    status: 'Vendu',
                    historiqueVente: [{
                      dateVente: venteInfo.dateVente,
                      prixVente: Number(venteInfo.prixVente),
                      prixAchat: Number(pcAVendre.prixInitial),
                      benefice: benefice
                    }]
                  };
                  
                  const updatedPCs = pcs.map(p => p.id === pcAVendre.id ? updatedPC : p);
                  setPcs(updatedPCs);
                  setShowVenteModal(false);
                }}
                className="px-4 py-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors"
              >
                Confirmer la vente
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de suppression */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-dark-100 rounded-2xl border border-primary-500/30 p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-red-400 mb-4">Supprimer les PC sélectionnés</h3>
            <p className="text-gray-400 mb-6">
              Êtes-vous sûr de vouloir supprimer {selectedPCs.length} PC{selectedPCs.length > 1 ? 's' : ''} ? 
              Cette action est irréversible.
            </p>
            
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedPCs([]);
                  setIsSelectionMode(false);
                }}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  const updatedPCs = pcs.filter(p => !selectedPCs.includes(p.id));
                  setPcs(updatedPCs);
                  setShowDeleteModal(false);
                  setSelectedPCs([]);
                  setIsSelectionMode(false);
                }}
                className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
              >
                Confirmer la suppression
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionPC; 