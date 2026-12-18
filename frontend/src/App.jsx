import { useEffect, useState } from 'react'
import axios from 'axios'
import './App.css'
import Dashboard from './Dashboard.jsx'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: { Accept: 'application/json' },
})

const ETAPES = [
  ['Choisissez', 'une salle, un amphi ou du matériel'],
  ['Demandez', 'la date, les heures et le motif'],
  ['Suivez', 'la décision de l’administration'],
]

const CHIFFRES = [
  ['4', 'profils utilisateurs'],
  ['6', 'types de ressources'],
  ['08h–20h', 'horaires de réservation'],
]

function Oeil({ barre }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {barre && <path d="M4 4l16 16" />}
    </svg>
  )
}

function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [loading, setLoading] = useState(false)
  const [session, setSession] = useState(null) // { token, user }
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(true) // vérification du jeton au chargement

  // Au chargement : si un jeton est mémorisé, on demande /me pour le revalider
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setChecking(false)
      return
    }
    api.get('/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(({ data }) => setSession({ token, user: data.user }))
      .catch(() => localStorage.removeItem('token')) // jeton invalide ou expiré
      .finally(() => setChecking(false))
  }, [])

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/login', { email, password })
      localStorage.setItem('token', data.token)
      setSession(data)
      setPassword('')
    } catch (err) {
      setError(err.response?.data?.message ?? 'Serveur injoignable. Vérifiez qu’il est démarré.')
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    try {
      await api.post('/logout', null, {
        headers: { Authorization: `Bearer ${session.token}` },
      })
    } finally {
      localStorage.removeItem('token')
      setSession(null)
    }
  }

  if (checking) return null
  if (session) return <Dashboard session={session} api={api} onLogout={handleLogout} />

  return (
    <div className="page">
      <aside className="vitrine">
        <div className="marque">
          <span className="logo">SC</span>
          Smart Campus ESTF
        </div>

        <div>
          <h1>Réservez votre espace <span>à l’ESTF</span></h1>
          <p className="accroche">Salles, amphithéâtres et matériel pédagogique, sans conflit d’horaires.</p>
        </div>

        <ol className="parcours">
          {ETAPES.map(([titre, texte]) => (
            <li key={titre}><strong>{titre}</strong> {texte}</li>
          ))}
        </ol>

        <dl className="chiffres">
          {CHIFFRES.map(([valeur, nom]) => (
            <div key={nom}><dt>{valeur}</dt><dd>{nom}</dd></div>
          ))}
        </dl>
      </aside>

      <main className="contenu">
        {(
          <form className="boite" onSubmit={handleLogin}>
            <h2>Bon retour</h2>
            <p>Utilisez le compte fourni par l’administration.</p>

            <label htmlFor="email">Adresse e-mail</label>
            <input id="email" type="email" autoComplete="username" placeholder="prenom.nom@estf.ac.ma"
              value={email} onChange={(e) => setEmail(e.target.value)} required />

            <label htmlFor="password">Mot de passe</label>
            <div className="champ-mdp">
              <input id="password" type={visible ? 'text' : 'password'} autoComplete="current-password"
                value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="button" onClick={() => setVisible(!visible)}
                aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
                <Oeil barre={visible} />
              </button>
            </div>

            {error && <p className="erreur" role="alert">{error}</p>}

            <button className="principal" type="submit" disabled={loading}>
              {loading ? 'Connexion…' : 'Se connecter'}
            </button>
            <p className="aide">Pas de compte ? Contactez l’administration.</p>
          </form>
        )}
      </main>
    </div>
  )
}

export default App