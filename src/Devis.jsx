import React, { useState } from 'react';

const Devis = ({ devis, setDevis }) => {
  // Données d'exemple si aucun devis n'existe encore
  React.useEffect(() => {
    if (devis.length === 0) {
      const initialDevis = [
        {
          id: 1,
          numero: 'DEV-2024-001',
          client: 'Entreprise ABC',
          date: '2024-01-15',
          statut: 'En attente',
          montant: 1250.00,
          description: 'Maintenance PC portables et mise à jour système',
          details: [
            { service: 'Diagnostic système', prix: 50.00 },
            { service: 'Nettoyage et maintenance', prix: 80.00 },
            { service: 'Mise à jour Windows', prix: 30.00 },
            { service: 'Pièces de rechange', prix: 1090.00 }
          ]
        },
        {
          id: 2,
          numero: 'DEV-2024-002',
          client: 'Société XYZ',
          date: '2024-01-14',
          statut: 'Validé',
          montant: 890.00,
          description: 'Réparation écran PC portable et remplacement clavier',
          details: [
            { service: 'Remplacement écran LCD', prix: 650.00 },
            { service: 'Remplacement clavier', prix: 120.00 },
            { service: 'Maintenance générale', prix: 120.00 }
          ]
        },
        {
          id: 3,
          numero: 'DEV-2024-003',
          client: 'Boutique Tech',
          date: '2024-01-13',
          statut: 'Refusé',
          montant: 450.00,
          description: 'Installation logiciels et configuration réseau',
          details: [
            { service: 'Installation Office 365', prix: 150.00 },
            { service: 'Configuration réseau', prix: 200.00 },
            { service: 'Formation utilisateur', prix: 100.00 }
          ]
        }
      ];
      setDevis(initialDevis);
    }
  }, [devis.length, setDevis]);

  const [nouveauDevis, setNouveauDevis] = useState({
    client: '',
    description: '',
    montant: '',
    statut: 'En attente'
  });

  const [showForm, setShowForm] = useState(false);
  const [editingDevis, setEditingDevis] = useState(null);

  const getStatutColor = (statut) => {
    switch (statut) {
      case 'En attente': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'Validé': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'Refusé': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'En cours': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingDevis) {
      setDevis(devis.map(d => d.id === editingDevis.id ? { ...d, ...nouveauDevis } : d));
      setEditingDevis(null);
    } else {
      const newDevis = {
        id: Date.now(),
        numero: `DEV-2024-${String(devis.length + 1).padStart(3, '0')}`,
        date: new Date().toISOString().split('T')[0],
        ...nouveauDevis,
        montant: parseFloat(nouveauDevis.montant),
        details: []
      };
      setDevis([...devis, newDevis]);
    }
    setNouveauDevis({ client: '', description: '', montant: '', statut: 'En attente' });
    setShowForm(false);
  };

  const handleEdit = (devis) => {
    setEditingDevis(devis);
    setNouveauDevis({
      client: devis.client,
      description: devis.description,
      montant: devis.montant.toString(),
      statut: devis.statut
    });
    setShowForm(true);
  };

  const handleDelete = (id) => {
    setDevis(devis.filter(d => d.id !== id));
  };

  const handleStatutChange = (id, newStatut) => {
    setDevis(devis.map(d => d.id === id ? { ...d, statut: newStatut } : d));
  };

  return (
    <div className="space-y-6">
      {/* En-tête avec statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 border border-blue-500/30 rounded-xl p-4">
          <div className="text-blue-400 text-sm font-medium">Total Devis</div>
          <div className="text-2xl font-bold text-white">{devis.length}</div>
        </div>
        <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 border border-green-500/30 rounded-xl p-4">
          <div className="text-green-400 text-sm font-medium">Validés</div>
          <div className="text-2xl font-bold text-white">{devis.filter(d => d.statut === 'Validé').length}</div>
        </div>
        <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 border border-yellow-500/30 rounded-xl p-4">
          <div className="text-yellow-400 text-sm font-medium">En attente</div>
          <div className="text-2xl font-bold text-white">{devis.filter(d => d.statut === 'En attente').length}</div>
        </div>
        <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 border border-purple-500/30 rounded-xl p-4">
          <div className="text-purple-400 text-sm font-medium">CA Total</div>
          <div className="text-2xl font-bold text-white">{devis.reduce((sum, d) => sum + d.montant, 0).toFixed(2)}€</div>
        </div>
      </div>

      {/* Bouton nouveau devis */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Gestion des Devis</h2>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-xl transition-colors duration-200 flex items-center gap-2"
        >
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Nouveau Devis
        </button>
      </div>

      {/* Formulaire nouveau/édition devis */}
      {showForm && (
        <div className="bg-dark-200/50 border border-primary-500/30 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            {editingDevis ? 'Modifier le devis' : 'Nouveau devis'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Client</label>
                <input
                  type="text"
                  value={nouveauDevis.client}
                  onChange={(e) => setNouveauDevis({...nouveauDevis, client: e.target.value})}
                  className="w-full px-3 py-2 bg-dark-300 border border-primary-500/30 rounded-lg text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Montant (€)</label>
                <input
                  type="number"
                  step="0.01"
                  value={nouveauDevis.montant}
                  onChange={(e) => setNouveauDevis({...nouveauDevis, montant: e.target.value})}
                  className="w-full px-3 py-2 bg-dark-300 border border-primary-500/30 rounded-lg text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
              <textarea
                value={nouveauDevis.description}
                onChange={(e) => setNouveauDevis({...nouveauDevis, description: e.target.value})}
                className="w-full px-3 py-2 bg-dark-300 border border-primary-500/30 rounded-lg text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                rows="3"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Statut</label>
              <select
                value={nouveauDevis.statut}
                onChange={(e) => setNouveauDevis({...nouveauDevis, statut: e.target.value})}
                className="w-full px-3 py-2 bg-dark-300 border border-primary-500/30 rounded-lg text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
              >
                <option value="En attente">En attente</option>
                <option value="Validé">Validé</option>
                <option value="Refusé">Refusé</option>
                <option value="En cours">En cours</option>
              </select>
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors duration-200"
              >
                {editingDevis ? 'Modifier' : 'Créer'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingDevis(null);
                  setNouveauDevis({ client: '', description: '', montant: '', statut: 'En attente' });
                }}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors duration-200"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Liste des devis */}
      <div className="space-y-4">
        {devis.map((devisItem) => (
          <div key={devisItem.id} className="bg-dark-200/30 border border-primary-500/20 rounded-xl p-6 hover:border-primary-500/40 transition-all duration-200">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-white">{devisItem.numero}</h3>
                <p className="text-gray-400 text-sm">{devisItem.client}</p>
                <p className="text-gray-500 text-xs">{devisItem.date}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatutColor(devisItem.statut)}`}>
                  {devisItem.statut}
                </span>
                <span className="text-xl font-bold text-primary-400">{devisItem.montant.toFixed(2)}€</span>
              </div>
            </div>
            
            <p className="text-gray-300 mb-4">{devisItem.description}</p>
            
            {devisItem.details && devisItem.details.length > 0 && (
              <div className="bg-dark-300/50 rounded-lg p-4 mb-4">
                <h4 className="text-sm font-medium text-gray-300 mb-2">Détails des services :</h4>
                <div className="space-y-2">
                  {devisItem.details.map((detail, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-gray-400">{detail.service}</span>
                      <span className="text-primary-400">{detail.prix.toFixed(2)}€</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="flex gap-2">
              <button
                onClick={() => handleEdit(devisItem)}
                className="px-3 py-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg text-sm transition-colors duration-200"
              >
                Modifier
              </button>
              <button
                onClick={() => handleDelete(devisItem.id)}
                className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm transition-colors duration-200"
              >
                Supprimer
              </button>
              <select
                value={devisItem.statut}
                onChange={(e) => handleStatutChange(devisItem.id, e.target.value)}
                className="px-3 py-1 bg-dark-300 border border-primary-500/30 rounded-lg text-sm text-white focus:border-primary-500"
              >
                <option value="En attente">En attente</option>
                <option value="Validé">Validé</option>
                <option value="Refusé">Refusé</option>
                <option value="En cours">En cours</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Devis; 