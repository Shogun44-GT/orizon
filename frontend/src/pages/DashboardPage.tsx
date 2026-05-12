import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../hooks/useAuth'
import api from '../services/api'

const INK = '#0D1117'
const PAPER = '#F7F6F2'
const ACCENT = '#2D6A4F'
const ACCENT2 = '#52B788'
const WARN = '#E76F51'
const MUTED = '#6B7280'
const BORDER = '#E5E3DC'

export default function DashboardPage() {
  const navigate = useNavigate()
  const { logout } = useAuthStore()
  const [stats, setStats] = useState<any>(null)
  const [formations, setFormations] = useState<any[]>([])
  const [activeNav, setActiveNav] = useState('overview')
  const [color, setColor] = useState('#52B788')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    Promise.all([api.get('/dashboard/stats'), api.get('/formations?limit=5')]).then(([s, f]) => {
      setStats(s.data)
      setFormations(f.data)
    })
  }, [])

  const copyCode = () => { setCopied(true); setTimeout(() => setCopied(false), 2000) }

  const sidebarItems = [
    { id: 'overview', icon: '📊', label: 'Vue d\'ensemble' },
    { id: 'conversations', icon: '💬', label: 'Conversations', badge: stats?.total_conversations ?? '…' },
    { id: 'formations', icon: '🎓', label: 'Formations' },
    { id: 'eco', icon: '🌿', label: 'Scoring Éco' },
    { id: 'souv', icon: '🔒', label: 'Souveraineté' },
  ]
  const configItems = [
    { id: 'widget', icon: '🎨', label: 'Apparence widget' },
    { id: 'integration', icon: '⚙️', label: 'Intégration' },
    { id: 'team', icon: '👥', label: 'Équipe' },
    { id: 'billing', icon: '💳', label: 'Abonnement' },
  ]

  const kpis = [
    { label: 'Conversations ce mois', value: stats?.total_conversations ?? '…', sub: '↑ +23% vs mois dernier', subColor: ACCENT2, borderColor: ACCENT2, icon: '💬' },
    { label: 'Formations recommandées', value: stats?.total_formations ?? '…', sub: '↑ +18% vs mois dernier', subColor: '#3B82F6', borderColor: '#3B82F6', icon: '🎓' },
    { label: 'Score éco moyen (/ 10)', value: stats?.score_eco_moyen ?? '…', sub: '↑ +0.3 vs mois dernier', subColor: ACCENT2, borderColor: WARN, icon: '🌿' },
    { label: 'Formations conformes RGPD', value: '82%', sub: '↓ -2% vs mois dernier', subColor: WARN, borderColor: '#8B5CF6', icon: '🔒' },
  ]

  const barData = [
    { jour: 'Lun', h: 55, dark: true }, { jour: 'Mar', h: 70, dark: false },
    { jour: 'Mer', h: 45, dark: true }, { jour: 'Jeu', h: 85, dark: false },
    { jour: 'Ven', h: 95, dark: false }, { jour: 'Sam', h: 60, dark: true },
    { jour: 'Dim', h: 38, dark: true },
  ]

  const donutSegments = [
    { color: ACCENT2, da: '113 170', do_: '0', label: 'Data & IA', pct: '40%' },
    { color: ACCENT, da: '68 215', do_: '-113', label: 'Dev Web', pct: '24%' },
    { color: '#3B82F6', da: '57 226', do_: '-181', label: 'Design', pct: '20%' },
    { color: WARN, da: '45 238', do_: '-238', label: 'Autre', pct: '16%' },
  ]

  const recentConvs = [
    { id: '#1847', ago: 'Il y a 5 min', intent: 'Data Science · Intermédiaire', nb: '3 formations', eco: '8.2 / A', souv: '7.8 / B', status: 'Converti', statusColor: 'green' },
    { id: '#1846', ago: 'Il y a 12 min', intent: 'Dev Web · Débutant', nb: '4 formations', eco: '6.5 / B', souv: '5.9 / C', status: 'En cours', statusColor: 'orange' },
    { id: '#1845', ago: 'Il y a 28 min', intent: 'Design UX · Avancé', nb: '2 formations', eco: '9.1 / A', souv: '8.4 / A', status: 'Converti', statusColor: 'green' },
    { id: '#1844', ago: 'Il y a 1h', intent: 'Marketing Digital · Débutant', nb: '5 formations', eco: '4.2 / C', souv: '3.8 / D', status: 'Consulté', statusColor: 'blue' },
    { id: '#1843', ago: 'Il y a 2h', intent: 'Cybersécurité · Intermédiaire', nb: '3 formations', eco: '7.7 / B', souv: '8.1 / A', status: 'Converti', statusColor: 'green' },
  ]

  const tagStyle = (c: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      green: { bg: '#D1FAE5', color: '#065F46' },
      blue: { bg: '#DBEAFE', color: '#1E40AF' },
      orange: { bg: '#FEF3C7', color: '#92400E' },
    }
    const s = map[c] || map.green
    return { display: 'inline-block', padding: '3px 10px', borderRadius: 100, fontSize: '0.68rem', fontWeight: 700, background: s.bg, color: s.color }
  }

  const colorOptions = ['#52B788', '#3B82F6', '#8B5CF6', '#E76F51', '#F59E0B', '#EC4899']

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', background: PAPER }}>

      {/* ── SIDEBAR ── */}
      <div style={{ background: INK, padding: '28px 16px', display: 'flex', flexDirection: 'column', gap: 4 }}>

        <div style={{ padding: '0 12px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', marginBottom: 8 }}>
          <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '1.2rem', color: '#fff', letterSpacing: -0.5 }}>ORI<span style={{ color: ACCENT2 }}>ZON</span></span>
        </div>

        <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '1.5px', color: 'rgba(255,255,255,0.25)', padding: '12px 12px 6px', textTransform: 'uppercase', fontFamily: 'Syne,sans-serif' }}>Navigation</div>
        {sidebarItems.map(item => (
          <div key={item.id} onClick={() => setActiveNav(item.id)}
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, color: activeNav === item.id ? '#fff' : 'rgba(255,255,255,0.5)', background: activeNav === item.id ? ACCENT : 'transparent', cursor: 'pointer', fontSize: '0.83rem', fontWeight: activeNav === item.id ? 600 : 500, transition: 'all 0.18s' }}>
            <span style={{ fontSize: '1rem', width: 20, textAlign: 'center' }}>{item.icon}</span>
            <span style={{ flex: 1 }}>{item.label}</span>
            {'badge' in item && <span style={{ marginLeft: 'auto', background: ACCENT2, color: INK, fontSize: '0.65rem', fontWeight: 700, padding: '2px 7px', borderRadius: 100 }}>{item.badge}</span>}
          </div>
        ))}

        <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '1.5px', color: 'rgba(255,255,255,0.25)', padding: '12px 12px 6px', textTransform: 'uppercase', fontFamily: 'Syne,sans-serif' }}>Configuration</div>
        {configItems.map(item => (
          <div key={item.id} onClick={() => setActiveNav(item.id)}
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, color: activeNav === item.id ? '#fff' : 'rgba(255,255,255,0.5)', background: activeNav === item.id ? ACCENT : 'transparent', cursor: 'pointer', fontSize: '0.83rem', fontWeight: activeNav === item.id ? 600 : 500, transition: 'all 0.18s' }}>
            <span style={{ fontSize: '1rem', width: 20, textAlign: 'center' }}>{item.icon}</span>
            {item.label}
          </div>
        ))}

        <div style={{ marginTop: 'auto', padding: '14px 12px', background: 'rgba(255,255,255,0.05)', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, background: ACCENT2, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne,sans-serif', fontSize: '0.7rem', fontWeight: 800, color: INK }}>EU</div>
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#fff' }}>Eduniverse</div>
            <div style={{ fontSize: '0.68rem', color: ACCENT2 }}>Plan Pro · Actif</div>
          </div>
        </div>
      </div>

      {/* ── MAIN ── */}
      <div style={{ padding: '36px 40px', overflowY: 'auto' }}>

        {/* Topbar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
          <div>
            <div style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.6rem', fontWeight: 800, color: INK }}>Vue d'ensemble</div>
            <div style={{ fontSize: '0.85rem', color: MUTED, marginTop: 2 }}>Tableau de bord Orizon — Derniers 30 jours</div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => navigate('/chat')} style={{ padding: '10px 20px', borderRadius: 100, background: 'transparent', color: INK, border: `1.5px solid ${BORDER}`, fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans,sans-serif' }}>← Retour au chat</button>
            <button style={{ padding: '10px 20px', borderRadius: 100, background: INK, color: '#fff', border: 'none', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans,sans-serif' }}>+ Ajouter formations</button>
          </div>
        </div>

        {/* KPI Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 28 }}>
          {kpis.map((k, i) => (
            <div key={i} style={{ background: '#fff', border: `1px solid ${BORDER}`, borderRadius: 16, padding: '22px 24px', position: 'relative', overflow: 'hidden', cursor: 'default' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: k.borderColor }} />
              <div style={{ fontSize: '1.4rem', marginBottom: 12 }}>{k.icon}</div>
              <div style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.9rem', fontWeight: 800, color: INK, lineHeight: 1, marginBottom: 4 }}>{k.value}</div>
              <div style={{ fontSize: '0.78rem', color: MUTED }}>{k.label}</div>
              <div style={{ fontSize: '0.72rem', fontWeight: 600, marginTop: 8, color: k.subColor }}>{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Charts row */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 24 }}>

          {/* Bar chart */}
          <div style={{ background: '#fff', border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div>
                <div style={{ fontFamily: 'Syne,sans-serif', fontSize: '0.95rem', fontWeight: 700, color: INK }}>Conversations par jour</div>
                <div style={{ fontSize: '0.75rem', color: MUTED, marginTop: 2 }}>Activité du widget sur votre site</div>
              </div>
              <div style={{ background: PAPER, border: `1px solid ${BORDER}`, borderRadius: 100, padding: '4px 12px', fontSize: '0.72rem', fontWeight: 600, color: MUTED }}>7 derniers jours</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120 }}>
              {barData.map(b => (
                <div key={b.jour} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
                  <div style={{ width: '100%', height: `${b.h}%`, background: b.dark ? ACCENT : ACCENT2, borderRadius: '6px 6px 0 0', cursor: 'pointer', transition: 'opacity .2s' }}
                    onMouseEnter={e => (e.currentTarget.style.opacity = '0.8')}
                    onMouseLeave={e => (e.currentTarget.style.opacity = '1')} />
                  <div style={{ fontSize: '0.65rem', color: MUTED }}>{b.jour}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Donut chart */}
          <div style={{ background: '#fff', border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24 }}>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontFamily: 'Syne,sans-serif', fontSize: '0.95rem', fontWeight: 700, color: INK }}>Domaines recherchés</div>
              <div style={{ fontSize: '0.75rem', color: MUTED, marginTop: 2 }}>Répartition des intentions</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <svg viewBox="0 0 120 120" width="120" height="120">
                <circle cx="60" cy="60" r="45" fill="none" stroke={PAPER} strokeWidth="18" />
                {donutSegments.map((s, i) => (
                  <circle key={i} cx="60" cy="60" r="45" fill="none" stroke={s.color} strokeWidth="18"
                    strokeDasharray={s.da} strokeDashoffset={s.do_} transform="rotate(-90 60 60)" />
                ))}
                <text x="60" y="64" textAnchor="middle" fontFamily="Syne" fontSize="10" fontWeight="800" fill={INK}>{stats?.total_conversations ?? '0'}</text>
              </svg>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%' }}>
                {donutSegments.map(s => (
                  <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem', color: INK }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.color, flexShrink: 0 }} />
                    <span style={{ flex: 1 }}>{s.label}</span>
                    <span style={{ fontWeight: 700 }}>{s.pct}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Conversations table */}
        <div style={{ background: '#fff', border: `1px solid ${BORDER}`, borderRadius: 16, overflow: 'hidden', marginBottom: 24 }}>
          <div style={{ padding: '20px 24px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${BORDER}` }}>
            <div style={{ fontFamily: 'Syne,sans-serif', fontSize: '0.95rem', fontWeight: 700 }}>Conversations récentes</div>
            <input placeholder="🔍 Rechercher..." style={{ background: PAPER, border: `1px solid ${BORDER}`, borderRadius: 100, padding: '6px 14px', fontSize: '0.78rem', fontFamily: 'DM Sans,sans-serif', color: INK, outline: 'none', width: 180 }} />
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: PAPER }}>
                {['Utilisateur', 'Intention détectée', 'Recommandations', 'Score éco moy.', 'Score souv. moy.', 'Statut'].map(h => (
                  <th key={h} style={{ padding: '10px 20px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 700, color: MUTED, letterSpacing: '0.5px', textTransform: 'uppercase', borderBottom: `1px solid ${BORDER}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentConvs.map((c, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${PAPER}` }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#F8FBF8')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: '12px 20px', fontSize: '0.82rem' }}>
                    <strong>Utilisateur {c.id}</strong><br />
                    <span style={{ fontSize: '0.72rem', color: MUTED }}>{c.ago}</span>
                  </td>
                  <td style={{ padding: '12px 20px', fontSize: '0.82rem', color: INK }}>{c.intent}</td>
                  <td style={{ padding: '12px 20px', fontSize: '0.82rem', color: INK }}>{c.nb}</td>
                  <td style={{ padding: '12px 20px' }}><span style={tagStyle('green')}>{c.eco}</span></td>
                  <td style={{ padding: '12px 20px' }}><span style={tagStyle(c.souv.includes('D') ? 'orange' : 'green')}>{c.souv}</span></td>
                  <td style={{ padding: '12px 20px' }}><span style={tagStyle(c.statusColor)}>{c.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Integration card */}
        <div style={{ background: INK, borderRadius: 16, padding: 28, color: '#fff' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <div style={{ fontFamily: 'Syne,sans-serif', fontSize: '1rem', fontWeight: 700 }}>Intégration en 1 ligne</div>
              <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>Copiez ce snippet dans le &lt;head&gt; de votre site</div>
            </div>
            <button onClick={copyCode} style={{ background: ACCENT2, color: INK, border: 'none', borderRadius: 100, padding: '7px 16px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'Syne,sans-serif', transition: 'transform 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
              {copied ? '✓ Copié !' : 'Copier le code'}
            </button>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '16px 18px', fontFamily: 'Courier New, monospace', fontSize: '0.78rem', color: ACCENT2, lineHeight: 1.6, marginBottom: 20 }}>
            <span style={{ color: 'rgba(255,255,255,0.3)' }}>&lt;!-- Widget Orizon — Eduniverse --&gt;</span>{'\n'}
            <span style={{ color: '#93C5FD' }}>&lt;script</span>{'\n'}
            {'  '}<span style={{ color: '#FCA5A5' }}>src</span>=<span style={{ color: ACCENT2 }}>"https://cdn.orizon.ai/widget.js"</span>{'\n'}
            {'  '}<span style={{ color: '#FCA5A5' }}>data-key</span>=<span style={{ color: ACCENT2 }}>"ok_live_eu_a8f2d9c1e4b7"</span>{'\n'}
            {'  '}<span style={{ color: '#FCA5A5' }}>data-color</span>=<span style={{ color: ACCENT2 }}>"{color}"</span>{'\n'}
            {'  '}<span style={{ color: '#FCA5A5' }}>data-lang</span>=<span style={{ color: ACCENT2 }}>"fr"</span>{'\n'}
            {'  '}<span style={{ color: '#FCA5A5' }}>async</span>{'\n'}
            <span style={{ color: '#93C5FD' }}>&gt;&lt;/script&gt;</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              { label: 'Nom affiché du bot', val: 'Orizon · Assistant IA', ph: 'Nom du chatbot' },
              { label: 'Message d\'accueil', val: 'Bonjour ! Je vous aide à trouver votre formation idéale 👋', ph: 'Message' },
            ].map(f => (
              <div key={f.label}>
                <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>{f.label}</label>
                <input defaultValue={f.val} placeholder={f.ph} style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '9px 12px', color: '#fff', fontFamily: 'DM Sans,sans-serif', fontSize: '0.82rem', outline: 'none', boxSizing: 'border-box' }} />
              </div>
            ))}
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Couleur principale</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {colorOptions.map(c => (
                  <div key={c} onClick={() => setColor(c)}
                    style={{ width: 28, height: 28, borderRadius: '50%', background: c, cursor: 'pointer', border: color === c ? '2px solid #fff' : '2px solid transparent', transform: color === c ? 'scale(1.15)' : 'scale(1)', transition: 'all 0.15s' }} />
                ))}
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Langue du widget</label>
              <input defaultValue="Français (fr)" style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '9px 12px', color: '#fff', fontFamily: 'DM Sans,sans-serif', fontSize: '0.82rem', outline: 'none', boxSizing: 'border-box' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
