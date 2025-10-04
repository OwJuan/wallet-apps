import { User, Transaction } from "../types";

interface StoredUser extends Omit<User, "createdAt"> {
  createdAt: string;
}

interface StoredTransaction extends Omit<Transaction, "createdAt"> {
  createdAt: string;
}

let globalUsers: User[] = [];
let globalTransactions: Transaction[] = [];
let isInitialized = false;

function initializeState() {
  if (isInitialized || typeof window === "undefined") return;

  isInitialized = true;

  // Carregar usuários
  try {
    const storedUsers = localStorage.getItem("wallet-users");
    if (storedUsers) {
      const usersData: StoredUser[] = JSON.parse(storedUsers);
      globalUsers = usersData.map((user) => ({
        ...user,
        createdAt: new Date(user.createdAt),
      }));
    }
  } catch (error) {
    console.error("Erro ao carregar usuários:", error);
  }

  // Carregar transações
  try {
    const storedTransactions = localStorage.getItem("wallet-transactions");
    if (storedTransactions) {
      const transactionsData: StoredTransaction[] =
        JSON.parse(storedTransactions);
      globalTransactions = transactionsData.map((transaction) => ({
        ...transaction,
        createdAt: new Date(transaction.createdAt),
      }));
    }
  } catch (error) {
    console.error(" Erro ao carregar transações:", error);
  }

  // Auto-save
  setInterval(() => {
    try {
      const usersToStore: StoredUser[] = globalUsers.map((user) => ({
        ...user,
        createdAt: user.createdAt.toISOString(),
      }));

      const transactionsToStore: StoredTransaction[] = globalTransactions.map(
        (transaction) => ({
          ...transaction,
          createdAt: transaction.createdAt.toISOString(),
        })
      );

      localStorage.setItem("wallet-users", JSON.stringify(usersToStore));
      localStorage.setItem(
        "wallet-transactions",
        JSON.stringify(transactionsToStore)
      );
    } catch (error) {
      console.error(" Erro ao salvar estado:", error);
    }
  }, 3000);
}

// Inicializar
if (typeof window !== "undefined") {
  initializeState();
}

// Funções de exportação SIMPLES
export function getUsers(): User[] {
  if (!isInitialized) initializeState();
  return [...globalUsers];
}

export function getUserById(userId: string): User | undefined {
  if (!isInitialized) initializeState();
  return globalUsers.find((u) => u.id === userId);
}

export function getUserByEmail(email: string): User | undefined {
  if (!isInitialized) initializeState();
  return globalUsers.find((u) => u.email === email);
}

export function addUser(user: User): void {
  if (!isInitialized) initializeState();

  const existingIndex = globalUsers.findIndex((u) => u.id === user.id);
  if (existingIndex !== -1) {
    globalUsers[existingIndex] = user;
  } else {
    globalUsers.push(user);
  }
}

export function updateUserBalance(userId: string, newBalance: number): void {
  if (!isInitialized) initializeState();

  const user = globalUsers.find((u) => u.id === userId);
  if (user) {
    user.balance = newBalance;
  }
}

export function getTransactions(): Transaction[] {
  if (!isInitialized) initializeState();
  return [...globalTransactions];
}

export function addTransaction(transaction: Transaction): void {
  if (!isInitialized) initializeState();

  const existingIndex = globalTransactions.findIndex(
    (t) => t.id === transaction.id
  );
  if (existingIndex !== -1) {
    globalTransactions[existingIndex] = transaction;
  } else {
    globalTransactions.push(transaction);
  }
}

export function updateTransactionStatus(
  transactionId: string,
  status: "completed" | "reverted"
): void {
  if (!isInitialized) initializeState();

  const transaction = globalTransactions.find((t) => t.id === transactionId);
  if (transaction) {
    transaction.status = status;
  }
}
