import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

// ─── CARAS SVG INLINE ─────────────────────────────────────────────
// 18 caras únicas generadas directamente en SVG — sin fetch, sin URLs externas.
// Cada cara tiene combinación única de: tono de piel, pelo, color de fondo.

const FACES = {
  Carlos:  { bg: '#AED6F1', skin: '#F5CBA7', hair: '#6E2C00', isMale: true  },
  María:   { bg: '#F9C0C0', skin: '#FDDBB4', hair: '#2C1A0E', isMale: false },
  Jorge:   { bg: '#D7BDE2', skin: '#C68642', hair: '#1A1A1A', isMale: true  },
  Ana:     { bg: '#A9DFBF', skin: '#FDDBB4', hair: '#8B4513', isMale: false },
  Luis:    { bg: '#AED6F1', skin: '#8D5524', hair: '#2C1A0E', isMale: true  },
  Rosa:    { bg: '#F9C0C0', skin: '#F5CBA7', hair: '#A0522D', isMale: false },
  Pedro:   { bg: '#FAD7A0', skin: '#FDDBB4', hair: '#4A2500', isMale: true  },
  Elena:   { bg: '#D7BDE2', skin: '#F5CBA7', hair: '#1A1A1A', isMale: false },
  Manuel:  { bg: '#A9DFBF', skin: '#C68642', hair: '#5C3317', isMale: true  },
  Carmen:  { bg: '#F9C0C0', skin: '#8D5524', hair: '#2C1A0E', isMale: false },
  Antonio: { bg: '#AED6F1', skin: '#FDDBB4', hair: '#1A1A1A', isMale: true  },
  Pilar:   { bg: '#FAD7A0', skin: '#F5CBA7', hair: '#6E2C00', isMale: false },
  Ricardo: { bg: '#D7BDE2', skin: '#FDDBB4', hair: '#8B0000', isMale: true  },
  Marta:   { bg: '#A9DFBF', skin: '#FDDBB4', hair: '#8B4513', isMale: false },
  Alberto: { bg: '#AED6F1', skin: '#C68642', hair: '#1A1A1A', isMale: true  },
  Nora:    { bg: '#F9C0C0', skin: '#F5CBA7', hair: '#2C1A0E', isMale: false },
  Raúl:    { bg: '#FAD7A0', skin: '#8D5524', hair: '#4A2500', isMale: true  },
  Gloria:  { bg: '#D7BDE2', skin: '#FDDBB4', hair: '#A0522D', isMale: false },
};

function FaceSVG({ name, size }) {
  const f = FACES[name] || FACES['Carlos'];
  const s = size;
  const cx = s / 2;
  const cy = s / 2;
  const headR = s * 0.28;
  const hairTop = cy - headR * 1.05;

  return (
    <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} style={{ borderRadius: '50%', display: 'block', flexShrink: 0 }}>
      {/* Fondo */}
      <circle cx={cx} cy={cy} r={cx} fill={f.bg} />

      {/* Cuerpo / cuello */}
      <ellipse cx={cx} cy={cy + headR * 2.1} rx={headR * 1.1} ry={headR * 0.7} fill={f.skin} />
      <rect x={cx - headR * 0.28} y={cy + headR * 0.85} width={headR * 0.56} height={headR * 0.7} fill={f.skin} />

      {/* Pelo (fondo) */}
      {f.isMale ? (
        <ellipse cx={cx} cy={cy - headR * 0.68} rx={headR * 1.02} ry={headR * 0.52} fill={f.hair} />
      ) : (
        <>
          <ellipse cx={cx} cy={cy - headR * 0.55} rx={headR * 1.08} ry={headR * 0.72} fill={f.hair} />
          <ellipse cx={cx - headR * 0.85} cy={cy + headR * 0.3} rx={headR * 0.28} ry={headR * 0.7} fill={f.hair} />
          <ellipse cx={cx + headR * 0.85} cy={cy + headR * 0.3} rx={headR * 0.28} ry={headR * 0.7} fill={f.hair} />
        </>
      )}

      {/* Cara */}
      <ellipse cx={cx} cy={cy} rx={headR} ry={headR * 1.08} fill={f.skin} />

      {/* Pelo (frente, encima de la cara para hombres) */}
      {f.isMale && (
        <rect x={cx - headR} y={hairTop} width={headR * 2} height={headR * 0.38} rx={headR * 0.18} fill={f.hair} />
      )}

      {/* Cejas */}
      <rect x={cx - headR * 0.55} y={cy - headR * 0.38} width={headR * 0.38} height={headR * 0.07} rx={2} fill={f.hair} />
      <rect x={cx + headR * 0.17} y={cy - headR * 0.38} width={headR * 0.38} height={headR * 0.07} rx={2} fill={f.hair} />

      {/* Ojos */}
      <ellipse cx={cx - headR * 0.35} cy={cy - headR * 0.18} rx={headR * 0.13} ry={headR * 0.15} fill="white" />
      <ellipse cx={cx + headR * 0.35} cy={cy - headR * 0.18} rx={headR * 0.13} ry={headR * 0.15} fill="white" />
      <circle cx={cx - headR * 0.35} cy={cy - headR * 0.16} r={headR * 0.08} fill="#2C1A0E" />
      <circle cx={cx + headR * 0.35} cy={cy - headR * 0.16} r={headR * 0.08} fill="#2C1A0E" />
      <circle cx={cx - headR * 0.31} cy={cy - headR * 0.19} r={headR * 0.025} fill="white" />
      <circle cx={cx + headR * 0.39} cy={cy - headR * 0.19} r={headR * 0.025} fill="white" />

      {/* Nariz */}
      <ellipse cx={cx} cy={cy + headR * 0.12} rx={headR * 0.09} ry={headR * 0.06} fill={f.skin} stroke={f.skin === '#FDDBB4' ? '#D4956A' : '#A0522D'} strokeWidth="1.2" />

      {/* Boca — sonrisa */}
      <path
        d={`M ${cx - headR * 0.28} ${cy + headR * 0.36} Q ${cx} ${cy + headR * 0.58} ${cx + headR * 0.28} ${cy + headR * 0.36}`}
        fill="none" stroke="#8B4513" strokeWidth={headR * 0.07} strokeLinecap="round"
      />

      {/* Mejillas */}
      <ellipse cx={cx - headR * 0.62} cy={cy + headR * 0.22} rx={headR * 0.18} ry={headR * 0.1} fill="#E8A0A0" opacity="0.4" />
      <ellipse cx={cx + headR * 0.62} cy={cy + headR * 0.22} rx={headR * 0.18} ry={headR * 0.1} fill="#E8A0A0" opacity="0.4" />

      {/* Borde del círculo */}
      <circle cx={cx} cy={cy} r={cx - 2} fill="none" stroke="#D9CCB5" strokeWidth="3" />
    </svg>
  );
}

// ─── BANCO DE PERSONAS ────────────────────────────────────────────

const PEOPLE_BANK = [
  { name: 'Carlos',  surname: 'López'     },
  { name: 'María',   surname: 'García'    },
  { name: 'Jorge',   surname: 'Martínez'  },
  { name: 'Ana',     surname: 'Rodríguez' },
  { name: 'Luis',    surname: 'Fernández' },
  { name: 'Rosa',    surname: 'González'  },
  { name: 'Pedro',   surname: 'Sánchez'   },
  { name: 'Elena',   surname: 'Díaz'      },
  { name: 'Manuel',  surname: 'Ruiz'      },
  { name: 'Carmen',  surname: 'Moreno'    },
  { name: 'Antonio', surname: 'Jiménez'   },
  { name: 'Pilar',   surname: 'Álvarez'   },
  { name: 'Ricardo', surname: 'Torres'    },
  { name: 'Marta',   surname: 'Ramírez'   },
  { name: 'Alberto', surname: 'Vázquez'   },
  { name: 'Nora',    surname: 'Herrera'   },
  { name: 'Raúl',    surname: 'Medina'    },
  { name: 'Gloria',  surname: 'Castro'    },
];

function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

// ─── AVATAR ───────────────────────────────────────────────────────

function Avatar({ person, size = 'md', showName = true }) {
  const px = { sm: 80, md: 120, lg: 156 }[size];
  const ns = { sm: 16, md: 19, lg: 22 }[size];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <FaceSVG name={person.name} size={px} />
      {showName && (
        <div style={{ fontFamily: "'Atkinson Hyperlegible',sans-serif", fontSize: ns, fontWeight: 700, color: '#2B2118', textAlign: 'center', lineHeight: 1.3 }}>
          {person.name}<br />
          <span style={{ fontWeight: 400, color: '#6B5D4E', fontSize: ns - 2 }}>{person.surname}</span>
        </div>
      )}
    </div>
  );
}

// ─── NIVELES ─────────────────────────────────────────────────────

const LEVELS = [
  { id: 'easy',   label: 'Fácil',       faceCount: 4, memorySecs: 20, options: 3, rounds: 4, hint: '4 caras · 20 segundos para memorizar' },
  { id: 'medium', label: 'Intermedio',  faceCount: 6, memorySecs: 25, options: 4, rounds: 6, hint: '6 caras · 25 segundos para memorizar'  },
  { id: 'hard',   label: 'Desafío',     faceCount: 8, memorySecs: 30, options: 4, rounds: 8, hint: '8 caras · 30 segundos para memorizar'  },
];

const CLOSURES = [
  { title: '¡Muy bien!',   message: 'Tenés muy buena memoria para las caras.' },
  { title: '¡Excelente!',  message: 'Recordar nombres es una habilidad valiosa.' },
  { title: '¡Bárbaro!',    message: 'Tu cabeza asocia caras y nombres genial.' },
  { title: '¡Fantástico!', message: 'Seguí practicando, vas de diez.' },
  { title: '¡Qué nivel!',  message: 'Los nombres no se te escapan.' },
];

// ─── COMPONENTE PRINCIPAL ─────────────────────────────────────────

export default function Caras() {
  const navigate = useNavigate();
  const [screen, setScreen]         = useState('start');
  const [level, setLevel]           = useState(LEVELS[0]);
  const [people, setPeople]         = useState([]);
  const [phase, setPhase]           = useState('memorize');
  const [timeLeft, setTimeLeft]     = useState(0);
  const [roundIdx, setRoundIdx]     = useState(0);
  const [questions, setQuestions]   = useState([]);
  const [lastAnswer, setLastAnswer] = useState(null);
  const [wrongName, setWrongName]   = useState('');
  const [score, setScore]           = useState(0);
  const [closure, setClosure]       = useState(CLOSURES[0]);
  const lastClosureIdx              = useRef(-1);
  const timerRef                    = useRef(null);
  const timers                      = useRef([]);

  const clearTimers = () => {
    clearInterval(timerRef.current);
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const buildQuestions = (sessionPeople, lvl) => {
    return shuffle(sessionPeople).slice(0, lvl.rounds).map((person) => {
      const distractors = shuffle(sessionPeople.filter(p => p.name !== person.name)).slice(0, lvl.options - 1);
      return { person, options: shuffle([person, ...distractors]) };
    });
  };

  const startGame = (chosenLevel) => {
    clearTimers();
    const lvl = chosenLevel || level;
    setLevel(lvl);
    const sessionPeople = shuffle(PEOPLE_BANK).slice(0, lvl.faceCount);
    setQuestions(buildQuestions(sessionPeople, lvl));
    setPeople(sessionPeople);
    setRoundIdx(0);
    setLastAnswer(null);
    setScore(0);
    setPhase('memorize');
    setTimeLeft(lvl.memorySecs);
    setScreen('playing');

    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); setPhase('recall'); return 0; }
        return t - 1;
      });
    }, 1000);
  };

  const handleAnswer = (chosen) => {
    if (lastAnswer !== null) return;
    const { person } = questions[roundIdx];
    const correct = chosen.name === person.name;
    if (!correct) setWrongName(person.name);
    setLastAnswer(correct ? 'correct' : 'wrong');
    if (correct) setScore(s => s + 1);

    const t = setTimeout(() => {
      setLastAnswer(null); setWrongName('');
      if (roundIdx + 1 >= questions.length) {
        const candidates = CLOSURES.map((_, i) => i).filter(i => i !== lastClosureIdx.current);
        const ni = candidates[Math.floor(Math.random() * candidates.length)];
        lastClosureIdx.current = ni;
        setClosure(CLOSURES[ni]);
        setScreen('over');
      } else {
        setRoundIdx(i => i + 1);
      }
    }, 1400);
    timers.current.push(t);
  };

  const currentQuestion = questions[roundIdx];
  const progressPct = phase === 'memorize'
    ? ((level.memorySecs - timeLeft) / level.memorySecs) * 100
    : (roundIdx / questions.length) * 100;

  return (
    <>
      <style>{`
        .caras-app {
          --bg:#FAF6EE; --bg-warm:#F4ECDB; --accent:#9B6B4B; --accent-deep:#7A4F32;
          --accent-soft:#E8D5C2; --good:#5A7A3E; --good-soft:#DCE7C9;
          --warn:#C84B31; --warn-soft:#F1D4C9; --text:#2B2118; --text-soft:#6B5D4E;
          --border:#D9CCB5; --key-shadow:#C8B895;
          font-family:'Atkinson Hyperlegible',system-ui,sans-serif;
          color:var(--text); background:var(--bg); min-height:100vh; width:100%;
          display:flex; flex-direction:column; align-items:center;
          padding:48px 24px; box-sizing:border-box; font-size:19px; line-height:1.5;
        }
        .df { font-family:'Fraunces',Georgia,serif; font-weight:500; }
        .primary-button {
          background:var(--accent); color:white; border:none;
          font-family:'Atkinson Hyperlegible',sans-serif;
          font-size:22px; font-weight:700; padding:22px 56px; border-radius:14px;
          cursor:pointer; min-height:72px; min-width:240px;
          box-shadow:0 4px 0 0 var(--accent-deep);
          transition:transform 150ms ease,box-shadow 150ms ease;
        }
        .primary-button:hover { transform:translateY(-2px); box-shadow:0 6px 0 0 var(--accent-deep); }
        .primary-button:active { transform:translateY(2px); box-shadow:0 2px 0 0 var(--accent-deep); }
        .secondary-button {
          background:transparent; color:var(--text-soft); border:2px solid var(--border);
          font-family:'Atkinson Hyperlegible',sans-serif; font-size:19px; font-weight:700;
          padding:18px 36px; border-radius:12px; cursor:pointer; min-height:64px; transition:all 150ms ease;
        }
        .secondary-button:hover { background:var(--bg-warm); color:var(--text); border-color:var(--text-soft); }
        .start-screen { max-width:560px; width:100%; text-align:center; padding:80px 24px 40px; animation:fadeIn 600ms ease-out; }
        .eyebrow { font-size:14px; font-weight:700; letter-spacing:0.18em; text-transform:uppercase; color:var(--accent); margin-bottom:24px; }
        .start-title { font-size:56px; line-height:1; margin:0 0 32px 0; letter-spacing:0.02em; text-transform:uppercase; font-weight:600; color:var(--text); }
        .start-desc { font-size:22px; line-height:1.55; color:var(--text-soft); margin:0 auto 56px; max-width:440px; }
        .start-desc strong { color:var(--text); font-weight:700; }
        .footnote { margin-top:40px; color:var(--text-soft); font-size:17px; }
        .diff-screen { max-width:560px; width:100%; padding:40px 16px; animation:fadeIn 400ms ease-out; }
        .diff-title { font-size:48px; line-height:1.1; margin:0 0 12px 0; text-align:center; }
        .diff-sub { font-size:19px; color:var(--text-soft); text-align:center; margin:0 0 48px 0; }
        .level-opts { display:flex; flex-direction:column; gap:16px; margin-bottom:32px; }
        .level-btn {
          background:white; border:2px solid var(--border); border-radius:16px;
          padding:24px 28px; cursor:pointer; font-family:inherit; text-align:left;
          display:flex; align-items:center; justify-content:space-between; min-height:88px;
          transition:all 180ms ease; box-shadow:0 3px 0 0 var(--border);
        }
        .level-btn:hover { border-color:var(--accent); background:var(--accent-soft); transform:translateY(-2px); box-shadow:0 5px 0 0 var(--accent-deep); }
        .level-lbl { font-family:'Fraunces',Georgia,serif; font-size:32px; font-weight:500; color:var(--text); }
        .level-hint { font-size:15px; color:var(--text-soft); text-align:right; line-height:1.5; }
        .diff-footer { display:flex; justify-content:center; }
        .game-screen { max-width:760px; width:100%; animation:fadeIn 400ms ease-out; }
        .game-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:28px; padding:0 8px; }
        .game-title { font-size:32px; margin:0; text-transform:uppercase; letter-spacing:0.04em; font-weight:600; color:var(--text); }
        .game-lvl { font-size:14px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; color:var(--accent); margin-top:4px; }
        .stats { display:flex; gap:28px; }
        .stat-b { text-align:right; }
        .stat-lbl { font-size:14px; text-transform:uppercase; letter-spacing:0.12em; color:var(--text-soft); font-weight:700; }
        .stat-val { font-family:'Fraunces',Georgia,serif; font-size:26px; font-weight:500; color:var(--text); margin-top:2px; }
        .prog-wrap { height:8px; background:var(--border); border-radius:999px; margin-bottom:32px; overflow:hidden; }
        .prog-fill { height:100%; background:var(--accent); border-radius:999px; transition:width 800ms linear; }
        .phase-banner { text-align:center; margin-bottom:32px; }
        .phase-lbl { font-size:14px; font-weight:700; letter-spacing:0.18em; text-transform:uppercase; color:var(--text-soft); margin-bottom:8px; }
        .phase-msg { font-family:'Fraunces',Georgia,serif; font-size:44px; font-weight:600; color:var(--text); line-height:1.1; }
        .phase-timer { font-family:'Fraunces',Georgia,serif; font-size:28px; font-weight:500; color:var(--accent); margin-top:8px; }
        .faces-grid { display:flex; flex-wrap:wrap; justify-content:center; gap:32px 28px; margin-bottom:40px; }
        .recall-area { display:flex; flex-direction:column; align-items:center; gap:28px; margin-bottom:32px; }
        .recall-q {
          background:var(--bg-warm); border:2px solid var(--border); border-radius:20px;
          padding:36px 32px; width:100%; display:flex; flex-direction:column; align-items:center; gap:20px;
          transition:background 250ms ease,border-color 250ms ease;
        }
        .recall-q.correct { background:var(--good-soft); border-color:var(--good); }
        .recall-q.wrong { background:var(--warn-soft); border-color:var(--warn); animation:shake 350ms ease-in-out; }
        @keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-8px)} 75%{transform:translateX(8px)} }
        .recall-instr { font-size:17px; font-weight:700; text-transform:uppercase; letter-spacing:0.14em; color:var(--text-soft); }
        .recall-feedback { font-size:22px; font-weight:700; color:var(--text); }
        .name-opts { display:flex; flex-direction:column; gap:14px; width:100%; max-width:480px; }
        .name-opt {
          background:white; border:2px solid var(--border); border-radius:16px;
          padding:16px 24px; cursor:pointer; font-family:inherit; text-align:left;
          display:flex; align-items:center; gap:16px; min-height:80px;
          transition:all 150ms ease; box-shadow:0 3px 0 0 var(--key-shadow);
        }
        .name-opt:hover:not(:disabled) { border-color:var(--accent); background:var(--accent-soft); transform:translateY(-2px); box-shadow:0 5px 0 0 var(--accent-deep); }
        .name-opt:disabled { cursor:default; opacity:0.8; }
        .name-opt-text { font-family:'Fraunces',Georgia,serif; font-size:26px; font-weight:500; color:var(--text); line-height:1.2; }
        .name-opt-sur { font-size:17px; color:var(--text-soft); font-weight:400; }
        .game-footer { display:flex; justify-content:center; margin-top:8px; }
        .over-screen { max-width:560px; width:100%; text-align:center; padding:60px 24px 40px; animation:fadeInUp 700ms cubic-bezier(0.16,1,0.3,1); }
        .over-emoji { font-size:80px; margin-bottom:16px; display:inline-block; animation:bounce 1.4s ease-in-out infinite; }
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        .over-tag { font-size:14px; font-weight:700; letter-spacing:0.18em; text-transform:uppercase; color:var(--accent); margin-bottom:24px; }
        .over-title { font-size:76px; line-height:1.05; margin:0 0 20px 0; letter-spacing:-0.02em; }
        .over-sub { font-size:28px; line-height:1.4; color:var(--text-soft); margin:0 auto 56px; max-width:460px; }
        .over-stats { display:flex; justify-content:center; gap:24px; margin-bottom:56px; flex-wrap:wrap; }
        .over-stat { background:var(--bg-warm); border:2px solid var(--border); border-radius:16px; padding:28px 36px; min-width:140px; }
        .over-num { font-family:'Fraunces',Georgia,serif; font-size:48px; font-weight:500; color:var(--accent); line-height:1; }
        .over-lbl { font-size:15px; font-weight:700; text-transform:uppercase; letter-spacing:0.12em; color:var(--text-soft); margin-top:12px; }
        .over-btns { display:flex; flex-direction:column; gap:16px; align-items:center; }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes fadeInUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @media(max-width:640px){
          .caras-app{padding:24px 16px}
          .start-title{font-size:40px}
          .phase-msg{font-size:32px}
          .name-opt-text{font-size:22px}
          .over-title{font-size:52px}
        }
      `}</style>

      <div className="caras-app">

        {screen === 'start' && (
          <div className="start-screen">
            <div className="eyebrow">Memoria · Sesión de hoy</div>
            <h1 className="df start-title">Caras y Nombres</h1>
            <p className="start-desc">
              Te mostramos unas personas con sus nombres.<br />
              <strong>Memorizalos</strong>, y después te preguntamos quién es quién.
            </p>
            <button className="primary-button" onClick={() => setScreen('difficulty')}>Comenzar</button>
            <p className="footnote">Unos 7 minutos · Tomate tu tiempo</p>
          </div>
        )}

        {screen === 'difficulty' && (
          <div className="diff-screen">
            <h1 className="df diff-title">Elegí cómo jugar</h1>
            <p className="diff-sub">Podés cambiarlo en cualquier momento</p>
            <div className="level-opts">
              {LEVELS.map(lvl => (
                <button key={lvl.id} className="level-btn" onClick={() => startGame(lvl)}>
                  <span className="level-lbl">{lvl.label}</span>
                  <span className="level-hint">{lvl.hint}</span>
                </button>
              ))}
            </div>
            <div className="diff-footer">
              <button className="secondary-button" onClick={() => setScreen('start')}>Volver</button>
            </div>
          </div>
        )}

        {screen === 'playing' && (
          <div className="game-screen">
            <header className="game-header">
              <div>
                <h2 className="df game-title">Caras y Nombres</h2>
                <div className="game-lvl">{level.label}</div>
              </div>
              <div className="stats">
                {phase === 'recall' && (
                  <>
                    <div className="stat-b">
                      <div className="stat-lbl">Pregunta</div>
                      <div className="stat-val">{roundIdx + 1} de {questions.length}</div>
                    </div>
                    <div className="stat-b">
                      <div className="stat-lbl">Aciertos</div>
                      <div className="stat-val">{score}</div>
                    </div>
                  </>
                )}
              </div>
            </header>

            <div className="prog-wrap">
              <div className="prog-fill" style={{ width: `${progressPct}%` }} />
            </div>

            {phase === 'memorize' && (
              <>
                <div className="phase-banner">
                  <div className="phase-lbl">Fase 1 de 2</div>
                  <div className="phase-msg">Memorizá las caras</div>
                  <div className="phase-timer">⏱ {timeLeft} segundos</div>
                </div>
                <div className="faces-grid">
                  {people.map((person, i) => (
                    <Avatar key={i} person={person} size="md" showName={true} />
                  ))}
                </div>
              </>
            )}

            {phase === 'recall' && currentQuestion && (
              <div className="recall-area">
                <div className="phase-banner">
                  <div className="phase-lbl">Fase 2 de 2</div>
                  <div className="phase-msg">¿Cómo se llama?</div>
                </div>
                <div className={`recall-q ${lastAnswer || ''}`}>
                  <Avatar person={currentQuestion.person} size="lg" showName={false} />
                  <div className={lastAnswer ? 'recall-feedback' : 'recall-instr'}>
                    {lastAnswer === 'correct' && '¡Correcto!'}
                    {lastAnswer === 'wrong'   && `Era ${wrongName}`}
                    {!lastAnswer              && '¿Cuál era su nombre?'}
                  </div>
                </div>
                <div className="name-opts">
                  {currentQuestion.options.map((person, i) => (
                    <button key={i} className="name-opt" onClick={() => handleAnswer(person)} disabled={lastAnswer !== null}>
                      <Avatar person={person} size="sm" showName={false} />
                      <div className="name-opt-text">
                        {person.name}<br />
                        <span className="name-opt-sur">{person.surname}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="game-footer">
              <button className="secondary-button" onClick={() => { clearTimers(); navigate('/'); }}>
                Terminar partida
              </button>
            </div>
          </div>
        )}

        {screen === 'over' && (
          <div className="over-screen">
            <div className="over-emoji">🌟</div>
            <div className="over-tag">Nivel {level.label}</div>
            <h1 className="df over-title">{closure.title}</h1>
            <p className="over-sub">{closure.message}</p>
            <div className="over-stats">
              <div className="over-stat"><div className="over-num">{score}</div><div className="over-lbl">Aciertos</div></div>
              <div className="over-stat"><div className="over-num">{questions.length}</div><div className="over-lbl">Preguntas</div></div>
            </div>
            <div className="over-btns">
              <button className="primary-button" onClick={() => startGame(level)}>Jugar de nuevo</button>
              <button className="secondary-button" onClick={() => navigate('/')}>Elegir otro juego</button>
            </div>
          </div>
        )}

      </div>
    </>
  );
}
