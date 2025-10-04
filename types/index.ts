export interface User {
  id: string;
  email: string;
  name: string;
  password: string;
  balance: number;
  createdAt: Date;
}

export interface Transaction {
  id: string;
  type: "deposit" | "transfer" | "reversal";
  amount: number;
  fromUserId?: string;
  toUserId?: string;
  status: "completed" | "pending" | "reverted";
  createdAt: Date;
  originalTransactionId?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: Omit<User, "password">;
}

export interface TransactionResponse {
  success: boolean;
  message: string;
  transaction?: Transaction;
  balance?: number;
}
