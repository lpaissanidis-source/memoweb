import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * SECUENCIA — Juego de memoria de trabajo verbal
 *
 * Mecánica:
 * - Se muestra una secuencia de dígitos (iluminando el teclado)
 * - El usuario la repite presionando los números en orden
 * - Cada acierto agrega un dígito más
 * - Un fallo termina la partida con score = mejor racha
 *
 * Decisiones de diseño para adultos mayores:
 * - Velocidades MUY lentas vs juegos comerciales (1.6s mostrar dígito en fácil)
 * - Dots de progreso para que el usuario vea cuántos faltan
 * - Mensaje de error amable: "Era 5... vamos otra vez"
 * - Tras fallo, espera 1.4s antes de pasar a game over (no abrupto)
 * - Botones del teclado son 120px+ (mucho margen táctil)
 */

const LEVELS = [
  { id: 'easy', label: 'Fácil', startLength: 3, showMs: 1600, gapMs: 700 },
  { id: 'medium', label: 'Intermedio', startLength: 4, showMs: 1300, gapMs: 600 },
  { id: 'hard', label: 'Desafío', startLength: 5, showMs: 900, gapMs: 400 },
];

// Mensajes de cierre — se elige uno al azar sin repetir el anterior.
// Tono: te encoraja aunque "perdiste". El objetivo es la consistencia, no ganar.
const CLOSURES = [
  { title: '¡Bien hecho!', message: 'Cada partida fortalece tu memoria.' },
  { title: '¡Buena racha!', message: 'Volvé a intentarlo, vas mejorando.' },
  { title: '¡Lo diste todo!', message: 'Tu cabeza está trabajando muy bien.' },
  { title: '¡Excelente!', message: 'Diez minutos al día y se nota.' },
  { title: '¡Qué memoria!', message: 'La próxima llegás más lejos.' },
];

export default function Secuencia() {
  const navigate = useNavigate();
  const [screen, setScreen] = useState('start'); // 'start' | 'difficulty' | 'playing' | 'over'
  const [level, setLevel] = useState(LEVELS[0]);
  const [sequence, setSequence] = useState([]);
  const [userInput, setUserInput] = useState([]);
  const [phase, setPhase] = useState('showing'); // 'showing' | 'input' | 'correct' | 'wrong'
  const [highlightedKey, setHighlightedKey] = useState(null);
  const [showingIndex, setShowingIndex] = useState(-1);
  const [bestStreak, setBestStreak] = useState(0);
  const [closure, setClosure] = useState(CLOSURES[0]);
  const lastClosureIndex = useRef(-1);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const generateNumber = () => Math.floor(Math.random() * 9) + 1;

  const showSequence = (seq, lvl) => {
    setPhase('showing');
    setHighlightedKey(null);
    setShowingIndex(-1);
    clearTimers();

    const startDelay = 800;
    seq.forEach((num, idx) => {
      const t0 = startDelay + idx * (lvl.showMs + lvl.gapMs);
      const tOn = setTimeout(() => {
        setHighlightedKey(num);
        setShowingIndex(idx);
      }, t0);
      const tOff = setTimeout(() => setHighlightedKey(null), t0 + lvl.showMs);
      timersRef.current.push(tOn, tOff);
    });

    const totalTime = startDelay + seq.length * (lvl.showMs + lvl.gapMs);
    const tInput = setTimeout(() => {
      setPhase('input');
      setHighlightedKey(null);
      setShowingIndex(-1);
    }, totalTime);
    timersRef.current.push(tInput);
  };

  const startGame = (chosenLevel) => {
    clearTimers();
    const lvl = chosenLevel || level;
    setLevel(lvl);
    setBestStreak(0);
    const initialSeq = Array.from({ length: lvl.startLength }, generateNumber);
    setSequence(initialSeq);
    setUserInput([]);
    setScreen('playing');
    showSequence(initialSeq, lvl);
  };

  const handleKeyPress = (num) => {
    if (phase !== 'input') return;

    const newInput = [...userInput, num];
    setUserInput(newInput);

    const idx = newInput.length - 1;

    // Fallo
    if (newInput[idx] !== sequence[idx]) {
      setPhase('wrong');
      const finalStreak = sequence.length - 1; // Llegó hasta secuencia anterior
      const bestNow = Math.max(bestStreak, finalStreak);
      setBestStreak(bestNow);

      const t = setTimeout(() => {
        const candidates = CLOSURES.map((_, i) => i).filter(
          (i) => i !== lastClosureIndex.current
        );
        const newIdx = candidates[Math.floor(Math.random() * candidates.length)];
        lastClosureIndex.current = newIdx;
        setClosure(CLOSURES[newIdx]);
        setScreen('over');
      }, 1800);
      timersRef.current.push(t);
      return;
    }

    // Acertó toda la secuencia → sube de nivel
    if (newInput.length === sequence.length) {
      setPhase('correct');
      setBestStreak((prev) => Math.max(prev, sequence.length));

      const newSeq = [...sequence, generateNumber()];
      const t = setTimeout(() => {
        setSequence(newSeq);
        setUserInput([]);
        showSequence(newSeq, level);
      }, 1200);
      timersRef.current.push(t);
    }
  };

  const handleEnd = () => {
    clearTimers();
    setScreen('start');
  };

  return (
    <>
      <style>{`
        .secuencia-app {
          --bg: #FAF6EE;
          --bg-warm: #F4ECDB;
          --key-bg: #FFFFFF;
          --key-border: #D9CCB5;
          --key-shadow: #C8B895;
          --accent: #7A8C3E;
          --accent-deep: #5F6E2E;
          --accent-soft: #DCE7C9;
          --accent-bg: #E2E8C9;
          --terracotta: #C84B31;
          --terracotta-deep: #A33B25;
          --warn: #C84B31;
          --warn-soft: #F1D4C9;
          --good: #5A7A3E;
          --good-soft: #DCE7C9;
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

        .display-font {
          font-family: 'Fraunces', Georgia, serif;
          font-weight: 500;
          letter-spacing: -0.01em;
        }

        /* ============ BUTTONS ============ */
        .primary-button {
          background: var(--accent);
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
          box-shadow: 0 4px 0 0 var(--accent-deep);
          transition: transform 150ms ease, box-shadow 150ms ease;
        }
        .primary-button:hover { transform: translateY(-2px); box-shadow: 0 6px 0 0 var(--accent-deep); }
        .primary-button:active { transform: translateY(2px); box-shadow: 0 2px 0 0 var(--accent-deep); }
        .primary-button:focus-visible { outline: 3px solid var(--accent-deep); outline-offset: 4px; }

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
        .secondary-button:hover { background: var(--bg-warm); color: var(--text); border-color: var(--text-soft); }
        .secondary-button:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }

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
          color: var(--accent);
          margin-bottom: 24px;
        }

        .start-title {
          font-size: 76px;
          line-height: 1;
          margin: 0 0 32px 0;
          color: var(--text);
          letter-spacing: 0.02em;
          text-transform: uppercase;
          font-weight: 600;
        }

        .start-description {
          font-size: 22px;
          line-height: 1.55;
          color: var(--text-soft);
          margin: 0 auto 56px;
          max-width: 440px;
        }

        .start-description strong { color: var(--text); font-weight: 700; }

        .footnote {
          margin-top: 40px;
          color: var(--text-soft);
          font-size: 17px;
        }

        /* ============ DIFFICULTY ============ */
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
          border-color: var(--accent);
          background: var(--accent-soft);
          transform: translateY(-2px);
          box-shadow: 0 5px 0 0 var(--accent-deep);
        }
        .level-button:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
        .level-button:active { transform: translateY(1px); box-shadow: 0 2px 0 0 var(--accent-deep); }

        .level-label {
          font-family: 'Fraunces', Georgia, serif;
          font-size: 32px;
          font-weight: 500;
          color: var(--text);
        }

        .level-meta { text-align: right; }
        .level-digits { font-size: 18px; font-weight: 700; color: var(--text); }
        .level-pace { font-size: 16px; color: var(--text-soft); margin-top: 2px; }

        .difficulty-footer { display: flex; justify-content: center; }

        /* ============ GAME SCREEN ============ */
        .game-screen {
          max-width: 640px;
          width: 100%;
          animation: fadeIn 400ms ease-out;
        }

        .game-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 32px;
          padding: 0 8px;
        }

        .game-header-title {
          font-size: 32px;
          margin: 0;
          color: var(--text);
          text-transform: uppercase;
          letter-spacing: 0.04em;
          font-weight: 600;
        }

        .game-header-level {
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--accent);
          margin-top: 4px;
        }

        .game-stats { display: flex; gap: 32px; align-items: center; }
        .stat-block { text-align: right; }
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

        /* ============ DISPLAY AREA ============ */
        .display-area {
          background: var(--bg-warm);
          border: 2px solid var(--border);
          border-radius: 20px;
          padding: 36px 24px;
          margin-bottom: 32px;
          min-height: 160px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 22px;
          transition: all 250ms ease;
        }

        .display-area.correct {
          background: var(--good-soft);
          border-color: var(--good);
        }

        .display-area.wrong {
          background: var(--warn-soft);
          border-color: var(--warn);
          animation: shake 400ms ease-in-out;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          75% { transform: translateX(6px); }
        }

        .display-message {
          font-family: 'Fraunces', Georgia, serif;
          font-size: 28px;
          font-weight: 500;
          color: var(--text);
          line-height: 1.2;
          text-align: center;
        }

        .display-message.dim { color: var(--text-soft); }

        .display-message.big {
          font-size: 52px;
          font-weight: 600;
          letter-spacing: -0.01em;
        }

        /* Dots de progreso */
        .progress-dots {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          justify-content: center;
          max-width: 100%;
        }

        .progress-dot {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: var(--key-border);
          transition: all 250ms ease;
        }

        .progress-dot.filled {
          background: var(--accent);
          transform: scale(1.15);
        }

        .progress-dot.active {
          background: var(--accent);
          transform: scale(1.4);
          box-shadow: 0 0 0 4px var(--accent-soft);
        }

        /* ============ KEYPAD ============ */
        .keypad {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
          margin-bottom: 32px;
        }

        .keypad-key {
          aspect-ratio: 1 / 1;
          background: var(--key-bg);
          border: 2px solid var(--key-border);
          border-radius: 18px;
          font-family: 'Fraunces', Georgia, serif;
          font-size: 56px;
          font-weight: 500;
          color: var(--text);
          cursor: pointer;
          box-shadow: 0 4px 0 0 var(--key-shadow);
          transition: all 120ms ease;
          line-height: 1;
        }

        .keypad-key:hover:not(:disabled):not(.highlighted) {
          transform: translateY(-2px);
          box-shadow: 0 6px 0 0 var(--key-shadow);
          border-color: var(--accent);
        }

        .keypad-key:active:not(:disabled):not(.highlighted) {
          transform: translateY(2px);
          box-shadow: 0 2px 0 0 var(--key-shadow);
          background: var(--accent-soft);
        }

        .keypad-key:disabled {
          cursor: default;
          opacity: 0.9;
        }

        .keypad-key.highlighted {
          background: var(--accent);
          color: white;
          border-color: var(--accent-deep);
          box-shadow: 0 4px 0 0 var(--accent-deep), 0 0 0 6px var(--accent-soft);
          transform: scale(1.02);
        }

        .keypad-key:focus-visible {
          outline: 3px solid var(--accent);
          outline-offset: 4px;
        }

        .game-footer { display: flex; justify-content: center; }

        /* ============ OVER SCREEN ============ */
        .over-screen {
          max-width: 560px;
          width: 100%;
          text-align: center;
          padding: 60px 24px 40px;
          animation: fadeInUp 700ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .over-emoji {
          font-size: 80px;
          margin-bottom: 16px;
          display: inline-block;
          animation: bounce 1.4s ease-in-out infinite;
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }

        .over-level-tag {
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--accent);
          margin-bottom: 24px;
        }

        .over-title {
          font-size: 76px;
          line-height: 1.05;
          margin: 0 0 20px 0;
          letter-spacing: -0.02em;
        }

        .over-subtitle {
          font-size: 28px;
          line-height: 1.4;
          color: var(--text-soft);
          margin: 0 auto 56px;
          max-width: 460px;
        }

        .over-stats {
          display: flex;
          justify-content: center;
          gap: 24px;
          margin-bottom: 56px;
          flex-wrap: wrap;
        }

        .over-stat {
          background: var(--bg-warm);
          border: 2px solid var(--border);
          border-radius: 16px;
          padding: 28px 36px;
          min-width: 140px;
        }

        .over-stat-number {
          font-family: 'Fraunces', Georgia, serif;
          font-size: 48px;
          font-weight: 500;
          color: var(--accent);
          line-height: 1;
        }

        .over-stat-label {
          font-size: 15px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--text-soft);
          margin-top: 12px;
        }

        .over-buttons {
          display: flex;
          flex-direction: column;
          gap: 16px;
          align-items: center;
        }

        /* ============ ANIMATIONS ============ */
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* ============ RESPONSIVE ============ */
        @media (max-width: 640px) {
          .secuencia-app { padding: 24px 16px; }
          .start-title { font-size: 56px; }
          .start-description { font-size: 19px; }
          .difficulty-title { font-size: 36px; }
          .game-header-title { font-size: 26px; }
          .stat-value { font-size: 22px; }
          .display-message { font-size: 22px; }
          .display-message.big { font-size: 40px; }
          .keypad-key { font-size: 44px; border-radius: 14px; }
          .over-title { font-size: 52px; }
          .over-subtitle { font-size: 22px; }
          .level-label { font-size: 26px; }
        }
      `}</style>

      <div className="secuencia-app">
        {screen === 'start' && (
          <div className="start-screen">
            <div className="eyebrow">Memoria · Sesión de hoy</div>
            <h1 className="display-font start-title">Secuencia</h1>
            <p className="start-description">
              Aparecen unos números en pantalla.
              <br />
              <strong>Memorizalos y después los presionás vos</strong> en el
              mismo orden.
            </p>
            <button
              className="primary-button"
              onClick={() => setScreen('difficulty')}
            >
              Comenzar
            </button>
            <p className="footnote">Unos 5 minutos · Tomate tu tiempo</p>
          </div>
        )}

        {screen === 'difficulty' && (
          <div className="difficulty-screen">
            <h1 className="display-font difficulty-title">Elegí cómo jugar</h1>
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
                    <div className="level-digits">
                      Empieza con {lvl.startLength} números
                    </div>
                    <div className="level-pace">
                      {lvl.id === 'easy' && 'Ritmo pausado'}
                      {lvl.id === 'medium' && 'Ritmo normal'}
                      {lvl.id === 'hard' && 'Ritmo rápido'}
                    </div>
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
                <h2 className="display-font game-header-title">Secuencia</h2>
                <div className="game-header-level">{level.label}</div>
              </div>
              <div className="game-stats">
                <div className="stat-block">
                  <div className="stat-label">Largo</div>
                  <div className="stat-value">{sequence.length}</div>
                </div>
                <div className="stat-block">
                  <div className="stat-label">Mejor</div>
                  <div className="stat-value">
                    {Math.max(bestStreak, sequence.length - 1)}
                  </div>
                </div>
              </div>
            </header>

            <div
              className={`display-area ${
                phase === 'correct' ? 'correct' : ''
              } ${phase === 'wrong' ? 'wrong' : ''}`}
            >
              {phase === 'showing' && (
                <>
                  <div className="display-message dim">Mirá la secuencia</div>
                  <div className="progress-dots">
                    {sequence.map((_, i) => (
                      <span
                        key={i}
                        className={`progress-dot ${
                          i === showingIndex
                            ? 'active'
                            : i < showingIndex
                            ? 'filled'
                            : ''
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}

              {phase === 'input' && (
                <>
                  <div className="display-message big">Tu turno</div>
                  <div className="progress-dots">
                    {sequence.map((_, i) => (
                      <span
                        key={i}
                        className={`progress-dot ${
                          i < userInput.length ? 'filled' : ''
                        } ${i === userInput.length ? 'active' : ''}`}
                      />
                    ))}
                  </div>
                </>
              )}

              {phase === 'correct' && (
                <div className="display-message big">¡Muy bien!</div>
              )}

              {phase === 'wrong' && (
                <div className="display-message big">
                  Era {sequence[userInput.length - 1]}
                </div>
              )}
            </div>

            <div className="keypad">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  className={`keypad-key ${
                    highlightedKey === num ? 'highlighted' : ''
                  }`}
                  onClick={() => handleKeyPress(num)}
                  disabled={phase !== 'input'}
                  aria-label={`Número ${num}`}
                >
                  {num}
                </button>
              ))}
            </div>

            <div className="game-footer">
              <button className="secondary-button" onClick={() => navigate('/')}>
                Terminar partida
              </button>
            </div>
          </div>
        )}

        {screen === 'over' && (
          <div className="over-screen">
            <div className="over-emoji" role="img" aria-label="celebración">
              🌟
            </div>
            <div className="over-level-tag">Nivel {level.label}</div>
            <h1 className="display-font over-title">{closure.title}</h1>
            <p className="over-subtitle">{closure.message}</p>

            <div className="over-stats">
              <div className="over-stat">
                <div className="over-stat-number">{bestStreak}</div>
                <div className="over-stat-label">Mejor racha</div>
              </div>
              <div className="over-stat">
                <div className="over-stat-number">
                  {sequence.length - 1}
                </div>
                <div className="over-stat-label">Esta partida</div>
              </div>
            </div>

            <div className="over-buttons">
              <button
                className="primary-button"
                onClick={() => startGame(level)}
              >
                Jugar de nuevo
              </button>
              <button className="secondary-button" onClick={() => navigate('/')}>
                Elegir otro juego
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
