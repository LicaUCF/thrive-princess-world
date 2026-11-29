import { useState } from 'react';
import { useAccount } from 'wagmi';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, submitBudgetLocal } from '../db';

export default function BudgetScreen() {
  const { address } = useAccount();
  const activeUser = (address || 'guest-local-user').toLowerCase();

  const [month, setMonth] = useState('2026-11');
  const [income, setIncome] = useState('4500');
  const [expenses, setExpenses] = useState('2800');
  const [statusMsg, setStatusMsg] = useState('');

  const budgets =
    useLiveQuery(
      () => db.budgets.where('userAddress').equals(activeUser).reverse().toArray(),
      [activeUser]
    ) || [];

  const rewardRecord = useLiveQuery(() => db.rewards.get(activeUser), [activeUser]);

  async function handleSubmit(e) {
    e.preventDefault();
    const result = await submitBudgetLocal({
      userAddress: activeUser,
      month,
      income,
      expenses
    });
    setStatusMsg(
      `Saved #${result.id}: ${result.efficiencyPct}% efficiency (+${result.pointsEarned} pts)`
    );
  }

  return (
    <section>
      <h2>Budget Module (Local-First)</h2>
      <p>
        Active ID: <code>{activeUser}</code> | Points Balance:{' '}
        <strong>{rewardRecord?.pointsBalance ?? 0}</strong>
      </p>

      <form onSubmit={handleSubmit}>
        <label>
          Month:{' '}
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} required />
        </label>
        <br />
        <label>
          Monthly Income:{' '}
          <input
            type="number"
            value={income}
            onChange={(e) => setIncome(e.target.value)}
            min="0"
            required
          />
        </label>
        <br />
        <label>
          Monthly Expenses:{' '}
          <input
            type="number"
            value={expenses}
            onChange={(e) => setExpenses(e.target.value)}
            min="0"
            required
          />
        </label>
        <br />
        <button type="submit">Submit Budget Locally</button>
      </form>

      {statusMsg && <p>{statusMsg}</p>}

      <h3>Saved Submissions ({budgets.length})</h3>
      <ul>
        {budgets.map((b) => (
          <li key={b.id}>
            {b.month}: Income ${b.income} / Expenses ${b.expenses} — {b.efficiencyPct}% efficiency
          </li>
        ))}
      </ul>
    </section>
  );
}
