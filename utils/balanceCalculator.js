// utils/balanceCalculator.js

import { PARTICIPANTS } from '../constants/participants';

export const calculateBalances = (expenses) => {
  // 12. Calcula cuánto gastó cada persona (suma por persona) [cite: 41]
  const totalSpent = new Map(PARTICIPANTS.map(p => [p.id, 0])); 
  for (const expense of expenses) {
    totalSpent.set(expense.paidBy, totalSpent.get(expense.paidBy) + expense.amount);
  }

  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
  const numParticipants = PARTICIPANTS.length;
  // 13. Calcula promedio que debería pagar cada uno [cite: 41]
  const averagePerPerson = numParticipants > 0 ? totalAmount / numParticipants : 0;
  
  // Calcular los Netos
  const netAmounts = new Map(PARTICIPANTS.map(p => [p.id, totalSpent.get(p.id) - averagePerPerson]));

  // 14. Determina quién debe a quién (lista de deudas) [cite: 41]
  let debtors = [];
  let creditors = [];
  
  for (const [id, net] of netAmounts.entries()) {
    if (net < -0.01) { // Deudores (pago < promedio)
      debtors.push({ id, name: PARTICIPANTS.find(p => p.id === id).name, amount: -net });
    } else if (net > 0.01) { // Acreedores (pago > promedio)
      creditors.push({ id, name: PARTICIPANTS.find(p => p.id === id).name, amount: net });
    }
  }

  // Simplificación de deudas (Algoritmo greed-based)
  const debts = [];
  let dIndex = 0;
  let cIndex = 0;

  while (dIndex < debtors.length && cIndex < creditors.length) {
    const debtor = debtors[dIndex];
    const creditor = creditors[cIndex];

    const amountToTransfer = Math.min(debtor.amount, creditor.amount);

    if (amountToTransfer > 0.01) { 
      debts.push({
        from: debtor.name,
        to: creditor.name,
        amount: amountToTransfer,
      });
    }

    debtor.amount -= amountToTransfer;
    creditor.amount -= amountToTransfer;

    if (debtor.amount <= 0.01) dIndex++;
    if (creditor.amount <= 0.01) cIndex++;
  }

  return { 
    totalSpent, 
    averagePerPerson, 
    debts 
  };
};