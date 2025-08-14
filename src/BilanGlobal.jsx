import React from 'react';

const BilanGlobal = ({ pcs, stock }) => {
  // Calculs
  const pcsVendus = pcs.filter(pc => pc.status === 'Vendu' && pc.historiqueVente && pc.historiqueVente.length > 0);
  const totalBenefice = pcsVendus.reduce((sum, pc) => sum + (pc.historiqueVente[0]?.benefice || 0), 0);
  const totalAchat = pcsVendus.reduce((sum, pc) => sum + (pc.historiqueVente[0]?.prixAchat || 0), 0);
  const totalVente = pcsVendus.reduce((sum, pc) => sum + (pc.historiqueVente[0]?.prixVente || 0), 0);
  const totalReparation = pcs.reduce((sum, pc) => sum + (Number(pc.prixInitial) || 0), 0);
  const totalPerte = pcsVendus.reduce((sum, pc) => {
    const prixAchat = pc.historiqueVente[0]?.prixAchat || 0;
    const prixVente = pc.historiqueVente[0]?.prixVente || 0;
    return sum + (prixAchat > prixVente ? prixAchat - prixVente : 0);
  }, 0);

  return (
    <div className="space-y-8 p-6">
      <h2 className="text-2xl font-bold text-primary-400 mb-6">Bilan global</h2>
      
      {/* Cartes des totaux */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-dark-100/60 rounded-xl border border-primary-500/30 p-6 shadow-lg">
          <div className="text-gray-400 mb-1">Total bénéfices</div>
          <div className="text-green-400 text-2xl font-bold">{totalBenefice.toFixed(2)} €</div>
        </div>
        <div className="bg-dark-100/60 rounded-xl border border-primary-500/30 p-6 shadow-lg">
          <div className="text-gray-400 mb-1">Total pertes</div>
          <div className="text-red-400 text-2xl font-bold">{totalPerte.toFixed(2)} €</div>
        </div>
        <div className="bg-dark-100/60 rounded-xl border border-primary-500/30 p-6 shadow-lg">
          <div className="text-gray-400 mb-1">Total réparations</div>
          <div className="text-yellow-400 text-2xl font-bold">{totalReparation.toFixed(2)} €</div>
        </div>
        <div className="bg-dark-100/60 rounded-xl border border-primary-500/30 p-6 shadow-lg">
          <div className="text-gray-400 mb-1">Total achats</div>
          <div className="text-blue-400 text-2xl font-bold">{totalAchat.toFixed(2)} €</div>
        </div>
      </div>

      {/* Historique des ventes */}
      <div className="mt-8">
        <h3 className="text-xl font-bold text-primary-400 mb-4">Historique des ventes</h3>
        <div className="bg-dark-100/60 rounded-xl border border-primary-500/30 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-dark-200/50">
              <tr>
                <th className="px-6 py-4 text-gray-400">Nom du PC</th>
                <th className="px-6 py-4 text-gray-400">Date d'achat</th>
                <th className="px-6 py-4 text-gray-400">Date de vente</th>
                <th className="px-6 py-4 text-gray-400">Prix d'achat</th>
                <th className="px-6 py-4 text-gray-400">Prix de vente</th>
                <th className="px-6 py-4 text-gray-400">Bénéfice/Perte</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-500/10">
              {pcsVendus.map((pc, idx) => (
                <tr key={idx} className="hover:bg-dark-200/30 transition-colors">
                  <td className="px-6 py-4 text-white">{pc.nom}</td>
                  <td className="px-6 py-4 text-gray-400">{pc.dateAchat || '-'}</td>
                  <td className="px-6 py-4 text-gray-400">{pc.historiqueVente[0]?.dateVente || '-'}</td>
                  <td className="px-6 py-4 text-gray-400">{pc.historiqueVente[0]?.prixAchat?.toFixed(2) || '-'} €</td>
                  <td className="px-6 py-4 text-gray-400">{pc.historiqueVente[0]?.prixVente?.toFixed(2) || '-'} €</td>
                  <td className={`px-6 py-4 font-bold ${pc.historiqueVente[0]?.benefice >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {pc.historiqueVente[0]?.benefice?.toFixed(2) || '-'} €
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Affichage des pièces du bilan global */}
      {pcsVendus && pcsVendus.length > 0 && (
        <div className="mt-6">
          <h3 className="text-xl font-bold text-primary-400 mb-2">Pièces vendues</h3>
          <ul>
            {pcsVendus.map(piece => (
              <li key={piece.id} className="mb-2">
                {piece.nom} - {piece.type} - {piece.prix}€
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default BilanGlobal; 