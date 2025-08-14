import React, { useState } from 'react';

const Intervention = ({ pcs, setPcs, stock, setStock }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [pieceSearch, setPieceSearch] = useState({}); // { [pc.id]: '' }
  const [pieceQuantities, setPieceQuantities] = useState({}); // { [pcId]: { [pieceId]: quantite } }
  const pcsIntervention = pcs.filter(pc =>
    pc.status === 'En maintenance' && (
      pc.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pc.ip.includes(searchTerm)
    )
  );

  // Ajoute la catégorie d'origine si elle n'existe pas déjà
  React.useEffect(() => {
    setStock(stock.map(piece =>
      piece.categorieInitiale ? piece : { ...piece, categorieInitiale: piece.type }
    ));
    // eslint-disable-next-line
  }, []);

  const handleStatusChange = (pcId, newStatus) => {
    const newPcs = pcs.map(pc =>
      pc.id === pcId
        ? { ...pc, status: newStatus, lastSeen: newStatus === 'En ligne' ? 'À l\'instant' : pc.lastSeen }
        : pc
    );
    setPcs(newPcs);
  };

  const handleDetailChange = (pcId, field, value) => {
    setPcs(pcs.map(pc =>
      pc.id === pcId ? { ...pc, [field]: value } : pc
    ));
  };

  const handlePiecesChange = (pcId, selectedPieces) => {
    // On construit la nouvelle liste de PCs avec la sélection à jour
    const newPcs = pcs.map(pc =>
      pc.id === pcId ? { ...pc, piecesMaintenance: selectedPieces } : pc
    );
    setPcs(newPcs);

    // Trouver toutes les pièces sélectionnées pour tous les PC (version à jour)
    const allSelected = newPcs
      .filter(pc => pc.piecesMaintenance && pc.piecesMaintenance.length > 0)
      .flatMap(pc => pc.piecesMaintenance);

    // Calculer la quantité totale utilisée pour chaque pièce
    const quantitesUtilisees = {};
    allSelected.forEach(sel => {
      quantitesUtilisees[sel.id] = (quantitesUtilisees[sel.id] || 0) + (sel.quantite || 1);
    });

          // Mise à jour du stock : quantité utilisée et disponible, type = 'Pièce maintenance' si utilisée
      const updatedStock = stock.map(piece => {
        const quantiteTotale = piece.quantiteTotale !== undefined ? piece.quantiteTotale : piece.quantite;
        const quantiteUtilisee = quantitesUtilisees[piece.id] || 0;
        const quantiteDisponible = quantiteTotale - quantiteUtilisee;
        // On mémorise la catégorie d'origine si besoin
        const categorieInitiale = piece.categorieInitiale || piece.type;
        let type = piece.type;
        if (quantiteUtilisee > 0) {
          type = 'Pièce maintenance';
        } else if (piece.type === 'Pièce maintenance') {
          type = categorieInitiale;
        }
        return { ...piece, quantiteTotale, quantite: quantiteDisponible, quantiteUtilisee, type, categorieInitiale };
      });
    setStock(updatedStock);

    // Calculer le prix de base du PC (hors pièces)
    const pc = pcs.find(pc => pc.id === pcId);
    let basePrice = pc && pc._basePrice !== undefined ? pc._basePrice : (pc && pc.prixInitial ? Number(pc.prixInitial) : 0);
    // Si c'est la première fois, on mémorise le prix de base
    if (pc && pc._basePrice === undefined) {
      basePrice = pc.prixInitial ? Number(pc.prixInitial) : 0;
      newPcs.forEach(p => { if (p.id === pcId) p._basePrice = basePrice; });
    }

    // Calculer le prix total des pièces sélectionnées
    const selectedPiecesFull = selectedPieces.map(sel => {
      const piece = updatedStock.find(p => p.id === sel.id);
      return piece ? { ...piece, quantite: sel.quantite } : null;
    }).filter(Boolean);
    const totalPiecesPrice = selectedPiecesFull.reduce((sum, piece) => sum + (piece.prix || 0) * (piece.quantite || 1), 0);

    // Mettre à jour le prix initial du PC : base + pièces sélectionnées
    const finalPcs = newPcs.map(pc => {
      if (pc.id === pcId) {
        return { ...pc, prixInitial: (basePrice + totalPiecesPrice).toString(), _basePrice: basePrice };
      }
      return pc;
    });
    setPcs(finalPcs);
  };

  const handleAddPiece = (pcId, pieceId) => {
    const pc = pcs.find(p => p.id === pcId);
    const current = pc.piecesMaintenance || [];
    // Récupérer la quantité saisie, par défaut 1
    const quantite = (pieceQuantities[pcId] && pieceQuantities[pcId][pieceId]) ? Number(pieceQuantities[pcId][pieceId]) : 1;
    // Vérifier si la pièce existe déjà
    if (!current.some(sel => sel.id === pieceId)) {
      const newPieces = [...current, { id: pieceId, quantite }];
      handlePiecesChange(pcId, newPieces);
    }
    setPieceSearch(s => ({ ...s, [pcId]: '' }));
    setPieceQuantities(q => ({ ...q, [pcId]: { ...q[pcId], [pieceId]: 1 } })); // reset à 1
  };

  const handleRemovePiece = (pcId, pieceId) => {
    const pc = pcs.find(p => p.id === pcId);
    const current = pc.piecesMaintenance || [];
    const newPieces = current.filter(sel => sel.id !== pieceId);
    handlePiecesChange(pcId, newPieces);
  };

  const handleQuantityChange = (pcId, pieceId, value) => {
    setPieceQuantities(q => ({
      ...q,
      [pcId]: { ...q[pcId], [pieceId]: value }
    }));
  };

  const handleUpdatePieceQuantity = (pcId, pieceId, newQuantite) => {
    const pc = pcs.find(p => p.id === pcId);
    const current = pc.piecesMaintenance || [];
    const newPieces = current.map(sel =>
      sel.id === pieceId ? { ...sel, quantite: newQuantite } : sel
    );
    handlePiecesChange(pcId, newPieces);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newIntervention = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      client: form.client,
      description: form.description,
      pieces: form.pieces,
      prix: form.prix,
      status: 'En cours'
    };

    // Marquer les pièces comme utilisées
    form.pieces.forEach(piece => {
      if (window.markPieceAsUsed) {
        window.markPieceAsUsed(piece.id);
      }
    });

    setInterventions([...interventions, newIntervention]);
    setForm({
      client: '',
      description: '',
      pieces: [],
      prix: ''
    });
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-primary-400 mb-4">PC en maintenance</h2>
      {/* Barre de recherche */}
      <div className="relative w-full max-w-md lg:w-96 group mb-4">
        <div className="absolute inset-0 bg-primary-500/10 rounded-xl group-hover:bg-primary-500/20 transition-all duration-500" />
        <input
          type="text"
          placeholder="Rechercher un PC..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-3.5 bg-dark-200/50 border border-primary-500/30 rounded-xl text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all relative z-10"
        />
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400/70 group-focus-within:text-primary-400 transition-colors duration-300" fill="none" viewBox="0 0 24 24">
          <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <div className="grid grid-cols-1 gap-6">
        {pcsIntervention.length === 0 && (
          <div className="col-span-full text-gray-400 text-center">Aucun PC en maintenance</div>
        )}
        {pcsIntervention.map((pc, idx) => {
          console.log('Rendering PC:', pc);
          const selectedPieces = (pc.piecesMaintenance || []).map(sel => {
            const piece = stock.find(s => s.id === sel.id);
            return piece ? { ...piece, quantite: sel.quantite } : null;
          }).filter(Boolean);
          console.log('Selected Pieces for PC:', selectedPieces);
          
          const searchValue = pieceSearch[pc.id] || '';
          const availablePieces = stock.filter(piece =>
            !selectedPieces.some(sel => sel.id === piece.id) &&
            (piece.nom.toLowerCase().includes(searchValue.toLowerCase()) || piece.reference.toLowerCase().includes(searchValue.toLowerCase()))
          );
          console.log('Available Pieces:', availablePieces);
          return (
            <div
              key={pc.id}
              className="bg-dark-100/60 rounded-xl border border-primary-500/30 p-5 shadow-lg shadow-primary-500/10 animate-fade-in-down"
              style={{ animationDelay: `${idx * 0.07}s` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white mb-1">{pc.nom}</h3>
                  <p className="text-sm text-gray-400">{pc.ip}</p>
                  <div className="text-xs text-gray-400 mt-1">Dernière vue : {pc.lastSeen}</div>
                  {/* Champs prix et bénéfice */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Prix initial (€)</label>
                      <input
                        type="number"
                        min="0"
                        value={pc.prixInitial || ''}
                        onChange={e => handleDetailChange(pc.id, 'prixInitial', e.target.value)}
                        className="w-full px-3 py-2 bg-dark-200/50 border border-primary-500/30 rounded-lg text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Prix final (€)</label>
                      <input
                        type="number"
                        min="0"
                        value={pc.prixFinal || ''}
                        onChange={e => handleDetailChange(pc.id, 'prixFinal', e.target.value)}
                        className="w-full px-3 py-2 bg-dark-200/50 border border-primary-500/30 rounded-lg text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                        placeholder="0"
                      />
                    </div>
                  </div>
                  {/* Affichage du bénéfice */}
                  <div className="p-2 bg-dark-200/50 rounded-xl mt-2">
                    <div className="text-xs text-gray-400 mb-1">Bénéfice</div>
                    <div className={`${pc.prixInitial && pc.prixFinal && Number(pc.prixFinal) - Number(pc.prixInitial) < 0 ? 'text-red-400' : 'text-green-400'} text-base font-bold`}>
                      {pc.prixInitial && pc.prixFinal
                        ? `${Number(pc.prixFinal) - Number(pc.prixInitial)} €`
                        : '--'}
                    </div>
                  </div>
                  {/* Zone de commentaire */}
                  <div className="mt-2">
                    <label className="block text-xs text-gray-400 mb-1">Commentaire</label>
                    <textarea
                      value={pc.commentaire || ''}
                      onChange={e => handleDetailChange(pc.id, 'commentaire', e.target.value)}
                      className="w-full px-3 py-2 bg-dark-200/50 border border-primary-500/30 rounded-lg text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all min-h-[40px]"
                      placeholder="Ajouter un commentaire..."
                    />
                  </div>
                  {/* Sélection des pièces de maintenance améliorée */}
                  <div className="mt-4">
                    <label className="block text-xs text-gray-400 mb-1">Pièces de maintenance utilisées</label>
                    {/* Badges des pièces sélectionnées */}
                    <div className="flex flex-wrap gap-2 mb-2">
                      {selectedPieces.map(piece => {
                        // Trouver la quantité totale disponible en stock pour cette pièce
                        const stockPiece = stock.find(s => s.id === piece.id);
                        const maxQ = stockPiece ? stockPiece.quantite : piece.quantite || 1;
                        return (
                          <span key={piece.id} className="inline-flex items-center bg-primary-500/20 text-primary-400 px-2 py-1 rounded-full text-xs font-medium gap-1">
                            {piece.nom} ({piece.type})
                            <span className="ml-1 text-white">x</span>
                            <input
                              type="number"
                              min="1"
                              max={maxQ}
                              value={piece.quantite}
                              onChange={e => handleUpdatePieceQuantity(pc.id, piece.id, Math.max(1, Math.min(Number(e.target.value), maxQ)))}
                              className="w-10 px-1 py-0.5 rounded bg-dark-100 border border-primary-500/30 text-white text-xs mx-1"
                              style={{ width: '2.5rem' }}
                            />
                            {piece.prix > 0 && <span className="ml-1 text-white">- {(piece.prix * piece.quantite).toFixed(2)}€</span>}
                            <button onClick={() => handleRemovePiece(pc.id, piece.id)} className="ml-1 text-red-400 hover:text-red-600 focus:outline-none">&times;</button>
                          </span>
                        );
                      })}
                    </div>
                    {/* Champ de recherche et liste des pièces à ajouter */}
                    <div className="flex gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Rechercher une pièce..."
                        value={searchValue}
                        onChange={e => setPieceSearch(s => ({ ...s, [pc.id]: e.target.value }))}
                        className="w-full px-3 py-2 bg-dark-200/50 border border-primary-500/30 rounded-lg text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                      />
                    </div>
                    {searchValue && availablePieces.length > 0 && (
                      <div className="mt-2 bg-dark-200/80 rounded-xl border border-primary-500/20 shadow p-2 max-h-40 overflow-y-auto">
                        {availablePieces.map(piece => {
                          // Utiliser la quantité disponible réelle
                          const stockPiece = stock.find(s => s.id === piece.id);
                          const maxQ = stockPiece && typeof stockPiece.quantite === 'number' ? stockPiece.quantite : piece.quantite || 1;
                          return (
                            <div key={piece.id} className="flex items-center justify-between py-1 px-2 hover:bg-primary-500/10 rounded cursor-pointer gap-2">
                              <span>{piece.nom} <span className="text-xs text-gray-400">({piece.type})</span></span>
                              {piece.prix > 0 && <span className="text-xs text-white ml-2">{piece.prix.toFixed(2)}€</span>}
                              <input
                                type="number"
                                min="1"
                                max={maxQ}
                                value={(pieceQuantities[pc.id] && pieceQuantities[pc.id][piece.id]) || 1}
                                onChange={e => handleQuantityChange(pc.id, piece.id, Math.max(1, Math.min(Number(e.target.value), maxQ)))}
                                className="w-14 px-1 py-0.5 rounded bg-dark-100 border border-primary-500/30 text-white text-xs mx-2"
                                style={{ width: '3.5rem' }}
                              />
                              <span className="text-xs text-gray-400 ml-1">/ {maxQ} dispo</span>
                              <button className="btn-primary px-2 py-1 text-xs" onClick={() => handleAddPiece(pc.id, piece.id)}>Ajouter</button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 ml-4">
                  <select
                    value={pc.status}
                    onChange={e => handleStatusChange(pc.id, e.target.value)}
                    className="w-32 bg-dark-100/50 border border-primary-500/30 rounded-lg px-3 py-2 text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                  >
                    <option value="En ligne" className="bg-dark-100 text-green-400">En ligne</option>
                    <option value="HS" className="bg-dark-100 text-red-400">HS</option>
                    <option value="En maintenance" className="bg-dark-100 text-yellow-400">En maintenance</option>
                  </select>
                  <div className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-300 ${
                    pc.status === 'En ligne' ? 'bg-green-500/20 text-green-400' :
                    pc.status === 'HS' ? 'bg-red-500/20 text-red-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {pc.status}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Intervention; 