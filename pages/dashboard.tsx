import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Layout from "../components/Layout";
import BalanceCard from "../components/BalanceCard";
import TransactionForm from "../components/TransactionForm";
import { User, Transaction } from "../types";
import { getTransactions, getUsers } from "../lib/stateManager";

interface DepositData {
  amount: number;
}

interface TransferData {
  amount: number;
  toUserEmail: string;
}

type TransactionData = DepositData | TransferData;

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [transfers, setTransfers] = useState<Transaction[]>([]); // Mudamos para transfers
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
      router.push("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      loadTransfers(parsedUser.id); // Mudamos para loadTransfers
    } catch (error) {
      console.error("❌ Erro ao carregar usuário:", error);
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  const loadTransfers = (userId: string) => {
    const allTransactions = getTransactions();

    const userTransfers = allTransactions
      .filter(
        (t) =>
          t.type === "transfer" &&
          (t.fromUserId === userId || t.toUserId === userId)
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

    setTransfers(userTransfers);
  };

  const handleTransaction = async (data: TransactionData) => {
    const token = localStorage.getItem("token");

    const isTransfer = "toUserEmail" in data;
    const endpoint = isTransfer
      ? "/api/transactions/transfer"
      : "/api/transactions/deposit";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        const updatedUser = { ...user, balance: result.balance } as User;
        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));

        if (isTransfer && user) {
          loadTransfers(user.id);
        }

        setMessage(result.message);
        setTimeout(() => setMessage(""), 5000);
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      console.error("❌ Erro na transação:", error);
      if (error instanceof Error) {
        setMessage(error.message);
      } else {
        setMessage("Erro ao processar transação");
      }
      setTimeout(() => setMessage(""), 5000);
    }
  };

  const getTransferStats = () => {
    if (!user) return { sent: 0, received: 0, total: 0 };

    const sent = transfers.filter((t) => t.fromUserId === user.id).length;
    const received = transfers.filter((t) => t.toUserId === user.id).length;

    return {
      sent,
      received,
      total: transfers.length,
    };
  };

  const stats = getTransferStats();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-lg text-gray-600">Carregando...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {message && (
          <div
            className={`${
              message.includes("sucesso") || message.includes("Sucesso")
                ? "bg-green-100 border-green-400 text-green-700"
                : "bg-red-100 border-red-400 text-red-700"
            } border px-4 py-3 rounded mb-6`}
          >
            {message}
          </div>
        )}

        <BalanceCard balance={user.balance} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <TransactionForm type="deposit" onSubmit={handleTransaction} />
          <TransactionForm type="transfer" onSubmit={handleTransaction} />
        </div>
      </div>
    </Layout>
  );
}
