// Kids GK Quiz — React + Tailwind (CDN build)
const { useState, useEffect, useMemo, useRef } = React;

const DEFAULT_SETTINGS = {
  player: "",
  ageGroup: "5",
  quizLength: 10,
  shuffle: true,
  showHints: true,
  perQuestionTimerSec: 0, // 0 = no timer
};

const QUESTIONS = {
  "5": [
    { q: "What color is the sky on a clear day?", options: ["Green", "Blue", "Red", "Purple"], answer: 1, hint: "Think of daytime above your head." },
    { q: "Which animal says 'meow'?", options: ["Dog", "Cat", "Cow", "Duck"], answer: 1, hint: "It loves to chase yarn." },
    { q: "How many legs does a spider have?", options: ["6", "7", "8", "10"], answer: 2, hint: "Two more than an insect!" },
    { q: "Which one is a fruit?", options: ["Carrot", "Banana", "Potato", "Broccoli"], answer: 1, hint: "Monkeys love it." },
    { q: "What do we use to see?", options: ["Ears", "Eyes", "Nose", "Tongue"], answer: 1, hint: "Two of them on your face." },
    { q: "Which day comes after Monday?", options: ["Sunday", "Friday", "Tuesday", "Wednesday"], answer: 2, hint: "Mon, __, Wed…" },
    { q: "Which is bigger: an elephant or a mouse?", options: ["Elephant", "Mouse", "Same size", "Neither"], answer: 0, hint: "Very big ears and trunk." },
    { q: "What do bees make?", options: ["Milk", "Honey", "Juice", "Cheese"], answer: 1, hint: "Sweet and sticky!" },
    { q: "How many wheels does a bicycle have?", options: ["1", "2", "3", "4"], answer: 1, hint: "Bi means two." },
    { q: "Which shape has 3 sides?", options: ["Square", "Triangle", "Circle", "Rectangle"], answer: 1, hint: "Try draw a roof." },
    { q: "What do we drink to stay healthy and strong?", options: ["Soda", "Water", "Paint", "Salt"], answer: 1, hint: "Clear and refreshing." },
    { q: "Which animal is the 'King of the Jungle'?", options: ["Lion", "Rabbit", "Frog", "Sheep"], answer: 0, hint: "Big cat with a mane." },
    { q: "Which is a primary color?", options: ["Pink", "Blue", "Brown", "Gray"], answer: 1, hint: "Also the color of the sky!" },
    { q: "What do we wear on our feet?", options: ["Gloves", "Shoes", "Hats", "Scarves"], answer: 1, hint: "Lace them up to play." },
    { q: "Which one can fly?", options: ["Fish", "Bird", "Turtle", "Snake"], answer: 1, hint: "Feathers help a lot." },
  ],
  "10": [
    { q: "Which planet do we live on?", options: ["Mars", "Earth", "Venus", "Jupiter"], answer: 1, hint: "The Blue Planet." },
    { q: "What gas do plants breathe in that humans breathe out?", options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Helium"], answer: 2, hint: "CO₂" },
    { q: "What is H2O commonly called?", options: ["Salt", "Water", "Sugar", "Sand"], answer: 1, hint: "Covers most of Earth." },
    { q: "Which continent is Bangladesh in?", options: ["Africa", "Europe", "Asia", "Australia"], answer: 2, hint: "Largest continent." },
    { q: "Who wrote 'The Jungle Book'?", options: ["Mark Twain", "Rudyard Kipling", "J. K. Rowling", "Roald Dahl"], answer: 1, hint: "R.K." },
    { q: "What do we call a baby frog?", options: ["Calf", "Cub", "Tadpole", "Kitten"], answer: 2, hint: "Lives in water first." },
    { q: "How many degrees in a right angle?", options: ["45°", "60°", "90°", "180°"], answer: 2, hint: "Corner of a rectangle." },
    { q: "Which ocean is the largest?", options: ["Indian", "Atlantic", "Arctic", "Pacific"], answer: 3, hint: "Covers a third of Earth." },
    { q: "What force pulls objects toward Earth?", options: ["Friction", "Gravity", "Magnetism", "Electricity"], answer: 1, hint: "Keeps us on the ground." },
    { q: "What is the capital of Bangladesh?", options: ["Dhaka", "Chittagong", "Khulna", "Rajshahi"], answer: 0, hint: "Also the largest city." },
    { q: "Which metal is liquid at room temperature?", options: ["Iron", "Mercury", "Aluminum", "Copper"], answer: 1, hint: "Thermometers used it." },
    { q: "How many continents are there?", options: ["5", "6", "7", "8"], answer: 2, hint: "A, Af, E, NA, SA, O, An" },
    { q: "What part of the plant makes food?", options: ["Roots", "Leaves", "Stem", "Flower"], answer: 1, hint: "Photosynthesis happens here." },
    { q: "Which is the smallest prime number?", options: ["0", "1", "2", "3"], answer: 2, hint: "Only even prime." },
    { q: "What do we call the study of weather?", options: ["Geology", "Biology", "Meteorology", "Astronomy"], answer: 2, hint: "Forecasts come from this." },
  ],
};

function useLocalStorage(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
  }, [key, state]);
  return [state, setState];
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function ProgressBar({ value, max }) {
  return (
    <div className="w-full h-3 bg-gray-200 rounded-2xl overflow-hidden">
      <div
        className="h-3 bg-blue-500 transition-all"
        style={{ width: `${Math.min(100, (value / max) * 100)}%` }}
      />
    </div>
  );
}

function Timer({ seconds, onExpire, running, keySeed }) {
  const [time, setTime] = useState(seconds);
  const intervalRef = useRef(null);

  useEffect(() => {
    setTime(seconds);
  }, [seconds, keySeed]);

  useEffect(() => {
    if (!running || seconds === 0) return;
    intervalRef.current = setInterval(() => setTime((t) => t - 1), 1000);
    return () => clearInterval(intervalRef.current);
  }, [running, keySeed, seconds]);

  useEffect(() => {
    if (time === 0 && seconds > 0) {
      onExpire?.();
    }
  }, [time, onExpire, seconds]);

  if (seconds === 0) return null;
  return (
    <div className="text-sm font-medium text-gray-700">Time left: {time}s</div>
  );
}

function CustomQuestionForm({ ageGroup, onAdd }) {
  const [q, setQ] = useState("");
  const [a, setA] = useState(0);
  const [opts, setOpts] = useState(["", "", "", ""]);
  const [hint, setHint] = useState("");

  function setOpt(i, val) {
    const next = [...opts];
    next[i] = val;
    setOpts(next);
  }

  function submit(e) {
    e.preventDefault();
    if (!q.trim() || opts.some((o) => !o.trim())) return alert("Please fill all fields.");
    onAdd({ q, options: opts, answer: Number(a), hint: hint || "" });
    setQ("");
    setA(0);
    setOpts(["", "", "", ""]);
    setHint("");
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="text-sm text-gray-700">Adding to age group <span className="font-semibold">{ageGroup}</span></div>
      <div>
        <label className="block text-sm font-medium mb-1">Question</label>
        <input className="w-full rounded-xl border px-3 py-2" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {opts.map((val, i) => (
          <div key={i}>
            <label className="block text-xs font-medium mb-1">Option {i + 1}</label>
            <input className="w-full rounded-xl border px-3 py-2" value={val} onChange={(e) => setOpt(i, e.target.value)} />
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium">Correct option</label>
        <select
          className="rounded-xl border px-3 py-2"
          value={a}
          onChange={(e) => setA(Number(e.target.value))}
        >
          <option value={0}>1</option>
          <option value={1}>2</option>
          <option value={2}>3</option>
          <option value={3}>4</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Hint (optional)</label>
        <input className="w-full rounded-xl border px-3 py-2" value={hint} onChange={(e) => setHint(e.target.value)} />
      </div>
      <button className="mt-1 w-full sm:w-auto px-4 py-2 rounded-2xl bg-emerald-600 text-white font-semibold shadow hover:shadow-md">
        Add Question
      </button>
    </form>
  );
}

function KidsGKQuiz() {
  const [settings, setSettings] = useLocalStorage(
    "kids_gk_quiz_settings",
    DEFAULT_SETTINGS
  );
  const [stage, setStage] = useState("setup"); // setup | playing | review
  const [deck, setDeck] = useState([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]); // {choice, correct}
  const [keySeed, setKeySeed] = useState(0);

  const pool = QUESTIONS[settings.ageGroup] || [];

  const preparedDeck = useMemo(() => {
    const base = settings.shuffle ? shuffleArray(pool) : [...pool];
    return base.slice(0, Math.min(settings.quizLength, base.length));
  }, [pool, settings.shuffle, settings.quizLength]);

  const current = deck[index];
  const correctCount = answers.filter((a) => a?.correct).length;

  function startQuiz() {
    setDeck(preparedDeck);
    setIndex(0);
    setAnswers([]);
    setStage("playing");
    setKeySeed((k) => k + 1);
  }

  function recordAnswer(choiceIndex) {
    if (!current) return;
    const correct = choiceIndex === current.answer;
    const newAns = { choice: choiceIndex, correct };
    const updated = [...answers];
    updated[index] = newAns;
    setAnswers(updated);
  }

  function nextQuestion() {
    if (index + 1 < deck.length) {
      setIndex(index + 1);
      setKeySeed((k) => k + 1);
    } else {
      setStage("review");
    }
  }

  function restart() {
    setStage("setup");
    setDeck([]);
    setIndex(0);
    setAnswers([]);
  }

  function addCustomQuestion(q) {
    const group = settings.ageGroup;
    QUESTIONS[group] = [...QUESTIONS[group], q];
  }

  return (
    <div className="min-h-screen safe bg-gradient-to-b from-sky-50 to-white text-gray-900">
      <div className="max-w-4xl mx-auto p-4 sm:p-6 md:p-8">
        <header className="mb-6 flex items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Kids GK Quiz <span className="text-blue-600">(Ages 5 & 10)</span>
          </h1>
          <button
            onClick={restart}
            className="px-3 py-2 rounded-xl border text-sm font-medium hover:bg-gray-50"
          >
            Home
          </button>
        </header>

        {stage === "setup" && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow p-5">
              <h2 className="text-xl font-semibold mb-4">Set up</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Player name</label>
                  <input
                    className="w-full rounded-xl border px-3 py-2"
                    value={settings.player}
                    placeholder="e.g., Ayaan or Jannat"
                    onChange={(e) =>
                      setSettings({ ...settings, player: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Age group</label>
                  <div className="flex gap-2">
                    {["5", "10"].map((g) => (
                      <button
                        key={g}
                        onClick={() => setSettings({ ...settings, ageGroup: g })}
                        className={`px-3 py-2 rounded-xl border text-sm font-medium ${settings.ageGroup === g ? "bg-blue-600 text-white" : ""}`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Number of questions</label>
                  <input
                    type="number"
                    min={5}
                    max={15}
                    className="w-32 rounded-xl border px-3 py-2"
                    value={settings.quizLength}
                    onChange={(e) =>
                      setSettings({ ...settings, quizLength: Number(e.target.value) })
                    }
                  />
                  <p className="text-xs text-gray-500 mt-1">Pool has {pool.length} questions.</p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={settings.shuffle}
                      onChange={(e) =>
                        setSettings({ ...settings, shuffle: e.target.checked })
                      }
                    />
                    Shuffle questions
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={settings.showHints}
                      onChange={(e) =>
                        setSettings({ ...settings, showHints: e.target.checked })
                      }
                    />
                    Show hints
                  </label>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Per-question timer (seconds)</label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    className="w-32 rounded-xl border px-3 py-2"
                    value={settings.perQuestionTimerSec}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        perQuestionTimerSec: Math.max(0, Number(e.target.value)),
                      })
                    }
                  />
                  <p className="text-xs text-gray-500 mt-1">Set to 0 for no timer.</p>
                </div>
                <button
                  onClick={startQuiz}
                  className="mt-2 w-full sm:w-auto px-4 py-2 rounded-2xl bg-blue-600 text-white font-semibold shadow hover:shadow-md"
                >
                  Start Quiz
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow p-5">
              <h2 className="text-xl font-semibold mb-4">Add a custom question</h2>
              <CustomQuestionForm
                ageGroup={settings.ageGroup}
                onAdd={(q) => {
                  addCustomQuestion(q);
                  alert("Added! It will appear in the next quiz.");
                }}
              />
              <p className="text-xs text-gray-500 mt-4">Tip: Add a few of your child's favorite topics to keep things fun.</p>
            </div>
          </div>
        )}

        {stage === "playing" && (
          <div className="bg-white rounded-2xl shadow p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm text-gray-700">
                {settings.player ? (
                  <span className="font-semibold">{settings.player}</span>
                ) : (
                  <span className="italic">Guest</span>
                )}
                , Age {settings.ageGroup}
              </div>
              <div className="text-sm text-gray-700">
                Score: <span className="font-semibold">{answers.filter((a)=>a?.correct).length}</span> / {deck.length}
              </div>
            </div>

            <ProgressBar value={Math.min(deck.length, Math.max(0, deck.length ? (deck.findIndex((_,i)=>i===deck.length?false:false), 0) : 0) + (deck.length ? 0 : 0) + (Math.min(deck.length, Math.max(0, 0)))} max={deck.length} />

            {current && (
              <div className="mt-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-lg sm:text-xl font-semibold">Q{index + 1}. {current.q}</h3>
                  <Timer
                    seconds={settings.perQuestionTimerSec}
                    running={answers[index] == null}
                    onExpire={() => {
                      if (answers[index] == null) {
                        recordAnswer(-1); // timeout
                      }
                    }}
                    keySeed={0 + index}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  {current.options.map((opt, i) => {
                    const picked = answers[index]?.choice === i;
                    const locked = answers[index] != null;
                    const correct = current.answer === i;
                    const showState = locked && (picked || correct);
                    const base = "w-full text-left px-4 py-3 rounded-xl border transition shadow-sm";
                    const state = !locked
                      ? "hover:bg-gray-50"
                      : picked && correct
                      ? "bg-green-100 border-green-400"
                      : picked && !correct
                      ? "bg-red-100 border-red-400"
                      : correct
                      ? "bg-green-50 border-green-300"
                      : "opacity-70";
                    return (
                      <button
                        key={i}
                        disabled={locked}
                        onClick={() => recordAnswer(i)}
                        className={`${base} ${state}`}
                      >
                        <span className="font-medium">{String.fromCharCode(65 + i)}.</span>{" "}
                        {opt}
                        {showState && picked && correct && (
                          <span className="ml-2 text-green-700 font-semibold">✓</span>
                        )}
                        {showState && picked && !correct && (
                          <span className="ml-2 text-red-700 font-semibold">✕</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {settings.showHints && answers[index] == null && (
                  <div className="text-sm text-blue-700 bg-blue-50 rounded-xl p-3 border border-blue-200">
                    Hint: {current.hint}
                  </div>
                )}

                <div className="flex items-center justify-between mt-2">
                  <div className="text-sm text-gray-600">
                    {answers[index] != null && (
                      answers[index].correct ? "Nice!" : "Good try—check the green choice."
                    )}
                  </div>
                  <button
                    onClick={() => {
                      if (index + 1 < deck.length) {
                        setIndex(index + 1);
                      } else {
                        setStage("review");
                      }
                    }}
                    disabled={answers[index] == null}
                    className={`px-4 py-2 rounded-2xl font-semibold shadow ${answers[index] == null ? "bg-gray-200 text-gray-500 cursor-not-allowed" : "bg-blue-600 text-white hover:shadow-md"}`}
                  >
                    {index + 1 < deck.length ? "Next" : "Finish"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {stage === "review" && (
          <div className="bg-white rounded-2xl shadow p-5">
            <h2 className="text-xl font-bold mb-4">Well done!</h2>
            <p className="mb-2">Final score: <span className="font-semibold">{answers.filter((a)=>a?.correct).length}</span> / {deck.length}</p>

            <div className="mt-6 space-y-3">
              {deck.map((q, i) => {
                const a = answers[i];
                const correctOpt = q.options[q.answer];
                const yourOpt = a?.choice >= 0 ? q.options[a.choice] : "(no answer)";
                const ok = a?.correct;
                return (
                  <div key={i} className={`rounded-xl border p-3 ${ok ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
                    <div className="font-medium">Q{i + 1}. {q.q}</div>
                    <div className="text-sm">Correct: <span className="font-semibold">{correctOpt}</span></div>
                    <div className="text-sm">Your answer: <span className={`font-semibold ${ok ? "text-green-700" : "text-red-700"}`}>{yourOpt}</span></div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => {
                  // restart a fresh quiz using current settings
                  const base = settings.shuffle ? shuffleArray(QUESTIONS[settings.ageGroup]) : [...QUESTIONS[settings.ageGroup]];
                  const newDeck = base.slice(0, Math.min(settings.quizLength, base.length));
                  setDeck(newDeck);
                  setIndex(0);
                  setAnswers([]);
                  setStage("playing");
                }}
                className="px-4 py-2 rounded-2xl bg-blue-600 text-white font-semibold shadow hover:shadow-md"
              >
                Play Again
              </button>
              <button
                onClick={() => {
                  setStage("setup");
                  setDeck([]);
                  setIndex(0);
                  setAnswers([]);
                }}
                className="px-4 py-2 rounded-2xl border font-semibold hover:bg-gray-50"
              >
                Change Settings
              </button>
            </div>
          </div>
        )}

        <footer className="mt-8 text-xs text-gray-500 text-center">
          Built for families. Add your own questions to match school topics.
        </footer>
      </div>
    </div>
  );
}

// Mount app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<KidsGKQuiz />);
