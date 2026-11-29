import { useState } from 'react';
import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt
} from 'wagmi';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { REWARDS_CONTRACT_ADDRESS, REWARDS_ABI } from '../contract';

const REWARD_OPTIONS = [
  { key: 'loan', label: 'Loan Credit', fnName: 'redeemForLoanCredit' },
  { key: 'internet', label: 'Internet Credit', fnName: 'redeemForInternetCredit' },
  { key: 'electricity', label: 'Electricity Credit', fnName: 'redeemForElectricityCredit' },
  { key: 'certificate', label: 'Edu Certificate Credit', fnName: 'redeemCertCredit' },
  { key: 'cell', label: 'Cell Bill Credit', fnName: 'redeemForCellCredit' }
];

const MARIO_ITEMS = [
  {
    id: 'gold-star',
    icon: '⭐',
    name: '1986 Gold Star',
    requirement: '10 EDU Points per Star',
    minPoints: 10,
    howToEarn: 'Clear any Phase 1 or Phase 2 lesson across World 1–4 (+10 pts each).',
    perk: 'Collect 1 Gold Star for every 10 EDU points accumulated in your Star Bank.'
  },
  {
    id: 'super-mushroom',
    icon: '🍄',
    name: 'Super Budget Mushroom',
    requirement: '20 EDU Points (World 1 Cleared)',
    minPoints: 20,
    howToEarn: 'Complete both phases of World 1: Budget Castle.',
    perk: 'Boosts your monthly cash-flow shield and unlocks Budget Castle mastery.'
  },
  {
    id: 'fire-flower',
    icon: '🌺',
    name: 'Impulse-Shield Fire Flower',
    requirement: '40 EDU Points (2 Worlds Cleared)',
    minPoints: 40,
    howToEarn: 'Complete World 1 & World 2 (Emotion & Immediate Gratification).',
    perk: 'Defeats impulse spending traps with the 48-hour cooldown power-up.'
  },
  {
    id: 'first-place-cup',
    icon: '🏆',
    name: '1st Place Mushroom Cup',
    requirement: '100 EDU Points',
    minPoints: 100,
    howToEarn: 'Reach 100 EDU points by conquering all 4 game worlds (80 pts) + passing module quizzes (+20 pts each).',
    perk: 'Unlocks Grand Prix Champion status and qualifies you for partner bill credit redemptions.'
  },
  {
    id: 'royal-sash-crown',
    icon: '👑🎀',
    name: 'Princess Peach Royal Sash & Crown',
    requirement: '1,000 EDU Points',
    minPoints: 1000,
    howToEarn: 'Accumulate 1,000 lifetime EDU points across lessons, quizzes, and recurring monthly budget quests.',
    perk: 'Highest honor in ThriveWorld — crowns your profile as a Sovereign Financial Mentor.'
  }
];

export default function RewardsScreen({ profile }) {
  const playerKey = (profile?.playerId || 'guest-local-user').toLowerCase();
  const { address, isConnected } = useAccount();

  const [claimAmount, setClaimAmount] = useState('100');
  const [redeemPoints, setRedeemPoints] = useState('100');
  const [selectedCategory, setSelectedCategory] = useState(REWARD_OPTIONS[0].key);
  const [txMessage, setTxMessage] = useState('');

  const localReward = useLiveQuery(() => db.rewards.get(playerKey), [playerKey]);
  const progress = useLiveQuery(() => db.progress.get(playerKey), [playerKey]);
  const localPoints = localReward?.pointsBalance ?? 0;

  const goldStarsCount = Math.floor(localPoints / 10);
  const cupsCount = Math.floor(localPoints / 100);
  const hasSashAndCrown = localPoints >= 1000;

  const { data: onChainPoints, refetch: refetchPoints } = useReadContract({
    address: REWARDS_CONTRACT_ADDRESS,
    abi: REWARDS_ABI,
    functionName: 'pointsBalance',
    args: address ? [address] : undefined,
    query: { enabled: Boolean(address && isConnected) }
  });

  const { data: loanCredit, refetch: refetchLoan } = useReadContract({
    address: REWARDS_CONTRACT_ADDRESS,
    abi: REWARDS_ABI,
    functionName: 'loanCreditApplied',
    args: address ? [address] : undefined,
    query: { enabled: Boolean(address && isConnected) }
  });

  const { data: internetCredit, refetch: refetchInternet } = useReadContract({
    address: REWARDS_CONTRACT_ADDRESS,
    abi: REWARDS_ABI,
    functionName: 'internetCreditApplied',
    args: address ? [address] : undefined,
    query: { enabled: Boolean(address && isConnected) }
  });

  const { data: electricityCredit, refetch: refetchElectricity } = useReadContract({
    address: REWARDS_CONTRACT_ADDRESS,
    abi: REWARDS_ABI,
    functionName: 'electricityCreditApplied',
    args: address ? [address] : undefined,
    query: { enabled: Boolean(address && isConnected) }
  });

  const { data: certCredit, refetch: refetchCert } = useReadContract({
    address: REWARDS_CONTRACT_ADDRESS,
    abi: REWARDS_ABI,
    functionName: 'eduCertificateCreditEarned',
    args: address ? [address] : undefined,
    query: { enabled: Boolean(address && isConnected) }
  });

  const { data: cellCredit, refetch: refetchCell } = useReadContract({
    address: REWARDS_CONTRACT_ADDRESS,
    abi: REWARDS_ABI,
    functionName: 'cellBillCreditApplied',
    args: address ? [address] : undefined,
    query: { enabled: Boolean(address && isConnected) }
  });

  const { writeContractAsync, data: txHash, isPending: isWriting } = useWriteContract();
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash: txHash });

  async function refreshAllReads() {
    await Promise.all([
      refetchPoints(),
      refetchLoan(),
      refetchInternet(),
      refetchElectricity(),
      refetchCert(),
      refetchCell()
    ]);
  }

  async function handleClaimPoints(e) {
    e.preventDefault();
    if (!address || !isConnected) {
      setTxMessage('Open "Player Profile & Partners" in the top-right menu to connect your Web3 wallet first.');
      return;
    }

    const amount = Number(claimAmount);
    if (!amount || amount <= 0) return;

    try {
      setTxMessage('Submitting claimPoints transaction...');
      await writeContractAsync({
        address: REWARDS_CONTRACT_ADDRESS,
        abi: REWARDS_ABI,
        functionName: 'claimPoints',
        args: [BigInt(amount)]
      });
      await refreshAllReads();
      setTxMessage(`Claimed ${amount} EDU points on-chain!`);
    } catch (err) {
      setTxMessage(`Claim failed: ${err.shortMessage || err.message}`);
    }
  }

  async function handleRedeem(e) {
    e.preventDefault();
    if (!address || !isConnected) {
      setTxMessage('Connect your Web3 wallet in the top-right menu to redeem credits on-chain.');
      return;
    }

    const pointsToBurn = Number(redeemPoints);
    if (pointsToBurn < 100) {
      setTxMessage('Minimum on-chain redemption is 100 EDU points.');
      return;
    }

    const option =
      REWARD_OPTIONS.find((item) => item.key === selectedCategory) || REWARD_OPTIONS[0];

    try {
      setTxMessage(`Submitting ${option.fnName}...`);
      await writeContractAsync({
        address: REWARDS_CONTRACT_ADDRESS,
        abi: REWARDS_ABI,
        functionName: option.fnName,
        args: [BigInt(pointsToBurn)]
      });
      await refreshAllReads();
      setTxMessage(
        `Redeemed ${pointsToBurn} points (${Math.floor(pointsToBurn / 10)} credit units) toward ${option.label}!`
      );
    } catch (err) {
      setTxMessage(`Redeem failed: ${err.shortMessage || err.message}`);
    }
  }

  return (
    <div>
      {/* Hero Star Bank & Trophy Counter */}
      <div className="peach-hero p-4 mb-4">
        <div className="row align-items-center g-3">
          <div className="col-lg-6">
            <span className="badge retro-badge mb-2">⭐ THRIVEWORLD STAR BANK</span>
            <h2 className="fw-bold mb-1">
              {profile?.firstName}’s EDU Points: {localPoints} pts
            </h2>
            <p className="mb-0">
              Every <strong>10 EDU points</strong> awards <strong>1 Mario World Gold Star</strong>.
              Hit <strong>100 points</strong> to win the <strong>1st Place Cup</strong>, and reach{' '}
              <strong>1,000 points</strong> to claim the{' '}
              <strong>Princess Peach Royal Sash & Crown</strong>!
            </p>
          </div>

          <div className="col-lg-6">
            <div className="row g-2 text-center">
              <div className="col-4">
                <div className="peach-card p-3 h-100">
                  <div className="fs-2">⭐</div>
                  <div className="fw-bold fs-4">{goldStarsCount}</div>
                  <div className="small fw-semibold">Gold Stars</div>
                  <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                    1 per 10 pts
                  </div>
                </div>
              </div>

              <div className="col-4">
                <div className="peach-card p-3 h-100">
                  <div className="fs-2">{cupsCount > 0 ? '🏆' : '🔒'}</div>
                  <div className="fw-bold fs-4">{cupsCount}</div>
                  <div className="small fw-semibold">1st Place Cup</div>
                  <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                    At 100 pts
                  </div>
                </div>
              </div>

              <div className="col-4">
                <div className="peach-card p-3 h-100">
                  <div className="fs-2">{hasSashAndCrown ? '👑🎀' : '🔒'}</div>
                  <div className="fw-bold fs-4">{hasSashAndCrown ? 'UNLOCKED' : `${Math.min(100, Math.round((localPoints / 1000) * 100))}%`}</div>
                  <div className="small fw-semibold">Sash & Crown</div>
                  <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                    At 1,000 pts
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Visual Gold Star Tray */}
        <div className="mt-3 p-3 bg-white rounded-4 border border-2">
          <div className="small fw-bold text-uppercase mb-1">
            🌟 Your Earned Gold Star Display ({goldStarsCount} {goldStarsCount === 1 ? 'Star' : 'Stars'})
          </div>
          {goldStarsCount === 0 ? (
            <span className="text-muted small">
              Complete your first 10-point lesson in ThriveEDU to light up your first Gold Star!
            </span>
          ) : (
            <div className="fs-4" style={{ letterSpacing: '3px', wordBreak: 'break-word' }}>
              {'⭐'.repeat(Math.min(goldStarsCount, 50))}
              {goldStarsCount > 50 && (
                <span className="badge retro-badge ms-2 fs-6">+{goldStarsCount - 50} more</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* How Points Are Earned & How Points Can Be Used */}
      <div className="row g-4 mb-4">
        <div className="col-md-6">
          <div className="peach-card p-4 h-100">
            <h4 className="fw-bold mb-3">🍄 How EDU Points Are Earned</h4>
            <ul className="mb-0">
              <li className="mb-2">
                <strong>Play World Lessons (+10 pts each):</strong> Read the scroll and pass Phase
                1 & Phase 2 in Budget, Emotion, Wealth Building, and Finance 101 (up to 80 pts).
              </li>
              <li className="mb-2">
                <strong>Conquer Module Quizzes (+20 pts each):</strong> Pass each world’s final
                certification quiz in the Certificates tab (up to 80 bonus pts).
              </li>
              <li className="mb-0">
                <strong>Milestone Multipliers:</strong> Every 10 points mints a Gold Star, 100
                points unlocks the 1st Place Cup, and 1,000 points awards the Royal Sash & Crown.
              </li>
            </ul>
          </div>
        </div>

        <div className="col-md-6">
          <div className="peach-card p-4 h-100">
            <h4 className="fw-bold mb-3">💎 How Your EDU Points Can Be Used</h4>
            <ul className="mb-0">
              <li className="mb-2">
                <strong>Partner Bill Credits (100+ pts):</strong> Convert points on-chain at a
                10:1 credit ratio toward your registered partners:
                <div className="small text-muted mt-1">
                  Loans ({profile?.loans || 'Partner Loan'}) • Cell ({profile?.cell || 'Cell Carrier'}) •
                  Electricity ({profile?.electricity || 'Electric Utility'}) • Internet • Edu Certificates
                </div>
              </li>
              <li className="mb-0">
                <strong>Royal Trophy Progression:</strong> Keep accumulating points to unlock
                collectible Mario World items and showcase your rank on shareable certificates.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Mario World Collectible Items Gallery */}
      <div className="peach-card p-4 mb-4">
        <h4 className="fw-bold mb-1">🎁 Mario World Collectible Items & Trophy Case</h4>
        <p className="text-muted small mb-3">
          Play lessons and pass quizzes to unlock each retro item. Unlocked items light up in
          gold!
        </p>

        <div className="row g-3">
          {MARIO_ITEMS.map((item) => {
            const unlocked = localPoints >= item.minPoints;
            return (
              <div className="col-md-6 col-lg-4" key={item.id}>
                <div
                  className="p-3 rounded-4 h-100 d-flex flex-column justify-content-between"
                  style={{
                    backgroundColor: unlocked ? '#fff9db' : '#f8f9fa',
                    border: unlocked ? '3px solid #d99b00' : '2px dashed #ff85b3',
                    opacity: unlocked ? 1 : 0.85
                  }}
                >
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="fs-2">{item.icon}</span>
                      <span
                        className={`badge ${
                          unlocked ? 'retro-badge' : 'bg-secondary text-white'
                        }`}
                      >
                        {unlocked ? '✅ UNLOCKED' : `🔒 ${item.requirement}`}
                      </span>
                    </div>
                    <h6 className="fw-bold mb-1">{item.name}</h6>
                    <p className="small mb-2">{item.perk}</p>
                  </div>
                  <div className="small text-muted border-top pt-2">
                    <strong>How to earn:</strong> {item.howToEarn}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* On-Chain Credit Redemption */}
      <div className="peach-card p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-3">
          <h4 className="fw-bold mb-0">⛓️ Redeem EDU Points for Partner Credits</h4>
          <span className="badge retro-badge">
            Local Star Bank: {localPoints} pts | On-Chain Balance:{' '}
            {onChainPoints !== undefined ? onChainPoints.toString() : 'Wallet Not Connected'}
          </span>
        </div>

        <form onSubmit={handleClaimPoints} className="row g-2 align-items-end mb-3">
          <div className="col-md-4">
            <label className="form-label fw-bold small">Sync Local Points On-Chain</label>
            <input
              type="number"
              min="1"
              className="form-control"
              value={claimAmount}
              onChange={(e) => setClaimAmount(e.target.value)}
              required
            />
          </div>
          <div className="col-md-8 d-flex flex-wrap gap-2">
            <button
              type="submit"
              className="btn btn-gold"
              disabled={!isConnected || isWriting || isConfirming}
            >
              {isWriting || isConfirming ? 'Confirming...' : 'Claim Points On-Chain'}
            </button>
            {localPoints > 0 && (
              <button
                type="button"
                className="btn btn-outline-dark"
                onClick={() => setClaimAmount(String(localPoints))}
              >
                Use Full Star Balance ({localPoints} pts)
              </button>
            )}
          </div>
        </form>

        <hr />

        <form onSubmit={handleRedeem} className="row g-2 align-items-end">
          <div className="col-md-4">
            <label className="form-label fw-bold small">Partner Credit Category</label>
            <select
              className="form-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {REWARD_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label fw-bold small">Points to Burn (min 100)</label>
            <input
              type="number"
              min="100"
              step="10"
              className="form-control"
              value={redeemPoints}
              onChange={(e) => setRedeemPoints(e.target.value)}
              required
            />
          </div>
          <div className="col-md-4">
            <button
              type="submit"
              className="btn btn-peach w-100"
              disabled={!isConnected || isWriting || isConfirming}
            >
              {isWriting || isConfirming ? 'Processing...' : 'Redeem Partner Credit'}
            </button>
          </div>
        </form>

        {txMessage && <div className="alert alert-info mt-3 mb-0 py-2">{txMessage}</div>}

        <div className="row g-2 mt-3">
          <div className="col-6 col-md">
            <div className="p-2 bg-light rounded border text-center small">
              <strong>Loan Credit</strong>
              <div>{loanCredit?.toString() ?? '0'} units</div>
            </div>
          </div>
          <div className="col-6 col-md">
            <div className="p-2 bg-light rounded border text-center small">
              <strong>Internet Credit</strong>
              <div>{internetCredit?.toString() ?? '0'} units</div>
            </div>
          </div>
          <div className="col-6 col-md">
            <div className="p-2 bg-light rounded border text-center small">
              <strong>Electricity Credit</strong>
              <div>{electricityCredit?.toString() ?? '0'} units</div>
            </div>
          </div>
          <div className="col-6 col-md">
            <div className="p-2 bg-light rounded border text-center small">
              <strong>Cert Credit</strong>
              <div>{certCredit?.toString() ?? '0'} units</div>
            </div>
          </div>
          <div className="col-6 col-md">
            <div className="p-2 bg-light rounded border text-center small">
              <strong>Cell Bill Credit</strong>
              <div>{cellCredit?.toString() ?? '0'} units</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
