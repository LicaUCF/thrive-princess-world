export async function submitBudgetLocal({ userAddress, month, income, expenses }) {
  const key = (userAddress || 'guest-local-user').toLowerCase();
  const incomeCents = Math.round(Number(income) * 100);
  const expensesCents = Math.round(Number(expenses) * 100);

  if (!month || Number.isNaN(incomeCents) || incomeCents <= 0) {
    throw new Error('Monthly income must be greater than $0.00.');
  }
  if (Number.isNaN(expensesCents) || expensesCents < 0) {
    throw new Error('Monthly expenses must be $0.00 or greater.');
  }

  const remainingCents = incomeCents - expensesCents;
  const efficiencyPct =
    remainingCents >= 0
      ? Math.min(100, Math.round((remainingCents / incomeCents) * 100))
      : 0;
  const pointsEarned = efficiencyPct >= 20 ? 50 : 10;
  const now = Date.now();

  return db.transaction('rw', db.budgets, db.rewards, async () => {
    const id = await db.budgets.add({
      userAddress: key,
      month,
      income: Number((incomeCents / 100).toFixed(2)),
      expenses: Number((expensesCents / 100).toFixed(2)),
      incomeCents,
      expensesCents,
      remainingCents,
      efficiencyPct,
      createdAt: now
    });

    const reward = await db.rewards.get(key);
    const nextBalance = (reward?.pointsBalance || 0) + pointsEarned;
    await db.rewards.put({
      userAddress: key,
      pointsBalance: nextBalance,
      updatedAt: now
    });

    return { id, efficiencyPct, pointsEarned, pointsBalance: nextBalance };
  });
}