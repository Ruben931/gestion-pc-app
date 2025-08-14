import React, { useState } from 'react';

const Documentation = ({ documentations, setDocumentations }) => {
  // Données d'exemple si aucune documentation n'existe encore
  React.useEffect(() => {
    if (documentations.length === 0) {
      const initialDocs = [
        {
          id: 1,
          titre: 'Guide de maintenance PC portable',
          categorie: 'Maintenance',
          niveau: 'Débutant',
          dateCreation: '2024-01-10',
          contenu: 'Guide complet pour la maintenance préventive des PC portables...',
          tags: ['PC portable', 'maintenance', 'nettoyage'],
          auteur: 'Arnaud Coustillet',
          statut: 'Publié'
        },
        {
          id: 2,
          titre: 'Procédure de diagnostic système',
          categorie: 'Diagnostic',
          niveau: 'Intermédiaire',
          dateCreation: '2024-01-08',
          contenu: 'Procédure étape par étape pour diagnostiquer les problèmes système...',
          tags: ['diagnostic', 'système', 'Windows'],
          auteur: 'Arnaud Coustillet',
          statut: 'Brouillon'
        },
        {
          id: 3,
          titre: 'Installation et configuration réseau',
          categorie: 'Réseau',
          niveau: 'Avancé',
          dateCreation: '2024-01-05',
          contenu: 'Guide d\'installation et de configuration des équipements réseau...',
          tags: ['réseau', 'configuration', 'switch'],
          auteur: 'Arnaud Coustillet',
          statut: 'Publié'
        },
        {
          id: 4,
          titre: 'Remplacer une batterie PC portable',
          categorie: 'Réparation',
          niveau: 'Débutant',
          dateCreation: '2024-01-03',
          contenu: 'Tutoriel vidéo et guide photo pour remplacer une batterie...',
          tags: ['batterie', 'réparation', 'PC portable'],
          auteur: 'Arnaud Coustillet',
          statut: 'Publié'
        }
      ];
      setDocumentations(initialDocs);
    }
  }, [documentations.length, setDocumentations]);

  const [nouvelleDoc, setNouvelleDoc] = useState({
    titre: '',
    categorie: 'Maintenance',
    niveau: 'Débutant',
    contenu: '',
    tags: '',
    statut: 'Brouillon'
  });

  const [showForm, setShowForm] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategorie, setSelectedCategorie] = useState('Toutes');

  const categories = ['Toutes', 'Maintenance', 'Diagnostic', 'Réseau', 'Réparation', 'Logiciels', 'Sécurité'];
  const niveaux = ['Débutant', 'Intermédiaire', 'Avancé'];
  const statuts = ['Brouillon', 'Publié', 'Archivé'];

  const getNiveauColor = (niveau) => {
    switch (niveau) {
      case 'Débutant': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'Intermédiaire': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'Avancé': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getStatutColor = (statut) => {
    switch (statut) {
      case 'Publié': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'Brouillon': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'Archivé': return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const filteredDocs = documentations.filter(doc => {
    const matchesSearch = doc.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.contenu.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategorie = selectedCategorie === 'Toutes' || doc.categorie === selectedCategorie;
    return matchesSearch && matchesCategorie;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingDoc) {
      setDocumentations(documentations.map(d => d.id === editingDoc.id ? { ...d, ...nouvelleDoc, tags: nouvelleDoc.tags.split(',').map(tag => tag.trim()) } : d));
      setEditingDoc(null);
    } else {
      const newDoc = {
        id: Date.now(),
        dateCreation: new Date().toISOString().split('T')[0],
        auteur: 'Arnaud Coustillet',
        ...nouvelleDoc,
        tags: nouvelleDoc.tags.split(',').map(tag => tag.trim())
      };
      setDocumentations([...documentations, newDoc]);
    }
    setNouvelleDoc({ titre: '', categorie: 'Maintenance', niveau: 'Débutant', contenu: '', tags: '', statut: 'Brouillon' });
    setShowForm(false);
  };

  const handleEdit = (doc) => {
    setEditingDoc(doc);
    setNouvelleDoc({
      titre: doc.titre,
      categorie: doc.categorie,
      niveau: doc.niveau,
      contenu: doc.contenu,
      tags: doc.tags.join(', '),
      statut: doc.statut
    });
    setShowForm(true);
  };

  const handleDelete = (id) => {
    setDocumentations(documentations.filter(d => d.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* En-tête avec statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 border border-blue-500/30 rounded-xl p-4">
          <div className="text-blue-400 text-sm font-medium">Total Docs</div>
          <div className="text-2xl font-bold text-white">{documentations.length}</div>
        </div>
        <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 border border-green-500/30 rounded-xl p-4">
          <div className="text-green-400 text-sm font-medium">Publiées</div>
          <div className="text-2xl font-bold text-white">{documentations.filter(d => d.statut === 'Publié').length}</div>
        </div>
        <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 border border-yellow-500/30 rounded-xl p-4">
          <div className="text-yellow-400 text-sm font-medium">Brouillons</div>
          <div className="text-2xl font-bold text-white">{documentations.filter(d => d.statut === 'Brouillon').length}</div>
        </div>
        <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 border border-purple-500/30 rounded-xl p-4">
          <div className="text-purple-400 text-sm font-medium">Catégories</div>
          <div className="text-2xl font-bold text-white">{new Set(documentations.map(d => d.categorie)).size}</div>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex gap-4 items-center">
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher dans les docs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-dark-300 border border-primary-500/30 rounded-lg text-white placeholder-gray-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 w-64"
            />
            <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24">
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <select
            value={selectedCategorie}
            onChange={(e) => setSelectedCategorie(e.target.value)}
            className="px-3 py-2 bg-dark-300 border border-primary-500/30 rounded-lg text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-xl transition-colors duration-200 flex items-center gap-2"
        >
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Nouvelle Documentation
        </button>
      </div>

      {/* Formulaire nouvelle/édition documentation */}
      {showForm && (
        <div className="bg-dark-200/50 border border-primary-500/30 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            {editingDoc ? 'Modifier la documentation' : 'Nouvelle documentation'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Titre</label>
                <input
                  type="text"
                  value={nouvelleDoc.titre}
                  onChange={(e) => setNouvelleDoc({...nouvelleDoc, titre: e.target.value})}
                  className="w-full px-3 py-2 bg-dark-300 border border-primary-500/30 rounded-lg text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Catégorie</label>
                <select
                  value={nouvelleDoc.categorie}
                  onChange={(e) => setNouvelleDoc({...nouvelleDoc, categorie: e.target.value})}
                  className="w-full px-3 py-2 bg-dark-300 border border-primary-500/30 rounded-lg text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                >
                  {categories.filter(cat => cat !== 'Toutes').map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Niveau</label>
                <select
                  value={nouvelleDoc.niveau}
                  onChange={(e) => setNouvelleDoc({...nouvelleDoc, niveau: e.target.value})}
                  className="w-full px-3 py-2 bg-dark-300 border border-primary-500/30 rounded-lg text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                >
                  {niveaux.map(niv => (
                    <option key={niv} value={niv}>{niv}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Contenu</label>
              <textarea
                value={nouvelleDoc.contenu}
                onChange={(e) => setNouvelleDoc({...nouvelleDoc, contenu: e.target.value})}
                className="w-full px-3 py-2 bg-dark-300 border border-primary-500/30 rounded-lg text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                rows="6"
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Tags (séparés par des virgules)</label>
                <input
                  type="text"
                  value={nouvelleDoc.tags}
                  onChange={(e) => setNouvelleDoc({...nouvelleDoc, tags: e.target.value})}
                  className="w-full px-3 py-2 bg-dark-300 border border-primary-500/30 rounded-lg text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                  placeholder="maintenance, PC, diagnostic"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Statut</label>
                <select
                  value={nouvelleDoc.statut}
                  onChange={(e) => setNouvelleDoc({...nouvelleDoc, statut: e.target.value})}
                  className="w-full px-3 py-2 bg-dark-300 border border-primary-500/30 rounded-lg text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                >
                  {statuts.map(stat => (
                    <option key={stat} value={stat}>{stat}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors duration-200"
              >
                {editingDoc ? 'Modifier' : 'Créer'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingDoc(null);
                  setNouvelleDoc({ titre: '', categorie: 'Maintenance', niveau: 'Débutant', contenu: '', tags: '', statut: 'Brouillon' });
                }}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors duration-200"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Liste des documentations */}
      <div className="space-y-4">
        {filteredDocs.map((doc) => (
          <div key={doc.id} className="bg-dark-200/30 border border-primary-500/20 rounded-xl p-6 hover:border-primary-500/40 transition-all duration-200">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-white mb-2">{doc.titre}</h3>
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getNiveauColor(doc.niveau)}`}>
                    {doc.niveau}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatutColor(doc.statut)}`}>
                    {doc.statut}
                  </span>
                  <span className="text-gray-400 text-sm">{doc.categorie}</span>
                </div>
                <p className="text-gray-300 text-sm mb-3">{doc.contenu.substring(0, 150)}...</p>
                <div className="flex flex-wrap gap-2 mb-3">
                  {doc.tags.map((tag, index) => (
                    <span key={index} className="px-2 py-1 bg-primary-500/20 text-primary-400 rounded-lg text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span>Par {doc.auteur}</span>
                  <span>Créé le {doc.dateCreation}</span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => handleEdit(doc)}
                className="px-3 py-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg text-sm transition-colors duration-200"
              >
                Modifier
              </button>
              <button
                onClick={() => handleDelete(doc.id)}
                className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm transition-colors duration-200"
              >
                Supprimer
              </button>
              <button className="px-3 py-1 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg text-sm transition-colors duration-200">
                Voir
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredDocs.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-600" fill="none" viewBox="0 0 24 24">
            <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <p className="text-lg">Aucune documentation trouvée</p>
          <p className="text-sm">Essayez de modifier vos critères de recherche</p>
        </div>
      )}
    </div>
  );
};

export default Documentation; 