import { useEffect, useState } from 'react'
import './Dashboard.css'

const ROLES = {
  ADMINISTRATEUR: 'Administrateur',
  ENSEIGNANT: 'Enseignant',
  RESPONSABLE_CLUB: 'Responsable de club',
  ETUDIANT: 'Étudiant',
}

const TYPES = {
  GRAND_AMPHI: 'Grand amphithéâtre',
  AMPHI: 'Amphithéâtre',
  SALLE_INFO: 'Salle informatique',
  SALLE_COURS: 'Salle de cours',
  SALLE_TRAVAIL: 'Salle de travail',
  MATERIEL: 'Matériel',
}

// Menu de chaque profil, d'après la matrice des permissions du cahier des charges
const MENU_ETUDIANT = ['Catalogue des ressources', 'Mes demandes']
const MENU_RESERVANT = ['Catalogue des ressources', 'Nouvelle réservation', 'Mes demandes']
const MENUS = {
  ETUDIANT: MENU_ETUDIANT,
  ENSEIGNANT: MENU_RESERVANT,
  RESPONSABLE_CLUB: MENU_RESERVANT,
  ADMINISTRATEUR: ['Catalogue des ressources', 'Demandes à valider', 'Gérer les ressources', 'Gérer les comptes'],
}

function Dashboard({ session, api, onLogout }) {
  const { user, token } = session
  const [type, setType] = useState('')
  const [ressources, setRessources] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  // Appelle GET /api/ressources (avec le filtre de type s'il est choisi)
  useEffect(() => {
    setChargement(true)
    setErreur('')
    api.get('/ressources', {
      params: type ? { type } : {},
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(({ data }) => setRessources(data))
      .catch(() => setErreur('Impossible de charger les ressources.'))
      .finally(() => setChargement(false))
  }, [type, token, api])

  return (
    <div className="tableau">
      <header className="barre">
        <span className="barre-marque">Smart Campus ESTF</span>
        <div className="barre-user">
          <span>{user.prenom} {user.name}</span>
          <span className="badge">{ROLES[user.role]}</span>
          <button onClick={onLogout}>Se déconnecter</button>
        </div>
      </header>

      <div className="corps">
        <nav className="menu" aria-label="Menu principal">
          {MENUS[user.role].map((item, i) => (
            <button key={item} className={i === 0 ? 'actif' : ''} disabled={i !== 0}>
              {item}
              {i !== 0 && <small>bientôt</small>}
            </button>
          ))}
        </nav>

        <main className="catalogue">
          <div className="entete">
            <h1>Catalogue des ressources</h1>
            <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Filtrer par type">
              <option value="">Tous les types</option>
              {Object.entries(TYPES).map(([valeur, nom]) => (
                <option key={valeur} value={valeur}>{nom}</option>
              ))}
            </select>
          </div>

          {erreur && <p className="erreur-liste" role="alert">{erreur}</p>}
          {chargement && <p>Chargement…</p>}
          {!chargement && !erreur && ressources.length === 0 && <p>Aucune ressource trouvée.</p>}

          <div className="cartes">
            {ressources.map((r) => (
              <article key={r.id} className="carte">
                <span className="type">{TYPES[r.type]}</span>
                <h2>{r.nom_ressource}</h2>
                <p>{r.localisation}</p>
                <p><strong>{r.capacite}</strong> {r.capacite > 1 ? 'places' : 'place'}</p>
                {r.equipements.length > 0 && (
                  <ul>
                    {r.equipements.map((e) => (
                      <li key={e.id}>{e.pivot.quantite} × {e.nom_equipement}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </main>
      </div>
    </div>
  )
}

export default Dashboard