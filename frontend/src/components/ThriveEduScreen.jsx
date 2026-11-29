import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, setPlayerCharacter, completeGameLesson } from '../db';

const CHARACTERS = [
  { id: 'peach', name: 'Princess Peach', icon: '👑', perk: 'Royal Budget Wisdom' },
  { id: 'mario', name: 'Mario', icon: '🍄', perk: 'Steady Coin Collector' },
  { id: 'luigi', name: 'Luigi', icon: '⭐', perk: 'Careful Risk Planner' },
  { id: 'toad', name: 'Toad', icon: '🛡️', perk: 'Emergency Vault Keeper' },
  { id: 'yoshi', name: 'Yoshi', icon: '🦖', perk: 'Compound Growth Sprinter' }
];

export const GAME_MODULES = [
  {
    id: 'budget',
    world: 'World 1',
    title: '1. Budget Castle',
    badge: '🏰',
    summary: 'Chart your monthly cash flow path and stop coin leaks.',
    phases: [
      {
        key: 'budget-p1',
        phaseNumber: 1,
        title: 'Phase 1: The 50/30/20 Coin Map',
        lesson:
          'Every coin entering your castle needs a job before the month starts. The 50/30/20 rule assigns 50% of take-home pay to Needs (housing, utilities, groceries), 30% to Wants, and 20% straight into Savings & Debt Paydown.',
        challengePrompt:
          'You earn $3,000/month after taxes. Using the 50/30/20 rule, how many coins go to Savings & Debt Paydown?',
        options: ['$300 (10%)', '$600 (20%)', '$1,500 (50%)'],
        correctIndex: 1
      },
      {
        key: 'budget-p2',
        phaseNumber: 2,
        title: 'Phase 2: Plugging Invisible Subscription Pipes',
        lesson:
          'Recurring auto-debits drain your treasury silently. Auditing bank statements every 30 days and capping variable spending with weekly envelopes keeps your savings rate above 20%.',
        challengePrompt:
          'Which move best protects a tight monthly budget when utility bills spike?',
        options: [
          'Pause unused subscriptions and trim the 30% Wants bucket first',
          'Skip tracking expenses until next year',
          'Put all groceries on a high-APR card without a payoff plan'
        ],
        correctIndex: 0
      }
    ]
  },
  {
    id: 'emotion',
    world: 'World 2',
    title: '2. Emotion & Immediate Gratification',
    badge: '🔥',
    summary: 'Defeat impulse Bowser traps and master the 48-hour cooldown.',
    phases: [
      {
        key: 'emotion-p1',
        phaseNumber: 1,
        title: 'Phase 1: The 48-Hour Cool-Down Shield',
        lesson:
          'Flash sales and late-night scrolling trigger dopamine spikes that disguise wants as emergencies. Waiting 48 hours before any unplanned purchase over $50 cuts impulse spending by over half.',
        challengePrompt:
          'You spot a $120 limited-edition jacket online at midnight. What is your winning power-up?',
        options: [
          'Buy immediately before thinking',
          'Add it to a 48-hour wishlist and check your budget first',
          'Use your emergency rent fund'
        ],
        correctIndex: 1
      },
      {
        key: 'emotion-p2',
        phaseNumber: 2,
        title: 'Phase 2: Present Bias vs. Future You',
        lesson:
          'Immediate gratification trades long-term freedom for a 5-minute thrill. Naming your savings goal (like "Debt-Free Crown" or "Home Down Payment") makes future rewards feel concrete today.',
        challengePrompt:
          'How do you beat "Present Bias" on payday?',
        options: [
          'Automate savings transfer on payday before spending begins',
          'Save whatever is left on the last day of the month',
          'Keep all money in one spending account'
        ],
        correctIndex: 0
      }
    ]
  },
  {
    id: 'wealth',
    world: 'World 3',
    title: '3. Wealth Building Skyway',
    badge: '🌟',
    summary: 'Climb beanstalks of compound interest and diversified assets.',
    phases: [
      {
        key: 'wealth-p1',
        phaseNumber: 1,
        title: 'Phase 1: The Magic of Compounding Coins',
        lesson:
          'Compound growth means your earnings generate their own earnings. Starting 10 years earlier with smaller contributions often beats investing double the amount later in life.',
        challengePrompt:
          'What makes compound interest accelerate over time?',
        options: [
          'Reinvesting returns so gains earn new gains each year',
          'Withdrawing gains every month to spend',
          'Keeping cash under a mattress'
        ],
        correctIndex: 0
      },
      {
        key: 'wealth-p2',
        phaseNumber: 2,
        title: 'Phase 2: Emergency Fortress + Index Diversification',
        lesson:
          'Before chasing high returns, build a 3-to-6-month emergency fund in a high-yield account so you never have to sell long-term investments during a market dip.',
        challengePrompt:
          'Why build a 3–6 month emergency fund before aggressive investing?',
        options: [
          'So unexpected car or medical bills do not force you into high-interest debt',
          'Because savings accounts pay 50% interest',
          'To avoid ever budgeting again'
        ],
        correctIndex: 0
      }
    ]
  },
  {
    id: 'finance101',
    world: 'World 4',
    title: '4. Finance 101 Star Road',
    badge: '🎓',
    summary: 'Master APR, credit utilization, and net worth fundamentals.',
    phases: [
      {
        key: 'finance101-p1',
        phaseNumber: 1,
        title: 'Phase 1: APR & Credit Utilization Mastery',
        lesson:
          'Annual Percentage Rate (APR) is the yearly cost of borrowing. Keeping credit card utilization under 30% (and ideally under 10%) while paying the statement balance in full builds top-tier credit without paying interest.',
        challengePrompt:
          'If your credit card limit is $1,000, what balance keeps utilization under the 30% rule?',
        options: ['Under $300', '$750', '$990'],
        correctIndex: 0
      },
      {
        key: 'finance101-p2',
        phaseNumber: 2,
        title: 'Phase 2: Net Worth = Assets Minus Liabilities',
        lesson:
          'Income is what flows in; Net Worth is what you keep. Subtracting total liabilities (loans, card balances) from total assets (cash, investments, property) shows your true financial score.',
        challengePrompt:
          'You have $12,000 in savings/assets and $4,000 in student loans. What is your Net Worth?',
        options: ['$16,000', '$8,000', '$4,000'],
        correctIndex: 1
      }
    ]
  }
];

export default function ThriveEduScreen({ profile }) {
  const email = profile.playerId.toLowerCase();
  const progress = useLiveQuery(() => db.progress.get(email), [email]);
  const reward = useLiveQuery(() => db.rewards.get(email), [email]);

  const completedLessons = progress?.completedLessons || [];
  const selectedCharId = progress?.characterId || 'peach';
  const activeCharacter =
    CHARACTERS.find((c) => c.id === selectedCharId) || CHARACTERS[0];

  const [activeModuleId, setActiveModuleId] = useState(GAME_MODULES[0].id);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [feedback, setFeedback] = useState({});

  const activeModule =
    GAME_MODULES.find((m) => m.id === activeModuleId) || GAME_MODULES[0];

  async function handleSelectCharacter(charId) {
    await setPlayerCharacter(email, charId);
  }

  async function handlePhaseSubmit(phase) {
    const chosen = selectedAnswers[phase.key];
    if (chosen === undefined) {
      setFeedback((prev) => ({
        ...prev,
        [phase.key]: { ok: false, text: 'Pick an answer choice first to clear this stage!' }
      }));
      return;
    }

    if (chosen !== phase.correctIndex) {
      setFeedback((prev) => ({
        ...prev,
        [phase.key]: {
          ok: false,
          text: 'Oops! Hit a Koopa shell—re-read the lesson scroll and try again!'
        }
      }));
      return;
    }

    const res = await completeGameLesson(email, phase.key, 10);
    setFeedback((prev) => ({
      ...prev,
      [phase.key]: {
        ok: true,
        text: res.alreadyCompleted
          ? 'Stage already cleared! (10 pts previously collected)'
          : '⭐ Stage Cleared! +10 EDU Points added to your Star Bank!'
      }
    }));
  }

  return (
    <div>
      {/* Character Selection Strip */}
      <div className="peach-card p-3 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-2">
          <h5 className="fw-bold mb-0">
            🎮 Choose Your 1986 Mario World Avatar (Active: {activeCharacter.icon}{' '}
            {activeCharacter.name})
          </h5>
          <span className="badge retro-badge px-3 py-2">
            ⭐ Total EDU Points: {reward?.pointsBalance ?? 0} pts
          </span>
        </div>
        <div className="row g-2">
          {CHARACTERS.map((char) => (
            <div className="col-6 col-md" key={char.id}>
              <button
                type="button"
                onClick={() => handleSelectCharacter(char.id)}
                className={`w-100 p-2 text-start character-pill ${
                  selectedCharId === char.id ? 'selected' : ''
                }`}
              >
                <div className="fs-4">
                  {char.icon} <strong className="fs-6">{char.name}</strong>
                </div>
                <div className="small text-muted">{char.perk}</div>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 1986 Mario World Path Map */}
      <div className="mario-world-map mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold mb-0">🗺️ ThrivePath World Map — Chart Your Path</h4>
          <span className="badge bg-dark">
            Lessons Cleared: {completedLessons.length} / 8 (10 pts each)
          </span>
        </div>

        <div className="row g-3">
          {GAME_MODULES.map((mod) => {
            const p1Done = completedLessons.includes(mod.phases[0].key);
            const p2Done = completedLessons.includes(mod.phases[1].key);
            const isSelected = mod.id === activeModuleId;

            return (
              <div className="col-md-6 col-lg-3" key={mod.id}>
                <div
                  className={`world-node p-3 h-100 d-flex flex-column justify-content-between ${
                    p1Done && p2Done ? 'cleared' : ''
                  }`}
                  style={{
                    outline: isSelected ? '3px solid #e83e8c' : 'none'
                  }}
                >
                  <div>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="badge retro-badge">{mod.world}</span>
                      <span className="fs-4">{mod.badge}</span>
                    </div>
                    <h6 className="fw-bold mt-2">{mod.title}</h6>
                    <p className="small text-muted mb-2">{mod.summary}</p>
                  </div>

                  <div>
                    <div className="small fw-bold mb-2">
                      {isSelected && <span>{activeCharacter.icon} </span>}
                      Phase 1: {p1Done ? '⭐ Cleared' : '🔒 Ready'} | Phase 2:{' '}
                      {p2Done ? '⭐ Cleared' : p1Done ? '🟢 Unlocked' : '🔒 Locked'}
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm w-100 ${
                        isSelected ? 'btn-peach' : 'btn-gold'
                      }`}
                      onClick={() => setActiveModuleId(mod.id)}
                    >
                      {isSelected ? 'Playing Now' : 'Enter World'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Game Two-Phase Arena */}
      <div className="peach-card p-4">
        <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
          <div>
            <span className="badge retro-badge me-2">{activeModule.world}</span>
            <h3 className="d-inline fw-bold align-middle">{activeModule.title}</h3>
          </div>
          <span className="fw-bold">
            Hero: {activeCharacter.icon} {activeCharacter.name}
          </span>
        </div>

        <div className="row g-4">
          {activeModule.phases.map((phase, idx) => {
            const isDone = completedLessons.includes(phase.key);
            const prevDone =
              idx === 0 || completedLessons.includes(activeModule.phases[idx - 1].key);
            const fb = feedback[phase.key];

            return (
              <div className="col-lg-6" key={phase.key}>
                <div
                  className="p-3 rounded-4 h-100"
                  style={{
                    backgroundColor: isDone ? '#fff9db' : '#fff0f6',
                    border: '2px solid #ff85b3'
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h5 className="fw-bold mb-0">{phase.title}</h5>
                    <span className="badge retro-badge">
                      {isDone ? '⭐ +10 PTS EARNED' : '10 PTS'}
                    </span>
                  </div>

                  {!prevDone ? (
                    <div className="alert alert-warning mb-0 mt-3">
                      🔒 Clear <strong>Phase 1</strong> first to unlock the bridge to Phase 2!
                    </div>
                  ) : (
                    <>
                      <div className="p-3 bg-white rounded-3 border mb-3">
                        <div className="small text-uppercase fw-bold text-muted mb-1">
                          📜 Scroll Lesson — Read & Learn
                        </div>
                        <p className="mb-0">{phase.lesson}</p>
                      </div>

                      <div className="fw-bold mb-2">🎯 Play Challenge to Pass Phase:</div>
                      <p className="small fw-semibold">{phase.challengePrompt}</p>

                      {phase.options.map((opt, optIdx) => (
                        <div className="form-check mb-2" key={optIdx}>
                          <input
                            className="form-check-input"
                            type="radio"
                            name={phase.key}
                            id={`${phase.key}-${optIdx}`}
                            checked={selectedAnswers[phase.key] === optIdx}
                            onChange={() =>
                              setSelectedAnswers((prev) => ({
                                ...prev,
                                [phase.key]: optIdx
                              }))
                            }
                          />
                          <label
                            className="form-check-label"
                            htmlFor={`${phase.key}-${optIdx}`}
                          >
                            {opt}
                          </label>
                        </div>
                      ))}

                      <button
                        type="button"
                        className="btn btn-peach mt-2"
                        onClick={() => handlePhaseSubmit(phase)}
                      >
                        {isDone ? 'Replay Stage' : 'Complete Phase & Claim 10 Pts ⭐'}
                      </button>

                      {fb && (
                        <div
                          className={`alert mt-3 mb-0 py-2 ${
                            fb.ok ? 'alert-success' : 'alert-danger'
                          }`}
                        >
                          {fb.text}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
