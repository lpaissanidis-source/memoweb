import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * PARES v2 — Juego de memoria para adultos mayores
 *
 * Cambios desde v1:
 * - Pantalla intermedia de dificultad (12 / 16 / 20 cartas)
 * - Cartas un ~30% más grandes (max-width 900px, emojis 110px)
 * - Grid se adapta: 4x3 fácil, 4x4 intermedio, 5x4 desafío
 * - Botón "Cambiar dificultad" en pantalla de victoria
 */

const SYMBOLS = ['🌻', '🐱', '☕', '🍎', '🦋', '🌳', '🍋', '🐦', '🌙', '🏠'];

// Catálogo de juegos — los próximos 3 quedan como "próximamente"
const GAMES = [
  {
    id: 'memotest',
    name: 'Memotest',
    description: 'Encontrá las parejas de cartas dadas vuelta',
    icon: '🎴',
    duration: '3 a 8 min',
    available: true,
    accent: '#C84B31', // terracota
    bg: '#F1D4C9',
  },
  {
    id: 'secuencia',
    name: 'Secuencia',
    description: 'Repetí los números en el orden correcto',
    icon: '🔢',
    duration: '5 min',
    available: false,
    accent: '#7A8C3E', // verde oliva
    bg: '#E2E8C9',
  },
  {
    id: 'palabras',
    name: 'Palabras',
    description: 'Completá las palabras a las que les faltan letras',
    icon: '📝',
    duration: '5 min',
    available: false,
    accent: '#B8862C', // dorado
    bg: '#EFDFB8',
  },
  {
    id: 'caras',
    name: 'Caras y nombres',
    description: 'Recordá los nombres de las caras que viste',
    icon: '👥',
    duration: '7 min',
    available: false,
    accent: '#9B6B4B', // marrón cálido
    bg: '#E8D5C2',
  },
];

const LEVELS = [
  { id: 'easy', label: 'Fácil', pairs: 6, minutes: '~3 min', cols: 4 },
  { id: 'medium', label: 'Intermedio', pairs: 8, minutes: '~5 min', cols: 4 },
  { id: 'hard', label: 'Desafío', pairs: 10, minutes: '~8 min', cols: 5 },
];

// Mensajes de celebración — se elige uno al azar al ganar.
// Tono: cálido, alentador, sin infantilizar.
const CELEBRATIONS = [
  {
    title: '¡Excelente trabajo!',
    message: 'Tu memoria está en gran forma hoy.',
  },
  {
    title: '¡Lo lograste!',
    message: 'Cada partida te sale un poquito mejor.',
  },
  {
    title: '¡Qué memoria!',
    message: 'Seguí entrenando así, vas muy bien.',
  },
  {
    title: '¡Buenísimo!',
    message: 'Tu cabeza está bien afilada.',
  },
  {
    title: '¡Bárbaro!',
    message: 'Diez minutos al día y se nota la diferencia.',
  },
];

export default function Memotest() {
  const navigate = useNavigate();
  const [screen, setScreen] = useState('start'); // 'start' | 'difficulty' | 'playing' | 'won'
  const [level, setLevel] = useState(LEVELS[0]);
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [celebration, setCelebration] = useState(CELEBRATIONS[0]);
  const lastCelebrationIndex = useRef(-1);

  const startGame = (chosenLevel) => {
    const lvl = chosenLevel || level;
    setLevel(lvl);
    const symbols = SYMBOLS.slice(0, lvl.pairs);
    const deck = [...symbols, ...symbols]
      .map((s) => ({ s, r: Math.random() }))
      .sort((a, b) => a.r - b.r)
      .map((c, i) => ({ id: i, symbol: c.s }));
    setCards(deck);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setSeconds(0);
    setScreen('playing');
  };

  // Cronómetro
  useEffect(() => {
    if (screen !== 'playing') return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [screen]);

  // Comprobar pares
  useEffect(() => {
    if (flipped.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = flipped;
      if (cards[a].symbol === cards[b].symbol) {
        setTimeout(() => {
          setMatched((prev) => [...prev, a, b]);
          setFlipped([]);
        }, 700);
      } else {
        setTimeout(() => setFlipped([]), 1400);
      }
    }
  }, [flipped, cards]);

  // Victoria
  useEffect(() => {
    if (matched.length === level.pairs * 2 && screen === 'playing') {
      // Elegir un mensaje distinto al anterior
      const candidates = CELEBRATIONS.map((_, i) => i).filter(
        (i) => i !== lastCelebrationIndex.current
      );
      const newIndex =
        candidates[Math.floor(Math.random() * candidates.length)];
      lastCelebrationIndex.current = newIndex;
      setCelebration(CELEBRATIONS[newIndex]);
      setTimeout(() => setScreen('won'), 1000);
    }
  }, [matched, screen, level.pairs]);

  const handleCardClick = (i) => {
    if (flipped.length >= 2) return;
    if (flipped.includes(i) || matched.includes(i)) return;
    setFlipped((prev) => [...prev, i]);
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const pairsFound = matched.length / 2;

  return (
    <>
      <style>{`
        .pares-app {
          --bg: #FAF6EE;
          --bg-warm: #F4ECDB;
          --card-back: #E8DCC8;
          --card-back-deep: #D4C4A8;
          --card-pattern: #B8A382;
          --terracotta: #C84B31;
          --terracotta-deep: #A33B25;
          --terracotta-soft: #F1D4C9;
          --green: #5A7A3E;
          --green-soft: #DCE7C9;
          --text: #2B2118;
          --text-soft: #6B5D4E;
          --border: #D9CCB5;

          font-family: 'Atkinson Hyperlegible', system-ui, sans-serif;
          color: var(--text);
          background: var(--bg);
          min-height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          padding: 48px 24px;
          box-sizing: border-box;
          font-size: 19px;
          line-height: 1.5;
        }

        .pares-display {
          font-family: 'Fraunces', Georgia, serif;
          font-weight: 500;
          letter-spacing: -0.01em;
        }

        /* ============ START SCREEN ============ */
        .start-screen {
          max-width: 560px;
          width: 100%;
          text-align: center;
          padding: 80px 24px 40px;
          animation: fadeIn 600ms ease-out;
        }

        .eyebrow {
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--terracotta);
          margin-bottom: 24px;
        }

        .start-title {
          font-size: 88px;
          line-height: 1;
          margin: 0 0 32px 0;
          color: var(--text);
        }

        .start-description {
          font-size: 22px;
          line-height: 1.55;
          color: var(--text-soft);
          margin: 0 auto 56px;
          max-width: 440px;
        }

        .start-description strong {
          color: var(--text);
          font-weight: 700;
        }

        .primary-button {
          background: var(--terracotta);
          color: white;
          border: none;
          font-family: 'Atkinson Hyperlegible', sans-serif;
          font-size: 22px;
          font-weight: 700;
          padding: 22px 56px;
          border-radius: 14px;
          cursor: pointer;
          min-height: 72px;
          min-width: 240px;
          box-shadow: 0 4px 0 0 var(--terracotta-deep);
          transition: transform 150ms ease, box-shadow 150ms ease;
        }
        .primary-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 0 0 var(--terracotta-deep);
        }
        .primary-button:active {
          transform: translateY(2px);
          box-shadow: 0 2px 0 0 var(--terracotta-deep);
        }
        .primary-button:focus-visible {
          outline: 3px solid var(--terracotta-deep);
          outline-offset: 4px;
        }

        .secondary-button {
          background: transparent;
          color: var(--text-soft);
          border: 2px solid var(--border);
          font-family: 'Atkinson Hyperlegible', sans-serif;
          font-size: 19px;
          font-weight: 700;
          padding: 18px 36px;
          border-radius: 12px;
          cursor: pointer;
          min-height: 64px;
          transition: all 150ms ease;
        }
        .secondary-button:hover {
          background: var(--bg-warm);
          color: var(--text);
          border-color: var(--text-soft);
        }
        .secondary-button:focus-visible {
          outline: 3px solid var(--terracotta);
          outline-offset: 3px;
        }

        .footnote {
          margin-top: 40px;
          color: var(--text-soft);
          font-size: 17px;
        }

        /* ============ HOME SCREEN (menú de juegos) ============ */
        .home-screen {
          max-width: 880px;
          width: 100%;
          padding: 24px 8px 40px;
          animation: fadeIn 500ms ease-out;
        }

        .home-header {
          text-align: center;
          margin-bottom: 56px;
        }

        .home-title {
          font-size: 56px;
          line-height: 1.05;
          margin: 0 0 16px 0;
          letter-spacing: -0.02em;
        }

        .home-subtitle {
          font-size: 21px;
          color: var(--text-soft);
          margin: 0;
        }

        .games-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
        }

        .game-card {
          background: white;
          border: 2px solid var(--border);
          border-radius: 20px;
          padding: 36px 24px 32px;
          cursor: pointer;
          font-family: inherit;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 20px;
          min-height: 260px;
          transition: all 200ms ease;
          position: relative;
          overflow: hidden;
          box-shadow: 0 3px 0 0 var(--border);
        }

        .game-card.available {
          cursor: pointer;
        }

        .game-card.available:hover {
          transform: translateY(-4px);
          box-shadow: 0 7px 0 0 var(--game-accent, var(--terracotta-deep));
          border-color: var(--game-accent, var(--terracotta));
        }

        .game-card.available:active {
          transform: translateY(0);
          box-shadow: 0 3px 0 0 var(--game-accent, var(--terracotta-deep));
        }

        .game-card.available:focus-visible {
          outline: 3px solid var(--game-accent, var(--terracotta));
          outline-offset: 3px;
        }

        .game-card.coming-soon {
          cursor: not-allowed;
          opacity: 0.72;
          background: var(--bg-warm);
        }

        .game-icon {
          width: 92px;
          height: 92px;
          border-radius: 50%;
          background: var(--game-bg, var(--terracotta-soft));
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 48px;
          line-height: 1;
        }

        .game-info {
          width: 100%;
        }

        .game-name {
          font-family: 'Fraunces', Georgia, serif;
          font-size: 28px;
          font-weight: 600;
          color: var(--text);
          margin: 0 0 10px 0;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        .game-description {
          font-size: 16px;
          line-height: 1.45;
          color: var(--text-soft);
          margin: 0 0 14px 0;
          max-width: 280px;
          margin-left: auto;
          margin-right: auto;
        }

        .game-duration {
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--text-soft);
        }

        .game-card.available .game-duration {
          color: var(--game-accent, var(--terracotta));
        }

        .coming-soon-badge {
          position: absolute;
          top: 20px;
          right: 20px;
          background: var(--text-soft);
          color: white;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          padding: 6px 12px;
          border-radius: 999px;
        }

        /* ============ DIFFICULTY SCREEN ============ */
        .difficulty-screen {
          max-width: 560px;
          width: 100%;
          padding: 40px 16px;
          animation: fadeIn 400ms ease-out;
        }

        .difficulty-title {
          font-size: 48px;
          line-height: 1.1;
          margin: 0 0 12px 0;
          text-align: center;
        }

        .difficulty-subtitle {
          font-size: 19px;
          color: var(--text-soft);
          text-align: center;
          margin: 0 0 48px 0;
        }

        .level-options {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-bottom: 32px;
        }

        .level-button {
          background: white;
          border: 2px solid var(--border);
          border-radius: 16px;
          padding: 24px 28px;
          cursor: pointer;
          font-family: inherit;
          text-align: left;
          display: flex;
          align-items: center;
          justify-content: space-between;
          min-height: 88px;
          transition: all 180ms ease;
          box-shadow: 0 3px 0 0 var(--border);
        }
        .level-button:hover {
          border-color: var(--terracotta);
          background: var(--terracotta-soft);
          transform: translateY(-2px);
          box-shadow: 0 5px 0 0 var(--terracotta-deep);
        }
        .level-button:focus-visible {
          outline: 3px solid var(--terracotta);
          outline-offset: 3px;
        }
        .level-button:active {
          transform: translateY(1px);
          box-shadow: 0 2px 0 0 var(--terracotta-deep);
        }

        .level-label {
          font-family: 'Fraunces', Georgia, serif;
          font-size: 32px;
          font-weight: 500;
          color: var(--text);
        }

        .level-meta {
          text-align: right;
        }

        .level-pairs {
          font-size: 18px;
          font-weight: 700;
          color: var(--text);
        }

        .level-time {
          font-size: 16px;
          color: var(--text-soft);
          margin-top: 2px;
        }

        .difficulty-footer {
          display: flex;
          justify-content: center;
        }

        /* ============ GAME SCREEN ============ */
        .game-screen {
          max-width: 900px;
          width: 100%;
          animation: fadeIn 400ms ease-out;
        }

        .game-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 40px;
          padding: 0 8px;
        }

        .game-header-title {
          font-size: 32px;
          margin: 0;
          color: var(--text);
        }

        .game-header-level {
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--terracotta);
          margin-top: 4px;
        }

        .game-stats {
          display: flex;
          gap: 32px;
          align-items: center;
        }

        .stat-block {
          text-align: right;
        }

        .stat-label {
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--text-soft);
          font-weight: 700;
        }

        .stat-value {
          font-family: 'Fraunces', Georgia, serif;
          font-size: 26px;
          font-weight: 500;
          color: var(--text);
          margin-top: 2px;
        }

        /* ============ CARDS GRID ============ */
        .cards-grid {
          display: grid;
          gap: 20px;
          width: 100%;
        }
        .cards-grid.cols-4 { grid-template-columns: repeat(4, 1fr); }
        .cards-grid.cols-5 { grid-template-columns: repeat(5, 1fr); }

        .card {
          aspect-ratio: 1 / 1;
          perspective: 1200px;
          cursor: pointer;
          background: transparent;
          border: none;
          padding: 0;
          font-family: inherit;
        }
        .card:focus-visible {
          outline: 3px solid var(--terracotta);
          outline-offset: 4px;
          border-radius: 16px;
        }
        .card:disabled {
          cursor: default;
        }

        .card-inner {
          position: relative;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
          transition: transform 500ms cubic-bezier(0.4, 0.0, 0.2, 1);
        }

        .card.flipped .card-inner {
          transform: rotateY(180deg);
        }

        .card-face {
          position: absolute;
          inset: 0;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .card-back {
          background: var(--card-back);
          border: 2px solid var(--card-back-deep);
          box-shadow: 0 3px 0 0 var(--card-back-deep);
          transition: transform 200ms ease, box-shadow 200ms ease;
        }
        .card:not(:disabled):hover .card-back {
          transform: translateY(-2px);
          box-shadow: 0 5px 0 0 var(--card-back-deep);
        }

        .card-back::before {
          content: '';
          position: absolute;
          inset: 16px;
          border: 2px solid var(--card-pattern);
          border-radius: 10px;
          opacity: 0.5;
        }

        .card-back::after {
          content: '';
          position: absolute;
          width: 28px;
          height: 28px;
          background: var(--card-pattern);
          border-radius: 50%;
          opacity: 0.35;
        }

        .card-front {
          background: white;
          border: 2px solid var(--border);
          transform: rotateY(180deg);
          font-size: 110px;
          line-height: 1;
          box-shadow: 0 2px 8px rgba(43, 33, 24, 0.06);
        }

        /* En desafío (5 columnas) las cartas son un poco más chicas */
        .cards-grid.cols-5 .card-front {
          font-size: 88px;
        }

        .card.matched .card-front {
          background: var(--green-soft);
          border-color: var(--green);
          animation: matchedPulse 600ms ease-out;
        }

        @keyframes matchedPulse {
          0% { transform: rotateY(180deg) scale(1); }
          40% { transform: rotateY(180deg) scale(1.06); }
          100% { transform: rotateY(180deg) scale(1); }
        }

        /* ============ FOOTER ============ */
        .game-footer {
          margin-top: 48px;
          display: flex;
          justify-content: center;
        }

        /* ============ WON SCREEN ============ */
        .won-screen {
          max-width: 560px;
          width: 100%;
          text-align: center;
          padding: 60px 24px 40px;
          animation: fadeInUp 700ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .won-emoji {
          font-size: 80px;
          margin-bottom: 16px;
          display: inline-block;
          animation: bounce 1.4s ease-in-out infinite;
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }

        .won-title {
          font-size: 76px;
          line-height: 1.05;
          margin: 0 0 20px 0;
          letter-spacing: -0.02em;
        }

        .won-subtitle {
          font-size: 28px;
          line-height: 1.4;
          color: var(--text-soft);
          margin: 0 auto 56px;
          max-width: 460px;
        }

        .won-level-tag {
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--terracotta);
          margin-bottom: 24px;
        }

        .won-stats {
          display: flex;
          justify-content: center;
          gap: 24px;
          margin-bottom: 56px;
          flex-wrap: wrap;
        }

        .won-stat {
          background: var(--bg-warm);
          border: 2px solid var(--border);
          border-radius: 16px;
          padding: 28px 36px;
          min-width: 140px;
        }

        .won-stat-number {
          font-family: 'Fraunces', Georgia, serif;
          font-size: 48px;
          font-weight: 500;
          color: var(--terracotta);
          line-height: 1;
        }

        .won-stat-label {
          font-size: 15px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--text-soft);
          margin-top: 12px;
        }

        .won-buttons {
          display: flex;
          flex-direction: column;
          gap: 16px;
          align-items: center;
        }

        /* ============ ANIMATIONS ============ */
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* ============ RESPONSIVE ============ */
        @media (max-width: 720px) {
          .pares-app { padding: 24px 16px; }
          .start-title { font-size: 64px; }
          .start-description { font-size: 19px; }
          .home-title { font-size: 40px; }
          .home-subtitle { font-size: 19px; }
          .games-grid { grid-template-columns: 1fr; gap: 16px; }
          .game-card { min-height: 220px; padding: 28px 16px; }
          .game-name { font-size: 24px; }
          .difficulty-title { font-size: 36px; }
          .cards-grid { gap: 12px; }
          .card-front { font-size: 64px; }
          .cards-grid.cols-5 .card-front { font-size: 48px; }
          .game-stats { gap: 20px; }
          .stat-value { font-size: 22px; }
          .won-title { font-size: 52px; }
          .won-subtitle { font-size: 22px; }
          .level-label { font-size: 26px; }
        }
      `}</style>

      <div className="pares-app">
        {screen === 'home' && (
          <div className="home-screen">
            <header className="home-header">
              <div className="eyebrow">Memoria · Sesión de hoy</div>
              <h1 className="pares-display home-title">¿Con cuál empezamos?</h1>
              <p className="home-subtitle">
                Elegí un ejercicio. Diez minutos alcanzan.
              </p>
            </header>

            <div className="games-grid">
              {GAMES.map((game) => (
                <button
                  key={game.id}
                  className={`game-card ${
                    game.available ? 'available' : 'coming-soon'
                  }`}
                  style={{
                    '--game-accent': game.accent,
                    '--game-bg': game.bg,
                  }}
                  onClick={() => {
                    if (game.id === 'memotest') setScreen('difficulty');
                  }}
                  disabled={!game.available}
                  aria-label={`${game.name}${
                    game.available ? '' : ' — próximamente'
                  }`}
                >
                  {!game.available && (
                    <span className="coming-soon-badge">Próximamente</span>
                  )}
                  <div className="game-icon">{game.icon}</div>
                  <div className="game-info">
                    <h3 className="game-name">{game.name}</h3>
                    <p className="game-description">{game.description}</p>
                    <div className="game-duration">{game.duration}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {screen === 'start' && (
          <div className="start-screen">
            <div className="eyebrow">Memoria · Sesión de hoy</div>
            <h1 className="pares-display start-title">Memotest</h1>
            <p className="start-description">
              Las cartas están dadas vuelta.<br />
              <strong>Encontrá todas las parejas</strong> usando tu memoria.
            </p>
            <button
              className="primary-button"
              onClick={() => setScreen('difficulty')}
            >
              Comenzar
            </button>
            <p className="footnote">3 a 8 minutos · Tomate tu tiempo</p>
          </div>
        )}

        {screen === 'difficulty' && (
          <div className="difficulty-screen">
            <h1 className="pares-display difficulty-title">Elegí cómo jugar</h1>
            <p className="difficulty-subtitle">
              Podés cambiarlo en cualquier momento
            </p>

            <div className="level-options">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl.id}
                  className="level-button"
                  onClick={() => startGame(lvl)}
                >
                  <span className="level-label">{lvl.label}</span>
                  <span className="level-meta">
                    <div className="level-pairs">{lvl.pairs * 2} cartas</div>
                    <div className="level-time">{lvl.minutes}</div>
                  </span>
                </button>
              ))}
            </div>

            <div className="difficulty-footer">
              <button
                className="secondary-button"
                onClick={() => setScreen('start')}
              >
                Volver
              </button>
            </div>
          </div>
        )}

        {screen === 'playing' && (
          <div className="game-screen">
            <header className="game-header">
              <div>
                <h2 className="pares-display game-header-title">Memotest</h2>
                <div className="game-header-level">{level.label}</div>
              </div>
              <div className="game-stats">
                <div className="stat-block">
                  <div className="stat-label">Parejas</div>
                  <div className="stat-value">
                    {pairsFound} de {level.pairs}
                  </div>
                </div>
                <div className="stat-block">
                  <div className="stat-label">Tiempo</div>
                  <div className="stat-value">{formatTime(seconds)}</div>
                </div>
              </div>
            </header>

            <div className={`cards-grid cols-${level.cols}`}>
              {cards.map((card, i) => {
                const isFlipped = flipped.includes(i) || matched.includes(i);
                const isMatched = matched.includes(i);
                return (
                  <button
                    key={card.id}
                    className={`card ${isFlipped ? 'flipped' : ''} ${
                      isMatched ? 'matched' : ''
                    }`}
                    onClick={() => handleCardClick(i)}
                    disabled={isFlipped}
                    aria-label={
                      isFlipped ? `Carta ${card.symbol}` : 'Carta dada vuelta'
                    }
                  >
                    <div className="card-inner">
                      <div className="card-face card-back" aria-hidden="true" />
                      <div className="card-face card-front">{card.symbol}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="game-footer">
              <button
                className="secondary-button"
                onClick={() => navigate('/')}
              >
                Terminar partida
              </button>
            </div>
          </div>
        )}

        {screen === 'won' && (
          <div className="won-screen">
            <div className="won-emoji" role="img" aria-label="celebración">
              🌟
            </div>
            <div className="won-level-tag">Nivel {level.label}</div>
            <h1 className="pares-display won-title">{celebration.title}</h1>
            <p className="won-subtitle">{celebration.message}</p>

            <div className="won-stats">
              <div className="won-stat">
                <div className="won-stat-number">{formatTime(seconds)}</div>
                <div className="won-stat-label">Tiempo</div>
              </div>
              <div className="won-stat">
                <div className="won-stat-number">{moves}</div>
                <div className="won-stat-label">Intentos</div>
              </div>
            </div>

            <div className="won-buttons">
              <button
                className="primary-button"
                onClick={() => startGame(level)}
              >
                Jugar de nuevo
              </button>
              <button
                className="secondary-button"
                onClick={() => navigate('/')}
              >
                Elegir otro juego
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
