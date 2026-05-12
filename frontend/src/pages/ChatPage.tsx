import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../hooks/useAuth'
import api from '../services/api'
import toast from 'react-hot-toast'

interface Formation {
  id: number; nom: string; plateforme: string; domaine: string
  niveau: string; duree_heures: number; prix_euros: number
  score_ecologique: number; score_souverain: number; score_global: number
  grade_eco: string; grade_souverain: string; lien_url?: string
}
interface ChatMsg { role: 'user' | 'assistant'; contenu: string; formations?: Formation[] }

const GRADE_COLOR: Record<string, string> = {
  A: '#52B788', B: '#95D5B2', C: '#F4A261', D: '#E76F51', F: '#d62828'
}
const CHIPS = ['Voir le détail des scores', 'Budget < 50€', 'Formation courte', 'Certifiante']

function ScorePill({ label, grade, score }: { label: string; grade: string; score: number }) {
  return (
    <div style={{ flex: 1, background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '6px 8px', textAlign: 'center' }}>
      <div style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.4)', marginBottom: 2, letterSpacing: '0.5px', textTransform: 'uppercase' as const }}>{label}</div>
      <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', fontWeight: 800, color: GRADE_COLOR[grade] || '#fff' }}>{grade}</div>
      <div style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.3)' }}>{score}/10</div>
    </div>
  )
}

function RecoCard({ f }: { f: Formation }) {
  return (
    <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(82,183,136,0.3)', borderRadius: 12, padding: 12, marginTop: 6 }}>
      <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#fff', fontSize: '0.82rem', marginBottom: 2 }}>{f.nom}</div>
      <div style={{ fontSize: '0.72rem', color: '#52B788', marginBottom: 10 }}>{f.plateforme} · {f.duree_heures}h · {f.prix_euros === 0 ? 'Gratuit' : `${f.prix_euros}€`}</div>
      <div style={{ display: 'flex', gap: 8 }}>
        <ScorePill label="Écologie" grade={f.grade_eco} score={f.score_ecologique} />
        <ScorePill label="Souverain" grade={f.grade_souverain} score={f.score_souverain} />
        <ScorePill label="Global" grade={f.score_global >= 8 ? 'A' : f.score_global >= 6 ? 'B' : 'C'} score={f.score_global} />
      </div>
      {f.lien_url && (
        <a href={f.lien_url} target="_blank" rel="noopener noreferrer"
          style={{ display: 'block', marginTop: 8, textAlign: 'center' as const, fontSize: '0.72rem', color: '#52B788', textDecoration: 'none' }}>
          Voir la formation →
        </a>
      )}
    </div>
  )
}

export default function ChatPage() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: 'assistant', contenu: "Bonjour ! Je suis Orizon, votre conseiller en formations en ligne 👋\n\nJe vous aide à trouver le parcours qui vous correspond vraiment — en tenant compte de votre niveau, votre budget, et même l'impact écologique des plateformes.\n\nQuel domaine vous intéresse le plus ?" },
  ])
  const [input, setInput] = useState('')
  const [convId, setConvId] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState<any[]>([])
  const msgsEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => { msgsEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading])
  useEffect(() => { api.get('/chat/history').then(r => setHistory(r.data)).catch(() => {}) }, [])

  const sendMsg = async (text: string) => {
    if (!text.trim() || loading) return
    setMessages(p => [...p, { role: 'user', contenu: text }])
    setInput('')
    setLoading(true)
    try {
      const { data } = await api.post('/chat/message', { contenu: text, conversation_id: convId })
      setConvId(data.conversation_id)
      setMessages(p => [...p, { role: 'assistant', contenu: data.message.contenu, formations: data.formations_recommandees }])
      api.get('/chat/history').then(r => setHistory(r.data)).catch(() => {})
    } catch { toast.error('Erreur de connexion') }
    setLoading(false)
  }

  const loadConv = async (id: number) => {
    try {
      const { data } = await api.get(`/chat/history/${id}`)
      setConvId(id)
      setMessages(data.messages.map((m: any) => ({ role: m.role, contenu: m.contenu })))
    } catch { toast.error('Erreur') }
  }

  const initials = user ? `${user.prenom[0]}${user.nom[0]}`.toUpperCase() : 'JM'

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 420px', minHeight: '100vh', fontFamily: 'DM Sans, sans-serif' }}>

      {/* ── GAUCHE : Faux site client ── */}
      <div style={{ background: '#FAFAFA', padding: '40px 60px', borderRight: '1px solid #E5E3DC', position: 'relative', overflow: 'hidden' }}>

        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', fontFamily: 'Syne,sans-serif', fontSize: '5rem', fontWeight: 800, color: 'rgba(0,0,0,0.03)', pointerEvents: 'none', whiteSpace: 'nowrap', letterSpacing: -2 }}>SITE CLIENT</div>

        {/* Faux nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
          <div style={{ width: 36, height: 36, background: '#0D1117', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne,sans-serif', color: '#fff', fontSize: '0.75rem', fontWeight: 800 }}>EU</div>
          <strong style={{ fontFamily: 'Syne,sans-serif', fontSize: '0.9rem' }}>Eduniverse</strong>
          <div style={{ display: 'flex', gap: 20, marginLeft: 'auto' }}>
            {['Formations', 'Certifications', 'Prix', 'Blog'].map(l => <a key={l} href="#" style={{ fontSize: '0.82rem', color: '#6B7280', textDecoration: 'none' }}>{l}</a>)}
          </div>
          <button onClick={() => navigate('/dashboard')} style={{ marginLeft: 8, background: '#0D1117', color: '#fff', border: 'none', borderRadius: 100, padding: '7px 16px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'Syne,sans-serif' }}>Dashboard →</button>
          <button onClick={() => { logout(); navigate('/login') }} style={{ background: 'transparent', color: '#6B7280', border: '1px solid #E5E3DC', borderRadius: 100, padding: '7px 16px', fontSize: '0.75rem', cursor: 'pointer' }}>Déconnexion</button>
        </div>

        {/* Hero */}
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: '2.2rem', fontWeight: 800, lineHeight: 1.2, marginBottom: 12, color: '#0D1117' }}>
            Trouvez votre<br /><em style={{ fontStyle: 'normal', color: '#2D6A4F' }}>formation idéale</em><br />en e-learning
          </h1>
          <p style={{ color: '#6B7280', fontSize: '0.95rem', maxWidth: 480, lineHeight: 1.6 }}>Des milliers de cours disponibles en ligne. Comparez, choisissez et progressez à votre rythme.</p>
        </div>

        {/* Course cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 32 }}>
          {[{ emoji: '🐍', bg: '#EFF6FF', title: 'Python pour la Data Science', meta: '42h · Débutant · 49€' },
            { emoji: '⚡', bg: '#F0FDF4', title: 'React.js Avancé', meta: '28h · Intermédiaire · 39€' },
            { emoji: '🤖', bg: '#FFF7ED', title: 'Machine Learning & IA', meta: '65h · Avancé · 89€' }].map(c => (
            <div key={c.title} style={{ background: '#fff', border: '1px solid #E5E3DC', borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ height: 80, background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem' }}>{c.emoji}</div>
              <div style={{ padding: 12 }}>
                <div style={{ fontFamily: 'Syne,sans-serif', fontSize: '0.8rem', fontWeight: 700, marginBottom: 4 }}>{c.title}</div>
                <div style={{ fontSize: '0.72rem', color: '#6B7280' }}>{c.meta}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Historique */}
        {history.length > 0 && (
          <div>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#9CA3AF', marginBottom: 8, letterSpacing: 1, textTransform: 'uppercase' as const }}>Conversations récentes</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {history.slice(0, 3).map((c: any) => (
                <div key={c.id} onClick={() => loadConv(c.id)} style={{ background: '#fff', border: '1px solid #E5E3DC', borderRadius: 10, padding: '10px 14px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.82rem', color: '#0D1117', fontWeight: 500 }}>{c.titre}</span>
                  <span style={{ fontSize: '0.7rem', color: '#9CA3AF' }}>{new Date(c.created_at).toLocaleDateString('fr')}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bulle widget */}
        <div style={{ position: 'absolute', bottom: 32, right: 32, width: 56, height: 56, background: '#0D1117', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 20px rgba(13,17,23,0.35)', zIndex: 10 }}
          onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.08)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="#52B788"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" /></svg>
          <div style={{ position: 'absolute', top: -2, right: -2, width: 16, height: 16, background: '#E76F51', borderRadius: '50%', border: '2px solid #FAFAFA', fontSize: '0.55rem', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>1</div>
        </div>
      </div>

      {/* ── DROITE : Widget panel dark ── */}
      <div style={{ background: '#0D1117', display: 'flex', flexDirection: 'column', height: '100vh', position: 'sticky', top: 0 }}>

        {/* Header widget */}
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 38, height: 38, background: '#2D6A4F', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne,sans-serif', fontSize: '0.8rem', fontWeight: 800, color: '#fff', flexShrink: 0 }}>OZ</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'Syne,sans-serif', fontSize: '0.9rem', fontWeight: 700, color: '#fff' }}>Orizon · Assistant IA</div>
            <div style={{ fontSize: '0.72rem', color: '#52B788', display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 6, height: 6, background: '#52B788', borderRadius: '50%', display: 'inline-block', animation: 'pulse 2s infinite' }} />
              En ligne — Intégré sur Eduniverse
            </div>
          </div>
          <button style={{ width: 28, height: 28, background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '50%', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}
            onClick={() => { logout(); navigate('/login') }}>✕</button>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 14 }} className="chat-scroll">
          {messages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, maxWidth: '90%', alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: msg.role === 'user' ? '#52B788' : '#2D6A4F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 700, color: msg.role === 'user' ? '#0D1117' : '#fff', flexShrink: 0, marginTop: 2 }}>
                {msg.role === 'user' ? initials : 'OZ'}
              </div>
              <div>
                <div style={{
                  background: msg.role === 'user' ? '#52B788' : 'rgba(255,255,255,0.07)',
                  borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                  padding: '10px 14px', fontSize: '0.82rem',
                  color: msg.role === 'user' ? '#0D1117' : 'rgba(255,255,255,0.88)',
                  lineHeight: 1.5, fontWeight: msg.role === 'user' ? 500 : 400,
                }} dangerouslySetInnerHTML={{ __html: msg.contenu.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                {msg.formations?.map(f => <RecoCard key={f.id} f={f} />)}
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: 'flex', gap: 8, maxWidth: '90%' }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#2D6A4F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 700, color: '#fff' }}>OZ</div>
              <div style={{ background: 'rgba(255,255,255,0.07)', borderRadius: '14px 14px 14px 4px', padding: '10px 14px', display: 'flex', gap: 4, alignItems: 'center' }}>
                {[0, 200, 400].map(d => <span key={d} style={{ width: 6, height: 6, background: '#52B788', borderRadius: '50%', display: 'inline-block', animation: `bounce 1.2s ${d}ms infinite` }} />)}
              </div>
            </div>
          )}
          <div ref={msgsEndRef} />
        </div>

        {/* Chips */}
        <div style={{ padding: '0 16px 12px', display: 'flex', flexWrap: 'wrap' as const, gap: 6 }}>
          {CHIPS.map(chip => (
            <button key={chip} onClick={() => sendMsg(chip)}
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 100, padding: '6px 12px', fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#52B788'; e.currentTarget.style.color = '#0D1117'; e.currentTarget.style.borderColor = '#52B788'; e.currentTarget.style.fontWeight = '700' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; e.currentTarget.style.fontWeight = '400' }}
            >{chip}</button>
          ))}
        </div>

        {/* Input zone */}
        <div style={{ padding: '12px 16px 16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 100, padding: '8px 8px 8px 16px' }}>
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMsg(input)}
              placeholder="Posez votre question..."
              style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: '#fff', fontFamily: 'DM Sans,sans-serif', fontSize: '0.83rem' }} />
            <button onClick={() => sendMsg(input)} disabled={!input.trim() || loading}
              style={{ width: 32, height: 32, background: '#52B788', border: 'none', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, opacity: (!input.trim() || loading) ? 0.4 : 1, transition: 'transform 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#0D1117"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" /></svg>
            </button>
          </div>
          <p style={{ textAlign: 'center', fontSize: '0.65rem', color: 'rgba(255,255,255,0.2)', marginTop: 8, letterSpacing: '0.3px' }}>
            Propulsé par <span style={{ color: '#52B788', fontWeight: 600 }}>Orizon AI</span> · Scoring éco & souverain inclus
          </p>
        </div>
      </div>

      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        @keyframes bounce{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-6px);opacity:1}}
        .chat-scroll::-webkit-scrollbar{width:4px}
        .chat-scroll::-webkit-scrollbar-thumb{background:rgba(255,255,255,.1);border-radius:2px}
      `}</style>
    </div>
  )
}
