import { useState } from 'react';
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import 'bootstrap/dist/css/bootstrap.min.css';
import './peach-theme.css';

import { config } from './wagmi';
import WelcomeScreen from './components/WelcomeScreen';
import ThriveEduScreen from './components/ThriveEduScreen';
import RewardsScreen from './components/RewardsScreen';
import CertificatesScreen from './components/CertificatesScreen';
import WalletGate from './components/WalletGate';

const queryClient = new QueryClient();

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('edu'); // 'edu' | 'rewards' | 'certificates'
  const [menuOpen, setMenuOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        {!currentUser ? (
          <WelcomeScreen onAuthenticated={(profile) => setCurrentUser(profile)} />
        ) : (
          <div>
            <nav className="navbar peach-navbar px-3 py-2 mb-4">
              <div className="container-fluid">
                <span className="navbar-brand peach-brand fs-4">
                  👑 Thrive Princess World
                </span>

                <div className="position-relative">
                  <button
                    type="button"
                    className="btn btn-gold"
                    onClick={() => setMenuOpen((prev) => !prev)}
                  >
                    ☰ {currentUser.firstName}’s Menu
                  </button>

                  {menuOpen && (
                    <div
                      className="peach-card p-2 position-absolute end-0 mt-2"
                      style={{ minWidth: '240px', zIndex: 1050 }}
                    >
                      <button
                        type="button"
                        className="btn btn-sm btn-light w-100 text-start mb-1 fw-semibold"
                        onClick={() => {
                          setShowProfileModal((prev) => !prev);
                          setMenuOpen(false);
                        }}
                      >
                        👤 Player Profile & Partners
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-light w-100 text-start mb-1 fw-semibold"
                        onClick={() => {
                          setActiveTab('edu');
                          setMenuOpen(false);
                        }}
                      >
                        🎮 World Map (ThriveEDU)
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-light w-100 text-start mb-1 fw-semibold"
                        onClick={() => {
                          setActiveTab('rewards');
                          setMenuOpen(false);
                        }}
                      >
                        ⭐ Star Bank & Rewards
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-light w-100 text-start mb-1 fw-semibold"
                        onClick={() => {
                          setActiveTab('certificates');
                          setMenuOpen(false);
                        }}
                      >
                        📜 Certificates & Quizzes
                      </button>
                      <hr className="my-1" />
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger w-100 text-start fw-bold"
                        onClick={() => {
                          setMenuOpen(false);
                          setCurrentUser(null);
                        }}
                      >
                        🚪 Log Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </nav>

            <div className="container pb-5">
              {showProfileModal && (
                <div className="peach-card p-3 mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h5 className="fw-bold mb-0">
                      👤 {currentUser.firstName} {currentUser.lastName} (@{currentUser.playerId}) —{' '}
                      {currentUser.profession}
                    </h5>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setShowProfileModal(false)}
                    />
                  </div>
                  <p className="small mb-2">
                    <strong>Email:</strong> {currentUser.email} • <strong>Demographics:</strong>{' '}
                    {currentUser.ageGroup || '—'}, {currentUser.gender || '—'},{' '}
                    {currentUser.educationalLevel} • <strong>Income:</strong> $
                    {currentUser.income}
                  </p>
                  <p className="small mb-2">
                    <strong>Location:</strong>{' '}
                    {currentUser.geo
                      ? `${currentUser.geo.city}, ${currentUser.geo.region}, ${currentUser.geo.country} (${currentUser.geo.timezone})`
                      : currentUser.address}
                  </p>
                  <p className="small mb-3">
                    <strong>Partners:</strong> Companies ({currentUser.companies || '—'}) | Loans (
                    {currentUser.loans || '—'}) | Cell ({currentUser.cell || '—'}) | Electricity (
                    {currentUser.electricity || '—'})
                  </p>
                  <WalletGate />
                </div>
              )}

              <ul className="nav nav-tabs peach-tabs mb-4">
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link ${activeTab === 'edu' ? 'active' : ''}`}
                    onClick={() => setActiveTab('edu')}
                  >
                    🎮 ThriveEDU (Learning Modules)
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link ${activeTab === 'rewards' ? 'active' : ''}`}
                    onClick={() => setActiveTab('rewards')}
                  >
                    ⭐ Rewards (Redeem your EDU points)
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link ${activeTab === 'certificates' ? 'active' : ''}`}
                    onClick={() => setActiveTab('certificates')}
                  >
                    📜 Certificates
                  </button>
                </li>
              </ul>

              {activeTab === 'edu' && <ThriveEduScreen profile={currentUser} />}
              {activeTab === 'rewards' && <RewardsScreen profile={currentUser} />}
              {activeTab === 'certificates' && <CertificatesScreen profile={currentUser} />}
            </div>
          </div>
        )}
      </QueryClientProvider>
    </WagmiProvider>
  );
}
