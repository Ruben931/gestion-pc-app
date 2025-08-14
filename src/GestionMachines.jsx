import { useState } from 'react';

function GestionMachines() {
  const [machines, setMachines] = useState([
    { nom: 'BMFL Blade', marque: 'ROBE', statut: 'Opérationnel', localisation: 'Atelier', maintenance: '25/02/2025' },
    { nom: 'WELL FIT', marque: 'CHAUVE', statut: 'Opérationnel', localisation: 'Bat52', maintenance: '10/02/2025' },
    { nom: 'iBOLT', marque: 'ROBE', statut: 'En panne', localisation: 'HUB', maintenance: '23/10/2024' },
  ]);
  const [form, setForm] = useState({ nom: '', marque: '', statut: 'Opérationnel', localisation: '', maintenance: '' });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (form.nom && form.marque && form.localisation && form.maintenance) {
      setMachines([...machines, form]);
      setForm({ nom: '', marque: '', statut: 'Opérationnel', localisation: '', maintenance: '' });
    }
  };

  return (
    <div>
      <form className="form-pc" onSubmit={handleAdd}>
        <input name="nom" placeholder="Nom" value={form.nom} onChange={handleChange} required />
        <input name="marque" placeholder="Marque" value={form.marque} onChange={handleChange} required />
        <input name="localisation" placeholder="Localisation" value={form.localisation} onChange={handleChange} required />
        <input name="maintenance" type="date" placeholder="Maintenance" value={form.maintenance} onChange={handleChange} required style={{ minWidth: 140 }} />
        <select name="statut" value={form.statut} onChange={handleChange}>
          <option>Opérationnel</option>
          <option>En panne</option>
        </select>
        <button type="submit">Ajouter</button>
      </form>
      <table className="table-pc">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Marque</th>
            <th>Statut</th>
            <th>Localisation</th>
            <th>Dernière maintenance</th>
          </tr>
        </thead>
        <tbody>
          {machines.map((m, idx) => (
            <tr key={idx}>
              <td>{m.nom}</td>
              <td>{m.marque}</td>
              <td className={m.statut === 'Opérationnel' ? 'status-ok' : 'status-ko'}>{m.statut}</td>
              <td>{m.localisation}</td>
              <td>{m.maintenance}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default GestionMachines; 