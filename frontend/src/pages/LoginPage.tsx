import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../hooks/useAuth'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { login, isLoading } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await login(email, password)
      toast.success('Connexion réussie !')
      navigate('/chat')
    } catch {
      toast.error('Email ou mot de passe incorrect')
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left — Branding */}
      <div className="hidden lg:flex w-1/2 bg-orizon-dark flex-col justify-between p-12">
        <div className="flex items-center gap-3">
          <span className="font-syne font-black text-2xl text-white">ORI<span className="text-orizon-mint">ZON</span></span>
        </div>
        <div>
          <h1 className="font-syne font-black text-5xl text-white leading-tight mb-4">
            Votre orientation<br /><span className="text-orizon-mint">e-learning</span><br />intelligente
          </h1>
          <p className="text-gray-400 text-lg leading-relaxed">
            Recommandations personnalisées avec scoring écologique et souveraineté des données.
          </p>
        </div>
        <div className="flex gap-6">
          <div className="text-center">
            <div className="font-syne font-black text-3xl text-orizon-mint">40+</div>
            <div className="text-gray-500 text-sm">Formations</div>
          </div>
          <div className="text-center">
            <div className="font-syne font-black text-3xl text-orizon-mint">100%</div>
            <div className="text-gray-500 text-sm">RGPD conforme</div>
          </div>
          <div className="text-center">
            <div className="font-syne font-black text-3xl text-orizon-mint">IA</div>
            <div className="text-gray-500 text-sm">Propulsée par Mistral</div>
          </div>
        </div>
      </div>

      {/* Right — Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 text-center">
            <span className="font-syne font-black text-3xl text-orizon-dark">ORI<span className="text-orizon-mint">ZON</span></span>
          </div>
          <h2 className="font-syne font-bold text-2xl text-orizon-dark mb-2">Connexion</h2>
          <p className="text-gray-500 text-sm mb-8">Accédez à votre assistant e-learning</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orizon-mint transition-colors"
                placeholder="vous@email.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Mot de passe</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orizon-mint transition-colors"
                placeholder="••••••••"
                required
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-orizon-dark text-white py-3 rounded-xl font-semibold text-sm hover:bg-orizon-green transition-all disabled:opacity-50"
            >
              {isLoading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Pas encore de compte ?{' '}
            <Link to="/register" className="text-orizon-green font-semibold hover:underline">
              S'inscrire
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
