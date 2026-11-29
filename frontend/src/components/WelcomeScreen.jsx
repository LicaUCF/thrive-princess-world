import { useState } from 'react';
import { registerPlayer, loginPlayer, db } from '../db';

const MAKER_PASSCODE = import.meta.env.VITE_MAKER_LOG_KEY || 'thrive-princess-maker-2026';

const INITIAL_FORM = {
  playerId: '',
  password: '',
  confirmPassword: '',
  firstName: '',
  lastName: '',
  ageGroup: '18–24',
  gender: 'Prefer not to say',
  address: '',
  cityManual: '',
  countryManual: '',
  email: '',
  phone: '',
  income: '',
  profession: '',
  educationalLevel: 'Bachelor’s Degree',
  companies: '',
  loans: '',
  cell: '',
  electricity: ''
};

export default function WelcomeScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('welcome'); // 'welcome' | 'register' | 'login' | 'maker'
  const [form, setForm] = useState(INITIAL_FORM);
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [makerKeyInput, setMakerKeyInput] = useState('');
  const [makerUnlocked, setMakerUnlocked] = useState(false);
  const [makerEntries, setMakerEntries] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleRegister(e) {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (form.password !== form.confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const profile = await registerPlayer(form);
      setSuccessMsg(`Welcome to Thrive Princess World, @${profile.playerId}!`);
      onAuthenticated(profile);
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsSubmitting(true);
    try {
      const profile = await loginPlayer(loginId, loginPassword);
      onAuthenticated(profile);
    } catch (err) {
      setErrorMsg(err.message || 'Login failed.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUnlockMakerLog(e) {
    e.preventDefault();
    setErrorMsg('');
    if (makerKeyInput !== MAKER_PASSCODE) {
      setMakerUnlocked(false);
      setErrorMsg('Invalid Game Maker passcode.');
      return;
    }
    const rows = await db.maker_internal_log.reverse().toArray();
    setMakerEntries(rows);
    setMakerUnlocked(true);
    setSuccessMsg(`Unlocked Game Maker Internal Log (${rows.length} secured records).`);
  }

  function handleExportMakerJson() {
    const blob = new Blob([JSON.stringify(makerEntries, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thrive-princess-world-registrations-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="container py-4">
      <div className="peach-hero p-4 p-md-5 mb-4">
        <div className="row align-items-center">
          <div className="col-lg-8">
            <span className="badge retro-badge mb-2 px-3 py-2">
              👑 THRIVE PRINCESS WORLD • BASE SEPOLIA & P2P QUEST
            </span>
            <h1 className="display-5 fw-bold mb-3">Thrive Princess World</h1>
            <p className="lead mb-3">
              Play anywhere in the world in your browser—no downloads needed. Chart your path
              across 1986 Mario World-inspired financial modules, collect EDU Gold Stars, earn
              Royal Trophies & Certificates, and claim/redeem rewards on Base Sepolia.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-peach btn-lg"
                onClick={() => {
                  setErrorMsg('');
                  setSuccessMsg('');
                  setMode('register');
                }}
              >
                ✨ New Player Registration
              </button>
              <button
                type="button"
                className="btn btn-gold btn-lg"
                onClick={() => {
                  setErrorMsg('');
                  setSuccessMsg('');
                  setMode('login');
                }}
              >
                🍄 Returning Player Log In
              </button>
              <button
                type="button"
                className="btn btn-outline-dark btn-lg"
                onClick={() => {
                  setErrorMsg('');
                  setSuccessMsg('');
                  setMakerUnlocked(false);
                  setMode('maker');
                }}
              >
                🛡️ Game Maker Internal Log
              </button>
            </div>
          </div>

          <div className="col-lg-4 mt-4 mt-lg-0">
            <div className="peach-card p-3 text-center">
              <div className="fs-1">👑 ⭐ 🏆</div>
              <h5 className="fw-bold mt-2">Royal Quest Highlights</h5>
              <ul className="list-unstyled small text-start mb-0 mt-2">
                <li>• 4 two-phase games: Budget, Emotion, Wealth, Finance 101</li>
                <li>• 10 EDU pts per lesson • 1 Gold Star per 10 pts</li>
                <li>• 1st Place Cup at 100 pts • Sash & Crown at 1,000 pts</li>
                <li>• Pass quizzes for Peach Certificates & share on ATProto</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="alert alert-danger border-2 fw-semibold" role="alert">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="alert alert-success border-2 fw-semibold" role="alert">
          {successMsg}
        </div>
      )}

      {mode === 'login' && (
        <div className="row justify-content-center">
          <div className="col-md-6">
            <div className="peach-card p-4">
              <h3 className="fw-bold mb-3">🍄 Player Log In — Thrive Princess World</h3>
              <form onSubmit={handleLogin}>
                <div className="mb-3">
                  <label className="form-label fw-bold">Player ID or Email</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., peach_hero or peach@kingdom.com"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-peach" disabled={isSubmitting}>
                    {isSubmitting ? 'Verifying...' : 'Enter Thrive Princess World'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setMode('register')}
                  >
                    Create Account
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {mode === 'maker' && (
        <div className="peach-card p-4">
          <h3 className="fw-bold mb-2">🛡️ Secured Game Maker Internal Registration Log</h3>
          <p className="text-muted small">
            Protected log for the game creator containing registrant demographics, partner
            preferences, hashed credential fingerprints, and geographical location data.
          </p>

          <form onSubmit={handleUnlockMakerLog} className="row g-2 mb-3">
            <div className="col-md-6">
              <input
                type="password"
                className="form-control"
                placeholder="Enter Game Maker Passcode"
                value={makerKeyInput}
                onChange={(e) => setMakerKeyInput(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6 d-flex gap-2">
              <button type="submit" className="btn btn-peach">
                Unlock Internal Log
              </button>
              {makerUnlocked && makerEntries.length > 0 && (
                <button
                  type="button"
                  className="btn btn-gold"
                  onClick={handleExportMakerJson}
                >
                  ⬇️ Export JSON
                </button>
              )}
            </div>
          </form>

          {makerUnlocked && (
            <div className="table-responsive">
              <table className="table table-sm table-bordered bg-white">
                <thead>
                  <tr>
                    <th>Registered At</th>
                    <th>Player ID</th>
                    <th>Name & Contact</th>
                    <th>Demographics</th>
                    <th>Geographical Location</th>
                    <th>Partners</th>
                  </tr>
                </thead>
                <tbody>
                  {makerEntries.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center text-muted">
                        No player registrations recorded on this device yet.
                      </td>
                    </tr>
                  ) : (
                    makerEntries.map((row) => (
                      <tr key={row.id}>
                        <td>{new Date(row.timestamp).toLocaleString()}</td>
                        <td>
                          <strong>@{row.playerId}</strong>
                          <div className="small text-muted">{row.credentialFingerprint}</div>
                        </td>
                        <td>
                          <div>{row.fullName}</div>
                          <div className="small">{row.email}</div>
                          <div className="small text-muted">{row.phone}</div>
                        </td>
                        <td className="small">
                          <div>Age: {row.demographics?.ageGroup}</div>
                          <div>Gender: {row.demographics?.gender}</div>
                          <div>Edu: {row.demographics?.educationalLevel}</div>
                          <div>Role: {row.demographics?.profession}</div>
                          <div>Income: ${row.demographics?.income}</div>
                        </td>
                        <td className="small">
                          <div>
                            <strong>
                              {row.city}, {row.region}, {row.country}
                            </strong>
                          </div>
                          <div>Addr: {row.address}</div>
                          <div className="text-muted">TZ: {row.timezone}</div>
                        </td>
                        <td className="small">
                          <div>Co: {row.partners?.companies || '—'}</div>
                          <div>Loan: {row.partners?.loans || '—'}</div>
                          <div>Cell: {row.partners?.cell || '—'}</div>
                          <div>Elec: {row.partners?.electricity || '—'}</div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {mode === 'register' && (
        <div className="peach-card p-4">
          <h3 className="fw-bold mb-1">✨ Player Registration — Thrive Princess World</h3>
          <p className="text-muted small mb-4">
            Choose your Player ID and Password (salted + SHA-256 hashed). Your demographics and
            geographical location are recorded securely for game analytics and partner matching.
          </p>

          <form onSubmit={handleRegister}>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label fw-bold">Choose Player ID *</label>
                <input
                  type="text"
                  name="playerId"
                  className="form-control"
                  placeholder="e.g., peach_star"
                  value={form.playerId}
                  onChange={updateField}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-bold">Password (min 6 chars) *</label>
                <input
                  type="password"
                  name="password"
                  className="form-control"
                  minLength={6}
                  value={form.password}
                  onChange={updateField}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-bold">Confirm Password *</label>
                <input
                  type="password"
                  name="confirmPassword"
                  className="form-control"
                  minLength={6}
                  value={form.confirmPassword}
                  onChange={updateField}
                  required
                />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-bold">First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  className="form-control"
                  value={form.firstName}
                  onChange={updateField}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-bold">Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  className="form-control"
                  value={form.lastName}
                  onChange={updateField}
                  required
                />
              </div>
              <div className="col-md-2">
                <label className="form-label fw-bold">Age Bracket</label>
                <select
                  name="ageGroup"
                  className="form-select"
                  value={form.ageGroup}
                  onChange={updateField}
                >
                  <option>Under 18</option>
                  <option>18–24</option>
                  <option>25–34</option>
                  <option>35–44</option>
                  <option>45–54</option>
                  <option>55+</option>
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label fw-bold">Gender</label>
                <select
                  name="gender"
                  className="form-select"
                  value={form.gender}
                  onChange={updateField}
                >
                  <option>Prefer not to say</option>
                  <option>Female</option>
                  <option>Male</option>
                  <option>Non-binary</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-bold">Street Address *</label>
                <input
                  type="text"
                  name="address"
                  className="form-control"
                  value={form.address}
                  onChange={updateField}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-bold">City (Auto-detected if blank)</label>
                <input
                  type="text"
                  name="cityManual"
                  className="form-control"
                  placeholder="Optional override"
                  value={form.cityManual}
                  onChange={updateField}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-bold">Country (Auto-detected if blank)</label>
                <input
                  type="text"
                  name="countryManual"
                  className="form-control"
                  placeholder="Optional override"
                  value={form.countryManual}
                  onChange={updateField}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-bold">Email *</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  value={form.email}
                  onChange={updateField}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold">Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  className="form-control"
                  value={form.phone}
                  onChange={updateField}
                  required
                />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-bold">Income ($) *</label>
                <input
                  type="number"
                  name="income"
                  className="form-control"
                  min="0"
                  value={form.income}
                  onChange={updateField}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-bold">Profession *</label>
                <input
                  type="text"
                  name="profession"
                  className="form-control"
                  value={form.profession}
                  onChange={updateField}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-bold">Educational Level *</label>
                <select
                  name="educationalLevel"
                  className="form-select"
                  value={form.educationalLevel}
                  onChange={updateField}
                >
                  <option>High School / GED</option>
                  <option>Associate Degree</option>
                  <option>Bachelor’s Degree</option>
                  <option>Master’s Degree</option>
                  <option>Doctorate / Professional</option>
                </select>
              </div>

              <div className="col-12 mt-4">
                <h5 className="fw-bold border-bottom pb-2">
                  🤝 Partner Preferences (Companies, Loans, Cell, Electricity)
                </h5>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-bold">Companies to Partner With</label>
                <input
                  type="text"
                  name="companies"
                  className="form-control"
                  value={form.companies}
                  onChange={updateField}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold">Loans Partner</label>
                <input
                  type="text"
                  name="loans"
                  className="form-control"
                  value={form.loans}
                  onChange={updateField}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold">Cell Partner</label>
                <input
                  type="text"
                  name="cell"
                  className="form-control"
                  value={form.cell}
                  onChange={updateField}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold">Electricity Partner</label>
                <input
                  type="text"
                  name="electricity"
                  className="form-control"
                  value={form.electricity}
                  onChange={updateField}
                />
              </div>
            </div>

            <div className="mt-4 d-flex gap-2">
              <button type="submit" className="btn btn-peach btn-lg" disabled={isSubmitting}>
                {isSubmitting ? 'Saving Securely...' : '👑 Join Thrive Princess World'}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setMode('login')}
              >
                Already Registered? Log In
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
