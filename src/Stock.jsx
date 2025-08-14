import React, { useState, useEffect } from 'react';

const Stock = ({ stock, setStock, categories }) => {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    nom: '',
    reference: '',
    quantite: '',
    type: categories[0],
    commentaire: '',
    prix: '',
    prixGlobal: ''
  });
  const [priceMode, setPriceMode] = useState('unitaire');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [pieceToDelete, setPieceToDelete] = useState(null);
  const [selectedPieces, setSelectedPieces] = useState([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const filteredStock = stock.filter(comp =>
    (comp.nom.toLowerCase().includes(search.toLowerCase()) ||
     comp.reference.toLowerCase().includes(search.toLowerCase()) ||
     comp.type.toLowerCase().includes(search.toLowerCase()))
  );

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAdd = e => {
    e.preventDefault();
    if (!form.nom || !form.reference || !form.quantite || !form.type) return;
    setStock([
      ...stock,
      {
        id: stock.length > 0 ? Math.max(...stock.map(c => c.id)) + 1 : 1,
        nom: form.nom,
        reference: form.reference,
        quantite: Number(form.quantite),
        type: form.type,
        commentaire: form.commentaire,
        prix: form.prix ? Number(form.prix) : 0
      }
    ]);
    setForm({ nom: '', reference: '', quantite: '', type: categories[0], commentaire: '', prix: '', prixGlobal: '' });
  };


  // Catégorie spéciale pour les pièces utilisées
  const piecesUtilisees = stock.filter(comp => comp.type === 'Pièce maintenance');

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-primary-400 mb-4">Stock de composants</h2>
      {/* Barre de recherche */}
      <div className="relative w-full max-w-md lg:w-96 group mb-4">
        <div className="absolute inset-0 bg-primary-500/10 rounded-xl group-hover:bg-primary-500/20 transition-all duration-500" />
        <input
          type="text"
          placeholder="Rechercher par nom, référence ou catégorie..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-3.5 bg-dark-200/50 border border-primary-500/30 rounded-xl text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all relative z-10"
        />
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400/70 group-focus-within:text-primary-400 transition-colors duration-300" fill="none" viewBox="0 0 24 24">
          <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      {/* Formulaire d'ajout */}
      <form onSubmit={handleAdd} className="grid grid-cols-1 gap-4 bg-dark-100/60 rounded-xl border border-primary-500/30 p-6 shadow-lg shadow-primary-500/10 animate-fade-in-down">
        <div>
          <label className="block text-sm text-gray-400 mb-1">Nom du composant</label>
          <input
            name="nom"
            value={form.nom}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-dark-200/50 border border-primary-500/30 rounded-lg text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
            placeholder="Ex : Batterie 18650"
            required
          />
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-1">Référence</label>
          <input
            name="reference"
            value={form.reference}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-dark-200/50 border border-primary-500/30 rounded-lg text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
            placeholder="Ex : BAT-18650"
            required
          />
        </div>
        {/* Bloc prix moderne */}
        <div className="flex flex-col lg:flex-row lg:items-end gap-4 lg:gap-6 lg:col-span-2">
          {/* Sélecteur stylisé */}
          <div className="flex flex-col gap-2">
            <span className="text-sm text-gray-400 mb-1">Mode de saisie</span>
            <div className="flex gap-3">
              <label className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer border transition-all ${priceMode === 'unitaire' ? 'bg-primary-500/20 border-primary-500 text-primary-400' : 'bg-dark-200/50 border-primary-500/10 text-white hover:border-primary-500/30'}`}
                >
                <input type="radio" name="priceMode" value="unitaire" checked={priceMode === 'unitaire'} onChange={() => setPriceMode('unitaire')} className="accent-primary-500" />
                Prix unitaire
              </label>
              <label className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer border transition-all ${priceMode === 'global' ? 'bg-primary-500/20 border-primary-500 text-primary-400' : 'bg-dark-200/50 border-primary-500/10 text-white hover:border-primary-500/30'}`}
                >
                <input type="radio" name="priceMode" value="global" checked={priceMode === 'global'} onChange={() => setPriceMode('global')} className="accent-primary-500" />
                Prix global
              </label>
            </div>
          </div>
          {/* Champs prix et quantité côte à côte */}
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="flex-1">
              <label className="block text-sm text-gray-400 mb-1">Prix unitaire (€)</label>
              <input
                name="prix"
                type="number"
                min="0"
                step="0.01"
                value={form.prix}
                onChange={handleChange}
                className={`w-full px-3 py-2 bg-dark-200/50 border border-primary-500/30 rounded-lg text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all ${priceMode === 'global' ? 'opacity-60 pointer-events-none' : ''}`}
                placeholder="Ex : 15.99"
                disabled={priceMode === 'global'}
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm text-gray-400 mb-1">Prix global (€)</label>
              <input
                name="prixGlobal"
                type="number"
                min="0"
                step="0.01"
                value={form.prixGlobal || ''}
                onChange={e => {
                  const prixGlobal = e.target.value;
                  setForm(f => ({
                    ...f,
                    prixGlobal,
                    prix: prixGlobal && form.quantite ? (Number(prixGlobal) / Number(form.quantite)).toFixed(2) : ''
                  }));
                }}
                className={`w-full px-3 py-2 bg-dark-200/50 border border-primary-500/30 rounded-lg text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all ${priceMode === 'unitaire' ? 'opacity-60 pointer-events-none' : ''}`}
                placeholder="Ex : 159.90"
                disabled={priceMode === 'unitaire'}
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm text-gray-400 mb-1">Quantité</label>
              <input
                name="quantite"
                type="number"
                min="1"
                value={form.quantite}
                onChange={e => {
                  setForm(f => {
                    const quantite = e.target.value;
                    let prix = f.prix;
                    let prixGlobal = f.prixGlobal;
                    if (priceMode === 'global' && prixGlobal && quantite) {
                      prix = (Number(prixGlobal) / Number(quantite)).toFixed(2);
                    }
                    if (priceMode === 'unitaire' && prix && quantite) {
                      prixGlobal = (Number(prix) * Number(quantite)).toFixed(2);
                    }
                    return { ...f, quantite, prix, prixGlobal };
                  });
                }}
                className="w-full px-3 py-2 bg-dark-200/50 border border-primary-500/30 rounded-lg text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                placeholder="Ex : 10"
                required
              />
            </div>
          </div>
        </div>
        {/* Résumé dynamique */}
        <div className="md:col-span-2 text-primary-400 font-semibold text-right animate-fade-in">
          {priceMode === 'unitaire' && form.prix && form.quantite && !isNaN(Number(form.prix)) && !isNaN(Number(form.quantite)) && (
            <>Prix global : <span className="text-white">{(Number(form.prix) * Number(form.quantite)).toFixed(2)} €</span></>
          )}
          {priceMode === 'global' && form.prixGlobal && form.quantite && !isNaN(Number(form.prixGlobal)) && !isNaN(Number(form.quantite)) && (
            <>Prix unitaire : <span className="text-white">{(Number(form.prixGlobal) / Number(form.quantite)).toFixed(2)} €</span></>
          )}
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="w-full sm:w-1/3 min-w-[120px]">
            <label className="block text-sm text-gray-400 mb-1">Catégorie</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-dark-200/50 border border-primary-500/30 rounded-lg text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
              required
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm text-gray-400 mb-1">Commentaire</label>
            <input
              name="commentaire"
              value={form.commentaire}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-dark-200/50 border border-primary-500/30 rounded-lg text-white placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
              placeholder="Optionnel"
            />
          </div>
        </div>
        <div className="md:col-span-2 flex justify-end">
          <button type="submit" className="btn-primary">Ajouter</button>
        </div>
      </form>
      {/* Liste des composants groupés par catégorie */}
      <div className="space-y-8">
        {categories.map(cat => {
          const composantsCat = filteredStock.filter(comp => comp.type === cat);
          if (composantsCat.length === 0) return null;

          return (
            <div key={cat} className="space-y-2">
              <h3 className="text-xl font-bold text-primary-400 mt-8 mb-2">{cat}</h3>
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => {
                      setIsSelectionMode(!isSelectionMode);
                      if (!isSelectionMode) {
                        setSelectedPieces([]);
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
                  {isSelectionMode && selectedPieces.length > 0 && (
                    <button
                      onClick={() => setShowDeleteModal(true)}
                      className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                    >
                      Supprimer la sélection ({selectedPieces.length})
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Rechercher..."
                    className="bg-dark-200 border border-primary-500/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                {composantsCat.map((comp, idx) => (
                  <div 
                    key={comp.id} 
                    className="relative group cursor-pointer"
                    onClick={(e) => {
                      if (!e.target.closest('button')) {
                        if (isSelectionMode) {
                          if (selectedPieces.includes(comp.id)) {
                            setSelectedPieces(selectedPieces.filter(id => id !== comp.id));
                          } else {
                            setSelectedPieces([...selectedPieces, comp.id]);
                          }
                        } else {
                          setSelectedPiece(comp);
                          setIsViewing(true);
                        }
                      }
                    }}
                  >
                    {isSelectionMode && (
                      <div className="absolute top-4 left-4 z-10">
                        <input
                          type="checkbox"
                          checked={selectedPieces.includes(comp.id)}
                          onChange={(e) => {
                            e.stopPropagation();
                            if (e.target.checked) {
                              setSelectedPieces([...selectedPieces, comp.id]);
                            } else {
                              setSelectedPieces(selectedPieces.filter(id => id !== comp.id));
                            }
                          }}
                          className="w-5 h-5 rounded border-primary-500/30 bg-dark-200 text-primary-500 focus:ring-primary-500/20"
                        />
                      </div>
                    )}
                    <div className="bg-dark-100/60 rounded-xl border border-primary-500/30 p-5 shadow-lg shadow-primary-500/10 animate-fade-in-down" style={{ animationDelay: `${idx * 0.07}s` }}>
                      <div className="mb-2 flex items-center gap-2">
                        <span className="text-lg font-semibold text-white">{comp.nom}</span>
                        <span className="px-2 py-1 rounded bg-primary-500/20 text-primary-400 text-xs font-medium ml-auto">{comp.type}</span>
                      </div>
                      <div className="text-sm text-gray-400 mb-1">Référence : <span className="text-white">{comp.reference}</span></div>
                      <div className="text-sm text-gray-400 mb-1">Quantité totale : <span className="text-white font-bold">{comp.quantiteTotale !== undefined ? comp.quantiteTotale : comp.quantite + (comp.quantiteUtilisee || 0)}</span></div>
                      <div className="text-sm text-gray-400 mb-1">Quantité disponible : <span className="text-white font-bold">{comp.quantite}</span></div>
                      {comp.quantiteUtilisee > 0 && (
                        <div className="text-sm text-yellow-400 mb-1">Quantité utilisée : <span className="text-white font-bold">{comp.quantiteUtilisee}</span></div>
                      )}
                      <div className="text-sm text-gray-400 mb-1">
                        Prix unitaire : <span className="text-white font-bold">{typeof comp.prix === 'number' ? comp.prix.toFixed(2) : '0.00'} €</span>
                      </div>
                      {comp.prix > 0 && (
                        <div className="text-sm text-primary-400 mb-1">
                          Prix global : <span className="text-white font-bold">{(comp.prix * comp.quantite).toFixed(2)} €</span>
                        </div>
                      )}
                      {comp.commentaire && <div className="text-xs text-primary-400 mt-2">{comp.commentaire}</div>}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setPieceToDelete(comp);
                            setShowDeleteModal(true);
                          }}
                          className="px-3 py-1.5 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* Si aucun composant trouvé */}
        {filteredStock.length === 0 && (
          <div className="col-span-full text-gray-400 text-center">Aucun composant trouvé</div>
        )}
      </div>
      {piecesUtilisees.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-yellow-400 mt-8 mb-2">Pièce maintenance utilisée</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
            {piecesUtilisees.map((comp, idx) => (
              <div key={comp.id} className="bg-dark-100/60 rounded-xl border border-primary-500/30 p-5 shadow-lg shadow-primary-500/10 animate-fade-in-down" style={{ animationDelay: `${idx * 0.07}s` }}>
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-lg font-semibold text-white">{comp.nom}</span>
                  <span className="px-2 py-1 rounded bg-primary-500/20 text-primary-400 text-xs font-medium ml-auto">{comp.type}</span>
                </div>
                <div className="text-sm text-gray-400 mb-1">Référence : <span className="text-white">{comp.reference}</span></div>
                <div className="text-sm text-gray-400 mb-1">Quantité totale : <span className="text-white font-bold">{comp.quantiteTotale !== undefined ? comp.quantiteTotale : comp.quantite + (comp.quantiteUtilisee || 0)}</span></div>
                <div className="text-sm text-gray-400 mb-1">Quantité disponible : <span className="text-white font-bold">{comp.quantite}</span></div>
                {comp.quantiteUtilisee > 0 && (
                  <div className="text-sm text-yellow-400 mb-1">Quantité utilisée : <span className="text-white font-bold">{comp.quantiteUtilisee}</span></div>
                )}
                <div className="text-sm text-gray-400 mb-1">Prix unitaire : <span className="text-white font-bold">{typeof comp.prix === 'number' ? comp.prix.toFixed(2) : '0.00'} €</span></div>
                {comp.commentaire && <div className="text-xs text-primary-400 mt-2">{comp.commentaire}</div>}
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setPieceToDelete(comp);
                      setShowDeleteModal(true);
                    }}
                    className="px-3 py-1.5 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-dark-100 rounded-2xl border border-primary-500/30 p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-red-400 mb-4">
              {pieceToDelete ? 'Supprimer une pièce' : 'Supprimer les pièces sélectionnées'}
            </h3>
            <p className="text-gray-400 mb-6">
              {pieceToDelete ? (
                <>Êtes-vous sûr de vouloir supprimer <strong>{pieceToDelete.nom}</strong> ? Cette action est irréversible.</>
              ) : (
                <>Êtes-vous sûr de vouloir supprimer {selectedPieces.length} pièce{selectedPieces.length > 1 ? 's' : ''} ? Cette action est irréversible.</>
              )}
            </p>
            
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedPieces([]);
                  setIsSelectionMode(false);
                  setPieceToDelete(null);
                }}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  let updatedStock;
                  if (pieceToDelete) {
                    // Suppression individuelle
                    updatedStock = stock.filter(p => p.id !== pieceToDelete.id);
                  } else {
                    // Suppression multiple
                    updatedStock = stock.filter(p => !selectedPieces.includes(p.id));
                  }
                  setStock(updatedStock);
                  setShowDeleteModal(false);
                  setSelectedPieces([]);
                  setIsSelectionMode(false);
                  setPieceToDelete(null);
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

export default Stock; 