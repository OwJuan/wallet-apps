import { NextApiRequest, NextApiResponse } from "next";
import { verifyToken } from "../../../lib/auth";
import { TransactionResponse } from "../../../types";
import {
  getTransactions,
  getUserById,
  updateUserBalance,
  addTransaction,
  updateTransactionStatus,
} from "../../../lib/stateManager";

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<TransactionResponse>
) {
  if (req.method !== "POST") {
    return res
      .status(405)
      .json({ success: false, message: "Método não permitido" });
  }

  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Token não fornecido" });
    }

    const { userId } = verifyToken(token);
    const { transactionId } = req.body;

    if (!transactionId) {
      return res.status(400).json({
        success: false,
        message: "ID da transação é obrigatório",
      });
    }

    const allTransactions = getTransactions();
    const transaction = allTransactions.find((t) => t.id === transactionId);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transferência não encontrada",
      });
    }

    // ✅ APENAS transferências podem ser revertidas
    if (transaction.type !== "transfer") {
      return res.status(400).json({
        success: false,
        message: "Apenas transferências podem ser revertidas",
      });
    }

    if (transaction.status === "reverted") {
      return res.status(400).json({
        success: false,
        message: "Transferência já foi revertida",
      });
    }

    // Verifica permissão do usuário - apenas quem enviou pode reverter
    if (transaction.fromUserId !== userId) {
      return res.status(403).json({
        success: false,
        message: "Apenas o remetente pode reverter a transferência",
      });
    }

    const currentUser = getUserById(userId);
    const toUser = getUserById(transaction.toUserId!);

    if (!currentUser || !toUser) {
      return res.status(404).json({
        success: false,
        message: "Usuários envolvidos na transferência não encontrados",
      });
    }

    // REVERTE A TRANSFERÊNCIA
    // Devolve o valor ao remetente e remove do destinatário
    const fromUserNewBalance = currentUser.balance + transaction.amount;
    const toUserNewBalance = toUser.balance - transaction.amount;

    updateUserBalance(currentUser.id, fromUserNewBalance);
    updateUserBalance(toUser.id, toUserNewBalance);

    // Atualiza o status da transferência original
    updateTransactionStatus(transactionId, "reverted");

    const reversalTransaction = {
      id: Math.random().toString(36).substr(2, 9),
      type: "reversal" as const,
      amount: transaction.amount,
      fromUserId: userId,
      toUserId: userId,
      status: "completed" as const,
      createdAt: new Date(),
      originalTransactionId: transaction.id,
    };

    addTransaction(reversalTransaction);

    res.status(200).json({
      success: true,
      message: `Transferência de R$ ${transaction.amount.toFixed(
        2
      )} revertida com sucesso`,
      transaction: reversalTransaction,
      balance: fromUserNewBalance,
    });
  } catch (error) {
    console.error("Erro na reversão:", error);
    res.status(401).json({
      success: false,
      message: "Token inválido ou expirado",
    });
  }
}
