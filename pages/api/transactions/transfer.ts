import { NextApiRequest, NextApiResponse } from "next";
import { verifyToken } from "../../../lib/auth";
import { TransactionResponse } from "../../../types";
import {
  getUserById,
  getUserByEmail,
  updateUserBalance,
  addTransaction,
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
    const { amount, toUserEmail } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valor de transferência inválido",
      });
    }

    if (!toUserEmail) {
      return res.status(400).json({
        success: false,
        message: "Email do destinatário é obrigatório",
      });
    }

    const fromUser = getUserById(userId);
    const toUser = getUserByEmail(toUserEmail);

    if (!fromUser) {
      return res.status(404).json({
        success: false,
        message: "Usuário remetente não encontrado",
      });
    }

    if (!toUser) {
      return res.status(404).json({
        success: false,
        message: "Usuário destinatário não encontrado",
      });
    }

    if (fromUser.id === toUser.id) {
      return res.status(400).json({
        success: false,
        message: "Não é possível transferir para si mesmo",
      });
    }

    if (fromUser.balance < amount) {
      return res.status(400).json({
        success: false,
        message: "Saldo insuficiente para realizar a transferência",
      });
    }

    // Realiza a transferência
    const fromUserNewBalance = fromUser.balance - amount;
    const toUserNewBalance = toUser.balance + amount;

    updateUserBalance(fromUser.id, fromUserNewBalance);
    updateUserBalance(toUser.id, toUserNewBalance);

    const transaction = {
      id: Math.random().toString(36).substr(2, 9),
      type: "transfer" as const,
      amount,
      fromUserId: fromUser.id,
      toUserId: toUser.id,
      status: "completed" as const,
      createdAt: new Date(),
    };

    addTransaction(transaction);

    res.status(200).json({
      success: true,
      message: `Transferência de R$ ${amount.toFixed(
        2
      )} realizada com sucesso para ${toUser.name}`,
      transaction,
      balance: fromUserNewBalance,
    });
  } catch (error) {
    console.error("Erro na transferência:", error);
    res.status(401).json({
      success: false,
      message: "Token inválido ou expirado",
    });
  }
}
