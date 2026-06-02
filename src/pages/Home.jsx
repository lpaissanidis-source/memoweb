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
    <>
      <style>{`
        .home-wrap {
          font-family: 'Atkinson Hyperlegible', sans-serif;
          color: #2B2118;
          background: #FAF6EE;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 48px 24px;
          box-sizing: border-box;
        }
        .home-header {
          text-align: center;
          margin-bottom: 56px;
          max-width: 680px;
        }
        .home-eyebrow {
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #C84B31;
          margin-bottom: 24px;
        }
        .home-title {
          font-family: 'Fraunces', Georgia, serif;
          font-size: 56px;
          font-weight: 500;
          margin: 0 0 16px 0;
          line-height: 1.05;
          letter-spacing: -0.02em;
        }
        .home-subtitle {
          font-size: 21px;
          color: #6B5D4E;
          margin: 0;
        }
        .games-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
          max-width: 880px;
          width: 100%;
        }
        .game-btn {
          background: white;
          border: 2px solid #D9CCB5;
          border-radius: 20px;
          padding: 36px 24px 32px;
          cursor: pointer;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
          min-height: 260px;
          transition: all 200ms ease;
          box-shadow: 0 3px 0 0 #D9CCB5;
          font-family: inherit;
          width: 100%;
        }
        .game-icon {
          width: 92px;
          height: 92px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 48px;
          flex-shrink: 0;
        }
        .game-name {
          font-family: 'Fraunces', Georgia, serif;
          font-size: 28px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #2B2118;
          margin-bottom: 10px;
        }
        .game-desc {
          font-size: 16px;
          color: #6B5D4E;
          line-height: 1.45;
          margin-bottom: 14px;
        }
        .game-duration {
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }

        @media (max-width: 560px) {
          .home-title { font-size: 38px; }
          .home-subtitle { font-size: 18px; }
          .home-header { margin-bottom: 36px; }
          .games-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .game-btn {
            flex-direction: row;
            text-align: left;
            padding: 24px 20px;
            min-height: unset;
            gap: 16px;
          }
          .game-icon {
            width: 72px;
            height: 72px;
            font-size: 36px;
          }
          .game-name { font-size: 22px; margin-bottom: 6px; }
          .game-desc { font-size: 15px; margin-bottom: 8px; }
        }
      `}</style>

      <div className="home-wrap">
        <header className="home-header">
          <div className="home-eyebrow">Memoria · Sesión de hoy</div>
          <h1 className="home-title">¿Con cuál empezamos?</h1>
          <p className="home-subtitle">Elegí un ejercicio. Diez minutos alcanzan.</p>
        </header>

        <div className="games-grid">
          {GAMES.map(game => (
            <button
              key={game.id}
              className="game-btn"
              onClick={() => navigate(game.path)}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = `0 7px 0 0 ${game.accent}`;
                e.currentTarget.style.borderColor = game.accent;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 3px 0 0 #D9CCB5';
                e.currentTarget.style.borderColor = '#D9CCB5';
              }}
            >
              <div className="game-icon" style={{ background: game.bg }}>{game.icon}</div>
              <div>
                <div className="game-name">{game.name}</div>
                <div className="game-desc">{game.description}</div>
                <div className="game-duration" style={{ color: game.accent }}>{game.duration}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
