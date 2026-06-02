import { useNavigate } from 'react-router-dom';

const GAMES = [
  { id: 'memotest',  name: 'Memotest',       description: 'Encontrá las parejas de cartas dadas vuelta', icon: '🎴', duration: '3 a 8 min', path: '/memotest', available: true,  accent: '#C84B31', bg: '#F1D4C9' },
  { id: 'secuencia', name: 'Secuencia',       description: 'Repetí los números en el orden correcto',     icon: '🔢', duration: '5 min',    path: '/secuencia', available: true,  accent: '#7A8C3E', bg: '#E2E8C9' },
  { id: 'palabras',  name: 'Palabras',        description: 'Completá las palabras a las que les faltan letras', icon: '📝', duration: '5 min', path: '/palabras', available: true, accent: '#B8862C', bg: '#EFDFB8' },
  { id: 'caras',     name: 'Caras y Nombres', description: 'Recordá los nombres de las caras que viste', icon: '👥', duration: '7 min',    path: '/caras',     available: true,  accent: '#9B6B4B', bg: '#E8D5C2' },
];

export default function Home() {
  const navigate = useNavigate();
  return (
    <div style={{ fontFamily: "'Atkinson Hyperlegible', sans-serif", color: '#2B2118', background: '#FAF6EE', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 24px', boxSizing: 'border-box' }}>
      <header style={{ textAlign: 'center', marginBottom: 56, maxWidth: 680 }}>
        <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#C84B31', marginBottom: 24 }}>Memoria · Sesión de hoy</div>
        <h1 style={{ fontFamily: "'Fraunces', Georgia, serif", fontSize: 56, fontWeight: 500, margin: '0 0 16px 0', lineHeight: 1.05, letterSpacing: '-0.02em' }}>¿Con cuál empezamos?</h1>
        <p style={{ fontSize: 21, color: '#6B5D4E', margin: 0 }}>Elegí un ejercicio. Diez minutos alcanzan.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 24, maxWidth: 880, width: '100%' }}>
        {GAMES.map(game => (
          <button
            key={game.id}
            onClick={() => navigate(game.path)}
            style={{ background: 'white', border: '2px solid #D9CCB5', borderRadius: 20, padding: '36px 24px 32px', cursor: 'pointer', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, minHeight: 260, transition: 'all 200ms ease', boxShadow: '0 3px 0 0 #D9CCB5', fontFamily: 'inherit' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 7px 0 0 ${game.accent}`; e.currentTarget.style.borderColor = game.accent; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 3px 0 0 #D9CCB5'; e.currentTarget.style.borderColor = '#D9CCB5'; }}
          >
            <div style={{ width: 92, height: 92, borderRadius: '50%', background: game.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>{game.icon}</div>
            <div>
              <div style={{ fontFamily: "'Fraunces', Georgia, serif", fontSize: 28, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#2B2118', marginBottom: 10 }}>{game.name}</div>
              <div style={{ fontSize: 16, color: '#6B5D4E', lineHeight: 1.45, marginBottom: 14 }}>{game.description}</div>
              <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: game.accent }}>{game.duration}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
