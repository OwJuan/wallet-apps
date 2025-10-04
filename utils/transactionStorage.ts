import { Transaction } from "../types";

const TRANSACTIONS_KEY = "wallet-transactions";

interface StoredTransaction extends Omit<Transaction, "createdAt"> {
  createdAt: string;
}

export function saveTransactions(transactions: Transaction[]): void {
  if (typeof window !== "undefined") {
    const stored: StoredTransaction[] = transactions.map((t) => ({
      ...t,
      createdAt: t.createdAt.toISOString(),
    }));
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(stored));
  }
}

export function loadTransactions(): Transaction[] {
  if (typeof window === "undefined") return [];

  const stored = localStorage.getItem(TRANSACTIONS_KEY);

  if (!stored) {
    return [];
  }

  try {
    const storedTransactions: StoredTransaction[] = JSON.parse(stored);
    const transactions = storedTransactions.map((t) => ({
      ...t,
      createdAt: new Date(t.createdAt),
    }));
    return transactions;
  } catch (error) {
    console.error("❌ Erro ao carregar transações:", error);
    return [];
  }
}

export function addTransaction(transaction: Transaction): void {
  // CORREÇÃO: Garante que createdAt seja um objeto Date
  const transactionWithDate = {
    ...transaction,
    createdAt:
      transaction.createdAt instanceof Date
        ? transaction.createdAt
        : new Date(transaction.createdAt),
  };

  const transactions = loadTransactions();
  transactions.push(transactionWithDate);
  saveTransactions(transactions);
}

export function getUserTransactions(userId: string): Transaction[] {
  const transactions = loadTransactions();
  const userTransactions = transactions
    .filter((t) => t.fromUserId === userId || t.toUserId === userId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return userTransactions;
}

export function updateTransactionStatus(
  transactionId: string,
  status: "completed" | "reverted"
): void {
  const transactions = loadTransactions();
  const transaction = transactions.find((t) => t.id === transactionId);
  if (transaction) {
    transaction.status = status;
    saveTransactions(transactions);
  }
}
