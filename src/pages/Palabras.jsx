import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * PALABRAS — Juego de completar palabras
 *
 * Mecánica:
 * - Aparece una palabra con 1-3 letras ocultas según dificultad
 * - Abajo hay 3-4 opciones de letra (botones grandes)
 * - El usuario toca la letra correcta para cada hueco, uno por vez
 * - 10 palabras por sesión → resumen final con puntaje
 *
 * Decisiones para adultos mayores:
 * - Multiple choice (no teclado completo): máx 4 botones grandes
 * - Feedback inmediato: verde si acierta, rojo si no
 * - Pasa automáticamente a la siguiente palabra tras 1.2s
 * - Distractores siempre son vocales vs vocales o consonantes vs consonantes
 *   para que sean plausibles pero claramente incorrectos al leerlos
 */

// ─── BANCO DE PALABRAS ───────────────────────────────────────────
// Organizadas por longitud: short (4-5), medium (6-7), long (8+)
// Sin tildes para simplicidad. Ñ permitida.

const WORDS = {
  short: [
    // Familia
    'NIETO', 'NIETA', 'NONNA', 'ABUELO', 'ABUELA',
    // Vida cotidiana
    'SIESTA', 'BASTON', 'JARDIN', 'TISANA', 'MANTA',
    // Nostalgia
    'TANGO', 'BARRIO', 'RADIO', 'CARTA', 'PLAZA',
    // Cuerpo y salud
    'LENTES', 'CALOR', 'DOLOR', 'HUESO',
    // Extras cotidianos
    'SILLA', 'CALDO', 'PATIO', 'BANCO', 'REZO',
  ],
  medium: [
    // Familia
    'BISNIETO', 'YERNOS', 'NUERA', 'SOBRINA', 'SOBRINO',
    'FAMILIA', 'REUNION', 'HERENCIA', 'LINAJE',
    // Vida cotidiana
    'PENSION', 'PASTILLA', 'RECETA', 'TURNO', 'BASTONES',
    'JUBILADO', 'DESCANSO', 'MECEDORA', 'TERMAL',
    // Nostalgia
    'ALMACEN', 'CORREOS', 'TELENOVELA', 'FOLKLORE',
    'MILONGA', 'COSTURA', 'MERCADO',
    // Salud
    'MEMORIA', 'COLUMNA', 'TENSION', 'DIABETES',
  ],
  long: [
    // Conceptos de vida
    'JUBILACION', 'VEJEZ', 'LONGEVIDAD', 'NOSTALGIA',
    'DESCENDENCIA', 'ANCIANIDAD', 'EXPERIENCIA',
    // Familia ampliada
    'BISABUELOS', 'TATARANIETO', 'GENERACION',
    // Salud y bienestar
    'INCONTINENCIA', 'OSTEOPOROSIS', 'HIPERTENSION',
    // Costumbres
    'TRADICIONAL', 'COSTUMBRES', 'ALMUERZO',
  ],
};

const LEVELS = [
  {
    id: 'easy',
    label: 'Fácil',
    wordSet: 'short',
    blanks: 1,
    options: 3,
    words: 10,
    hint: '1 letra oculta · 3 opciones',
  },
  {
    id: 'medium',
    label: 'Intermedio',
    wordSet: 'medium',
    blanks: 2,
    options: 3,
    words: 10,
    hint: '2 letras ocultas · 3 opciones',
  },
  {
    id: 'hard',
    label: 'Desafío',
    wordSet: 'long',
    blanks: 3,
    options: 4,
    words: 10,
    hint: '3 letras ocultas · 4 opciones',
  },
];

const CLOSURES = [
  { title: '¡Muy bien!', message: 'Tu vocabulario está en forma.' },
  { title: '¡Excelente!', message: 'Seguí entrenando así, vas de diez.' },
  { title: '¡Bárbaro!', message: 'Cada palabra que recordás cuenta.' },
  { title: '¡Qué nivel!', message: 'La mente bien activa, se nota.' },
  { title: '¡Fantástico!', message: 'Volvé mañana y vas a superar este.' },
];

// ─── HELPERS ──────────────────────────────────────────────────────

const VOWELS = ['A', 'E', 'I', 'O', 'U'];
const CONSONANTS = [
  'B','C','D','F','G','H','J','K','L','M',
  'N','P','Q','R','S','T','V','W','X','Y','Z',
];

function isVowel(l) { return VOWELS.includes(l); }

function getDistractors(letter, count, word) {
  const pool = isVowel(letter)
    ? VOWELS.filter((l) => l !== letter)
    : CONSONANTS.filter((l) => l !== letter && !word.includes(l));
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function buildWordPuzzle(word, numBlanks, numOptions) {
  // Elegir posiciones al azar para ocultar
  const positions = Array.from({ length: word.length }, (_, i) => i);
  const shuffledPos = [...positions].sort(() => Math.random() - 0.5);
  const blankPositions = shuffledPos.slice(0, numBlanks).sort((a, b) => a - b);

  // Para cada hueco, armar las opciones
  const puzzleHoles = blankPositions.map((pos) => {
    const correct = word[pos];
    const distractors = getDistractors(correct, numOptions - 1, word);
    const options = [correct, ...distractors].sort(() => Math.random() - 0.5);
    return { pos, correct, options };
  });

  return { blankPositions, puzzleHoles };
}

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

// ─── COMPONENTE ───────────────────────────────────────────────────

export default function Palabras() {
  const navigate = useNavigate();
  const [screen, setScreen] = useState('start');
  const [level, setLevel] = useState(LEVELS[0]);
  const [sessionWords, setSessionWords] = useState([]);   // palabras de la sesión
  const [puzzles, setPuzzles] = useState([]);              // puzzles generados
  const [wordIdx, setWordIdx] = useState(0);               // palabra actual
  const [holeIdx, setHoleIdx] = useState(0);              // hueco actual
  const [userAnswers, setUserAnswers] = useState([]);      // letras puestas por el usuario
  const [lastAnswer, setLastAnswer] = useState(null);      // 'correct' | 'wrong' | null
  const [score, setScore] = useState(0);
  const [closure, setClosure] = useState(CLOSURES[0]);
  const lastClosureIdx = useRef(-1);
  const timers = useRef([]);

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => () => clearTimers(), []);

  const startGame = (chosenLevel) => {
    clearTimers();
    const lvl = chosenLevel || level;
    setLevel(lvl);

    const pool = shuffle(WORDS[lvl.wordSet]);
    const words = pool.slice(0, lvl.words);
    const built = words.map((w) => buildWordPuzzle(w, lvl.blanks, lvl.options));

    setSessionWords(words);
    setPuzzles(built);
    setWordIdx(0);
    setHoleIdx(0);
    setUserAnswers(built.map(() => []));
    setLastAnswer(null);
    setScore(0);
    setScreen('playing');
  };

  const handleOption = (letter) => {
    if (lastAnswer !== null) return; // esperar animación

    const puzzle = puzzles[wordIdx];
    const hole = puzzle.puzzleHoles[holeIdx];
    const correct = letter === hole.correct;

    setLastAnswer(correct ? 'correct' : 'wrong');

    if (correct) {
      // Registrar respuesta
      const newAnswers = userAnswers.map((a, i) =>
        i === wordIdx ? [...a, letter] : a
      );
      setUserAnswers(newAnswers);

      const isLastHole = holeIdx === puzzle.puzzleHoles.length - 1;

      const t = setTimeout(() => {
        setLastAnswer(null);
        if (isLastHole) {
          // Palabra completada
          setScore((s) => s + 1);
          if (wordIdx + 1 >= sessionWords.length) {
            // Fin de sesión
            const candidates = CLOSURES.map((_, i) => i).filter(
              (i) => i !== lastClosureIdx.current
            );
            const ni = candidates[Math.floor(Math.random() * candidates.length)];
            lastClosureIdx.current = ni;
            setClosure(CLOSURES[ni]);
            setScreen('over');
          } else {
            setWordIdx((i) => i + 1);
            setHoleIdx(0);
          }
        } else {
          setHoleIdx((i) => i + 1);
        }
      }, 900);
      timers.current.push(t);
    } else {
      // Error: shake y esperar
      const t = setTimeout(() => setLastAnswer(null), 1000);
      timers.current.push(t);
    }
  };

  // Datos de la palabra actual para renderizar
  const currentWord = sessionWords[wordIdx] || '';
  const currentPuzzle = puzzles[wordIdx];
  const currentAnswers = userAnswers[wordIdx] || [];
  const currentHole = currentPuzzle?.puzzleHoles[holeIdx];

  // Construir letras visibles
  const renderWord = () => {
    if (!currentPuzzle) return [];
    return currentWord.split('').map((letter, i) => {
      const holeIndex = currentPuzzle.blankPositions.indexOf(i);
      if (holeIndex === -1) return { type: 'letter', value: letter, pos: i };
      if (holeIndex < currentAnswers.length) {
        return { type: 'filled', value: currentAnswers[holeIndex], pos: i };
      }
      if (holeIndex === currentAnswers.length) {
        return { type: 'active', value: '_', pos: i };
      }
      return { type: 'blank', value: '_', pos: i };
    });
  };

  return (
    <>
      <style>{`
        .palabras-app {
          --bg: #FAF6EE;
          --bg-warm: #F4ECDB;
          --accent: #B8862C;
          --accent-deep: #8C6318;
          --accent-soft: #EFDFB8;
          --accent-bg: #F5E8C0;
          --good: #5A7A3E;
          --good-soft: #DCE7C9;
          --warn: #C84B31;
          --warn-soft: #F1D4C9;
          --text: #2B2118;
          --text-soft: #6B5D4E;
          --border: #D9CCB5;
          --key-shadow: #C8B895;

          font-family: 'Atkinson Hyperlegible', system-ui, sans-serif;
          color: var(--text);
          background: var(--bg);
          min-height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 48px 24px;
          box-sizing: border-box;
          font-size: 19px;
          line-height: 1.5;
        }

        .display-font {
          font-family: 'Fraunces', Georgia, serif;
          font-weight: 500;
        }

        /* ── BUTTONS ── */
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

        /* ── START ── */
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
          letter-spacing: 0.02em;
          text-transform: uppercase;
          font-weight: 600;
          color: var(--text);
        }
        .start-description {
          font-size: 22px;
          line-height: 1.55;
          color: var(--text-soft);
          margin: 0 auto 56px;
          max-width: 440px;
        }
        .start-description strong { color: var(--text); font-weight: 700; }
        .footnote { margin-top: 40px; color: var(--text-soft); font-size: 17px; }

        /* ── DIFFICULTY ── */
        .difficulty-screen {
          max-width: 560px;
          width: 100%;
          padding: 40px 16px;
          animation: fadeIn 400ms ease-out;
        }
        .difficulty-title { font-size: 48px; line-height: 1.1; margin: 0 0 12px 0; text-align: center; }
        .difficulty-subtitle { font-size: 19px; color: var(--text-soft); text-align: center; margin: 0 0 48px 0; }
        .level-options { display: flex; flex-direction: column; gap: 16px; margin-bottom: 32px; }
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
        .level-label { font-family: 'Fraunces', Georgia, serif; font-size: 32px; font-weight: 500; color: var(--text); }
        .level-hint { font-size: 16px; color: var(--text-soft); text-align: right; }
        .difficulty-footer { display: flex; justify-content: center; }

        /* ── GAME ── */
        .game-screen {
          max-width: 660px;
          width: 100%;
          animation: fadeIn 400ms ease-out;
        }
        .game-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 36px;
          padding: 0 8px;
        }
        .game-header-title {
          font-size: 32px;
          margin: 0;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          font-weight: 600;
          color: var(--text);
        }
        .game-header-level {
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--accent);
          margin-top: 4px;
        }
        .game-stats { display: flex; gap: 28px; }
        .stat-block { text-align: right; }
        .stat-label { font-size: 14px; text-transform: uppercase; letter-spacing: 0.12em; color: var(--text-soft); font-weight: 700; }
        .stat-value { font-family: 'Fraunces', Georgia, serif; font-size: 26px; font-weight: 500; color: var(--text); margin-top: 2px; }

        /* ── PROGRESS BAR ── */
        .progress-bar-wrap {
          height: 8px;
          background: var(--border);
          border-radius: 999px;
          margin-bottom: 40px;
          overflow: hidden;
        }
        .progress-bar-fill {
          height: 100%;
          background: var(--accent);
          border-radius: 999px;
          transition: width 400ms ease;
        }

        /* ── WORD DISPLAY ── */
        .word-area {
          background: var(--bg-warm);
          border: 2px solid var(--border);
          border-radius: 20px;
          padding: 40px 24px 36px;
          margin-bottom: 36px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 28px;
          transition: background 250ms ease, border-color 250ms ease;
        }
        .word-area.correct {
          background: var(--good-soft);
          border-color: var(--good);
        }
        .word-area.wrong {
          background: var(--warn-soft);
          border-color: var(--warn);
          animation: shake 350ms ease-in-out;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }

        .word-instruction {
          font-size: 17px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.14em;
          color: var(--text-soft);
        }

        .word-letters {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          justify-content: center;
          align-items: flex-end;
        }

        .letter-box {
          width: 58px;
          height: 68px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          font-family: 'Fraunces', Georgia, serif;
          font-size: 40px;
          font-weight: 600;
          transition: all 250ms ease;
        }

        .letter-box.visible {
          color: var(--text);
          background: transparent;
        }

        .letter-box.filled {
          color: var(--good);
          background: white;
          border: 2px solid var(--good);
        }

        .letter-box.active {
          background: white;
          border: 3px solid var(--accent);
          box-shadow: 0 0 0 4px var(--accent-soft);
          animation: pulse 1.2s ease-in-out infinite;
        }

        .letter-box.blank {
          background: white;
          border: 2px dashed var(--border);
          color: var(--border);
        }

        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 4px var(--accent-soft); }
          50% { box-shadow: 0 0 0 8px var(--accent-bg); }
        }

        /* ── OPTIONS ── */
        .options-grid {
          display: flex;
          gap: 16px;
          justify-content: center;
          flex-wrap: wrap;
          margin-bottom: 36px;
        }

        .option-key {
          width: 120px;
          height: 120px;
          background: white;
          border: 2px solid var(--border);
          border-radius: 18px;
          font-family: 'Fraunces', Georgia, serif;
          font-size: 52px;
          font-weight: 600;
          color: var(--text);
          cursor: pointer;
          box-shadow: 0 4px 0 0 var(--key-shadow);
          transition: all 120ms ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .option-key:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 7px 0 0 var(--key-shadow);
          border-color: var(--accent);
          background: var(--accent-soft);
        }
        .option-key:active:not(:disabled) {
          transform: translateY(2px);
          box-shadow: 0 2px 0 0 var(--key-shadow);
        }
        .option-key:disabled { cursor: default; opacity: 0.7; }
        .option-key:focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }

        .game-footer { display: flex; justify-content: center; }

        /* ── OVER ── */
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
          font-size: 14px; font-weight: 700; letter-spacing: 0.18em;
          text-transform: uppercase; color: var(--accent); margin-bottom: 24px;
        }
        .over-title {
          font-size: 76px; line-height: 1.05; margin: 0 0 20px 0;
          letter-spacing: -0.02em;
        }
        .over-subtitle {
          font-size: 28px; line-height: 1.4; color: var(--text-soft);
          margin: 0 auto 56px; max-width: 460px;
        }
        .over-stats {
          display: flex; justify-content: center; gap: 24px;
          margin-bottom: 56px; flex-wrap: wrap;
        }
        .over-stat {
          background: var(--bg-warm); border: 2px solid var(--border);
          border-radius: 16px; padding: 28px 36px; min-width: 140px;
        }
        .over-stat-number {
          font-family: 'Fraunces', Georgia, serif;
          font-size: 48px; font-weight: 500; color: var(--accent); line-height: 1;
        }
        .over-stat-label {
          font-size: 15px; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.12em; color: var(--text-soft); margin-top: 12px;
        }
        .over-buttons { display: flex; flex-direction: column; gap: 16px; align-items: center; }

        /* ── ANIMS ── */
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* ── RESPONSIVE ── */
        @media (max-width: 640px) {
          .palabras-app { padding: 24px 16px; }
          .start-title { font-size: 56px; }
          .letter-box { width: 44px; height: 56px; font-size: 30px; }
          .option-key { width: 96px; height: 96px; font-size: 44px; }
          .over-title { font-size: 52px; }
          .over-subtitle { font-size: 22px; }
        }
      `}</style>

      <div className="palabras-app">

        {/* ── START ── */}
        {screen === 'start' && (
          <div className="start-screen">
            <div className="eyebrow">Memoria · Sesión de hoy</div>
            <h1 className="display-font start-title">Palabras</h1>
            <p className="start-description">
              Aparece una palabra con letras faltantes.
              <br />
              <strong>Elegí la letra correcta</strong> para completarla.
            </p>
            <button className="primary-button" onClick={() => setScreen('difficulty')}>
              Comenzar
            </button>
            <p className="footnote">10 palabras · Unos 5 minutos</p>
          </div>
        )}

        {/* ── DIFFICULTY ── */}
        {screen === 'difficulty' && (
          <div className="difficulty-screen">
            <h1 className="display-font difficulty-title">Elegí cómo jugar</h1>
            <p className="difficulty-subtitle">Podés cambiarlo en cualquier momento</p>
            <div className="level-options">
              {LEVELS.map((lvl) => (
                <button key={lvl.id} className="level-button" onClick={() => startGame(lvl)}>
                  <span className="level-label">{lvl.label}</span>
                  <span className="level-hint">{lvl.hint}</span>
                </button>
              ))}
            </div>
            <div className="difficulty-footer">
              <button className="secondary-button" onClick={() => setScreen('start')}>Volver</button>
            </div>
          </div>
        )}

        {/* ── PLAYING ── */}
        {screen === 'playing' && currentPuzzle && (
          <div className="game-screen">
            <header className="game-header">
              <div>
                <h2 className="display-font game-header-title">Palabras</h2>
                <div className="game-header-level">{level.label}</div>
              </div>
              <div className="game-stats">
                <div className="stat-block">
                  <div className="stat-label">Palabra</div>
                  <div className="stat-value">{wordIdx + 1} de {level.words}</div>
                </div>
                <div className="stat-block">
                  <div className="stat-label">Aciertos</div>
                  <div className="stat-value">{score}</div>
                </div>
              </div>
            </header>

            {/* Barra de progreso */}
            <div className="progress-bar-wrap">
              <div
                className="progress-bar-fill"
                style={{ width: `${(wordIdx / level.words) * 100}%` }}
              />
            </div>

            {/* Palabra con huecos */}
            <div className={`word-area ${lastAnswer || ''}`}>
              <div className="word-instruction">
                {lastAnswer === 'correct' && holeIdx === currentPuzzle.puzzleHoles.length - 1
                  ? '¡Correcto!'
                  : lastAnswer === 'wrong'
                  ? 'No era esa, intentá de nuevo'
                  : 'Completá la letra que falta'}
              </div>
              <div className="word-letters">
                {renderWord().map((tile, i) => (
                  <div
                    key={i}
                    className={`letter-box ${tile.type}`}
                    aria-label={tile.type === 'active' ? 'hueco activo' : tile.value}
                  >
                    {tile.type === 'blank' || tile.type === 'active' ? '' : tile.value}
                  </div>
                ))}
              </div>
            </div>

            {/* Opciones de letra */}
            <div className="options-grid">
              {currentHole?.options.map((letter) => (
                <button
                  key={letter}
                  className="option-key"
                  onClick={() => handleOption(letter)}
                  disabled={lastAnswer !== null}
                  aria-label={`Letra ${letter}`}
                >
                  {letter}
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

        {/* ── OVER ── */}
        {screen === 'over' && (
          <div className="over-screen">
            <div className="over-emoji" role="img" aria-label="celebración">🌟</div>
            <div className="over-level-tag">Nivel {level.label}</div>
            <h1 className="display-font over-title">{closure.title}</h1>
            <p className="over-subtitle">{closure.message}</p>
            <div className="over-stats">
              <div className="over-stat">
                <div className="over-stat-number">{score}</div>
                <div className="over-stat-label">Aciertos</div>
              </div>
              <div className="over-stat">
                <div className="over-stat-number">{level.words}</div>
                <div className="over-stat-label">Palabras</div>
              </div>
            </div>
            <div className="over-buttons">
              <button className="primary-button" onClick={() => startGame(level)}>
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
