import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, awardModuleCertificate } from '../db';
import { GAME_MODULES } from './ThriveEduScreen';

const MODULE_QUIZZES = {
  budget: {
    moduleId: 'budget',
    moduleTitle: 'World 1: Budget Castle Mastery',
    questions: [
      {
        q: 'In the 50/30/20 framework, what percentage of take-home income is dedicated to Savings & Debt Paydown?',
        options: ['10%', '20%', '50%'],
        answer: 1
      },
      {
        q: 'What is the most effective habit to stop recurring subscription leaks?',
        options: [
          'Audit bank and card statements every 30 days and cancel unused auto-debits',
          'Ignore small charges under $25',
          'Open additional store credit cards'
        ],
        answer: 0
      },
      {
        q: 'When should every dollar in a monthly budget be assigned a job?',
        options: [
          'At the end of the year during tax season',
          'Before the month begins',
          'Only after an overdraft happens'
        ],
        answer: 1
      }
    ]
  },
  emotion: {
    moduleId: 'emotion',
    moduleTitle: 'World 2: Emotional Discipline & Impulse Mastery',
    questions: [
      {
        q: 'How long should your cooling-off rule be before making an unplanned purchase over $50?',
        options: ['48 seconds', '48 hours', '48 weeks'],
        answer: 1
      },
      {
        q: 'Which strategy best defeats "Present Bias" on payday?',
        options: [
          'Automate savings transfers on payday before spending starts',
          'Save only whatever remains at month-end',
          'Shop flash sales late at night'
        ],
        answer: 0
      },
      {
        q: 'Why does naming a savings goal (e.g., "Debt-Free Crown") improve follow-through?',
        options: [
          'It makes future rewards feel concrete and emotionally rewarding today',
          'It changes bank routing numbers',
          'It eliminates all utility bills'
        ],
        answer: 0
      }
    ]
  },
  wealth: {
    moduleId: 'wealth',
    moduleTitle: 'World 3: Wealth Building Skyway Mastery',
    questions: [
      {
        q: 'What is the primary engine behind compound interest?',
        options: [
          'Reinvesting returns so your previous gains generate new gains over time',
          'Withdrawing dividends every month',
          'Keeping all savings in non-interest checking'
        ],
        answer: 0
      },
      {
        q: 'How many months of essential living expenses should a foundational emergency fund cover?',
        options: ['3 to 6 months', '1 week', '25 years'],
        answer: 0
      },
      {
        q: 'Why is an emergency fund built before aggressive investing?',
        options: [
          'To avoid selling investments at a loss or taking high-APR debt during emergencies',
          'Because checking accounts grow faster than index funds',
          'So you never need insurance'
        ],
        answer: 0
      }
    ]
  },
  finance101: {
    moduleId: 'finance101',
    moduleTitle: 'World 4: Finance 101 Star Road Mastery',
    questions: [
      {
        q: 'To protect your credit score, credit card utilization should stay below:',
        options: ['30% (and ideally under 10%)', '85%', '100%'],
        answer: 0
      },
      {
        q: 'How is Net Worth calculated?',
        options: [
          'Total Assets minus Total Liabilities',
          'Annual Salary plus Credit Limit',
          'Monthly Rent multiplied by 12'
        ],
        answer: 0
      },
      {
        q: 'What does APR measure?',
        options: [
          'The Annual Percentage Rate (yearly cost of borrowing money)',
          'Automatic Payroll Rebates',
          'Average Property Rent'
        ],
        answer: 0
      }
    ]
  }
};

export default function CertificatesScreen({ profile }) {
  const playerId = profile.playerId.toLowerCase();
  const fullName = `${profile.firstName} ${profile.lastName}`;

  const progress = useLiveQuery(() => db.progress.get(playerId), [playerId]);
  const certificates =
    useLiveQuery(
      () => db.certificates.where('playerId').equals(playerId).reverse().toArray(),
      [playerId]
    ) || [];

  const completedLessons = progress?.completedLessons || [];
  const [selectedQuizModuleId, setSelectedQuizModuleId] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizFeedback, setQuizFeedback] = useState('');
  const [shareStatus, setShareStatus] = useState('');

  const conqueredModules = GAME_MODULES.filter((mod) =>
    mod.phases.every((p) => completedLessons.includes(p.key))
  );

  async function handleQuizSubmit(e, quiz) {
    e.preventDefault();
    let correctCount = 0;
    quiz.questions.forEach((item, idx) => {
      if (quizAnswers[`${quiz.moduleId}-${idx}`] === item.answer) {
        correctCount += 1;
      }
    });

    const scorePct = Math.round((correctCount / quiz.questions.length) * 100);
    if (scorePct < 100) {
      setQuizFeedback(
        `You scored ${correctCount}/${quiz.questions.length} (${scorePct}%). Score 100% to earn your Princess Peach Certificate!`
      );
      return;
    }

    const res = await awardModuleCertificate({
      playerId,
      playerName: fullName,
      moduleId: quiz.moduleId,
      moduleTitle: quiz.moduleTitle,
      scorePct: 100,
      bonusPoints: 20
    });

    setQuizFeedback(
      res.alreadyPassed
        ? 'Quiz passed again! Your Princess Peach Certificate is displayed below.'
        : '👑 Congratulations! You passed with 100%, earned +20 EDU bonus points, and unlocked your Princess Peach Certificate!'
    );
    setSelectedQuizModuleId(null);
  }

  async function handleShareCertificate(cert) {
    const shareText = `👑 I conquered "${cert.moduleTitle}" in Thrive Princess World and earned my Royal Certificate (${cert.certificateCode})! ⭐🏆`;
    const shareUrl = window.location.origin;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Thrive Princess World Certificate — ${cert.moduleTitle}`,
          text: shareText,
          url: shareUrl
        });
        setShareStatus(`Shared certificate ${cert.certificateCode}!`);
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      setShareStatus(`Copied certificate text for "${cert.moduleTitle}" to clipboard!`);
    } catch {
      setShareStatus(shareText);
    }
  }

  return (
    <div>
      {shareStatus && (
        <div className="alert alert-success border-2 fw-semibold" role="alert">
          ✨ {shareStatus}
        </div>
      )}

      <div className="peach-card p-4 mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h4 className="fw-bold mb-0">🏰 Conquered Modules Thus Far</h4>
            <p className="text-muted small mb-0">
              Clear both phases of any ThriveEDU game world to conquer the module and unlock its
              certification quiz.
            </p>
          </div>
          <span className="badge retro-badge px-3 py-2">
            {conqueredModules.length} / {GAME_MODULES.length} Worlds Conquered
          </span>
        </div>

        <div className="row g-3">
          {GAME_MODULES.map((mod) => {
            const p1Done = completedLessons.includes(mod.phases[0].key);
            const p2Done = completedLessons.includes(mod.phases[1].key);
            const isConquered = p1Done && p2Done;
            const hasCert = certificates.some((c) => c.moduleId === mod.id);

            return (
              <div className="col-md-6 col-lg-3" key={mod.id}>
                <div
                  className="p-3 rounded-4 h-100 d-flex flex-column justify-content-between"
                  style={{
                    backgroundColor: isConquered ? '#fff0f6' : '#f8f9fa',
                    border: isConquered ? '3px solid #e83e8c' : '2px dashed #ccc'
                  }}
                >
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="fs-3">{mod.badge}</span>
                      <span
                        className={`badge ${
                          hasCert
                            ? 'retro-badge'
                            : isConquered
                            ? 'bg-success'
                            : 'bg-secondary'
                        }`}
                      >
                        {hasCert
                          ? '👑 CERTIFIED'
                          : isConquered
                          ? '⚔️ CONQUERED'
                          : 'IN PROGRESS'}
                      </span>
                    </div>
                    <h6 className="fw-bold">{mod.title}</h6>
                    <div className="small text-muted mb-2">
                      Phase 1: {p1Done ? '✅' : '⬜'} • Phase 2: {p2Done ? '✅' : '⬜'}
                    </div>
                  </div>

                  {isConquered ? (
                    <button
                      type="button"
                      className="btn btn-sm btn-peach w-100"
                      onClick={() => {
                        setQuizFeedback('');
                        setSelectedQuizModuleId(mod.id);
                      }}
                    >
                      {hasCert ? 'Retake Module Quiz' : '📝 Take Certification Quiz (+20 pts)'}
                    </button>
                  ) : (
                    <button type="button" className="btn btn-sm btn-outline-secondary w-100" disabled>
                      Clear Phase 1 & 2 to Unlock Quiz
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedQuizModuleId && MODULE_QUIZZES[selectedQuizModuleId] && (
        <div className="peach-card p-4 mb-4" style={{ borderColor: '#d99b00', borderWidth: '4px' }}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="fw-bold mb-0">
              📝 {MODULE_QUIZZES[selectedQuizModuleId].moduleTitle} — Final Quiz
            </h4>
            <button
              type="button"
              className="btn-close"
              onClick={() => setSelectedQuizModuleId(null)}
            />
          </div>

          <form onSubmit={(e) => handleQuizSubmit(e, MODULE_QUIZZES[selectedQuizModuleId])}>
            {MODULE_QUIZZES[selectedQuizModuleId].questions.map((item, qIdx) => (
              <div className="mb-3 p-3 bg-light rounded-3 border" key={qIdx}>
                <p className="fw-bold mb-2">
                  {qIdx + 1}. {item.q}
                </p>
                {item.options.map((opt, oIdx) => (
                  <div className="form-check" key={oIdx}>
                    <input
                      className="form-check-input"
                      type="radio"
                      name={`${selectedQuizModuleId}-${qIdx}`}
                      id={`${selectedQuizModuleId}-${qIdx}-${oIdx}`}
                      checked={quizAnswers[`${selectedQuizModuleId}-${qIdx}`] === oIdx}
                      onChange={() =>
                        setQuizAnswers((prev) => ({
                          ...prev,
                          [`${selectedQuizModuleId}-${qIdx}`]: oIdx
                        }))
                      }
                      required
                    />
                    <label
                      className="form-check-label"
                      htmlFor={`${selectedQuizModuleId}-${qIdx}-${oIdx}`}
                    >
                      {opt}
                    </label>
                  </div>
                ))}
              </div>
            ))}

            <button type="submit" className="btn btn-gold btn-lg">
              👑 Submit Quiz & Claim Princess Peach Certificate
            </button>
          </form>
        </div>
      )}

      {quizFeedback && (
        <div className="alert alert-info border-2 fw-semibold mb-4">{quizFeedback}</div>
      )}

      <h4 className="fw-bold mb-3">
        👑 Earned Princess Peach Royal Certificates ({certificates.length})
      </h4>

      {certificates.length === 0 ? (
        <div className="peach-card p-4 text-center">
          <div className="fs-1 mb-2">📜👑</div>
          <h5 className="fw-bold">No Certificates Issued Yet</h5>
          <p className="text-muted mb-0">
            Conquer any world in Thrive Princess World and pass its module quiz above to mint your
            shareable certificate!
          </p>
        </div>
      ) : (
        <div className="row g-4">
          {certificates.map((cert) => {
            const atprotoMessage = `👑 I conquered "${cert.moduleTitle}" in Thrive Princess World and earned my Royal Certificate (${cert.certificateCode})! ⭐🏆 ${window.location.href}`;
            const atprotoIntentUrl = `https://bsky.app/intent/compose?text=${encodeURIComponent(
              atprotoMessage
            )}`;
            const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
              atprotoMessage
            )}`;
            const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
              window.location.href
            )}`;

            return (
              <div className="col-lg-6" key={cert.id}>
                <div
                  className="p-4 rounded-4 position-relative"
                  style={{
                    background:
                      'linear-gradient(135deg, #ffd6e7 0%, #fff0f6 45%, #ffe3ee 100%)',
                    border: '5px double #d99b00',
                    boxShadow: '0 8px 20px rgba(232, 62, 140, 0.25)',
                    color: '#5c1135'
                  }}
                >
                  <div
                    className="text-center border-bottom border-2 pb-3 mb-3"
                    style={{ borderColor: '#ff85b3' }}
                  >
                    <div className="fs-2">👑 ⭐ 👑</div>
                    <div
                      className="small text-uppercase fw-bold"
                      style={{ letterSpacing: '2px', color: '#9c1c58' }}
                    >
                      Thrive Princess World Royal Academy
                    </div>
                    <h3 className="fw-bold mt-1 mb-0" style={{ color: '#b51763' }}>
                      Certificate of Financial Mastery
                    </h3>
                  </div>

                  <div className="text-center my-3">
                    <div className="small text-muted">This royal honor is awarded to</div>
                    <h2 className="fw-bold my-1" style={{ color: '#4a1531' }}>
                      {cert.playerName || fullName}
                    </h2>
                    <div className="small">
                      Player ID: <strong>@{cert.playerId}</strong>
                    </div>
                    <p className="mt-3 mb-2">
                      for conquering all stages and passing the mastery examination for
                    </p>
                    <div
                      className="d-inline-block px-3 py-2 rounded-3 fw-bold"
                      style={{
                        backgroundColor: '#ff85b3',
                        color: '#fff',
                        border: '2px solid #9c1c58'
                      }}
                    >
                      {cert.moduleTitle}
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center small border-top pt-3 mt-3">
                    <span>
                      <strong>Issued:</strong> {new Date(cert.issuedAt).toLocaleDateString()}
                    </span>
                    <span>
                      <strong>Score:</strong> {cert.scorePct}%
                    </span>
                    <span>
                      <strong>Seal:</strong> <code>{cert.certificateCode}</code>
                    </span>
                  </div>

                  <div className="d-flex flex-wrap gap-2 mt-3 pt-2 border-top">
                    <a
                      href={atprotoIntentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm btn-peach"
                    >
                      🦋 Share on ATProto (Bluesky)
                    </a>
                    <button
                      type="button"
                      className="btn btn-sm btn-gold"
                      onClick={() => handleShareCertificate(cert)}
                    >
                      📤 Copy / Share
                    </button>
                    <a
                      href={tweetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm btn-outline-dark"
                    >
                      Share on X
                    </a>
                    <a
                      href={linkedInUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm btn-outline-dark"
                    >
                      LinkedIn
                    </a>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary ms-auto"
                      onClick={() => window.print()}
                    >
                      🖨️ Print / PDF
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
