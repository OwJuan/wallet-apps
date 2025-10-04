import { NextApiRequest, NextApiResponse } from "next";
import { verifyToken } from "../../../lib/auth";
import { TransactionResponse } from "../../../types";
import {
  getUserById,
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
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valor de depósito inválido",
      });
    }

    const user = getUserById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Usuário não encontrado",
      });
    }

    // VALIDAÇÃO: Se saldo é negativo, adiciona ao valor depositado
    let depositAmount = amount;
    if (user.balance < 0) {
      depositAmount += Math.abs(user.balance);
    }

    const newBalance = user.balance + depositAmount;
    updateUserBalance(userId, newBalance);

    const transaction = {
      id: Math.random().toString(36).substr(2, 9),
      type: "deposit" as const,
      amount: depositAmount,
      fromUserId: undefined,
      toUserId: userId,
      status: "completed" as const,
      createdAt: new Date(),
    };

    // ✅ IMPORTANTE: Salvar a transação no stateManager
    addTransaction(transaction);

    res.status(200).json({
      success: true,
      message:
        user.balance < 0
          ? `Depósito realizado com ajuste de saldo negativo. Valor total: R$ ${depositAmount.toFixed(
              2
            )}`
          : "Depósito realizado com sucesso",
      transaction,
      balance: newBalance,
    });
  } catch (error) {
    console.error("Erro no depósito:", error);
    res.status(401).json({
      success: false,
      message: "Token inválido ou expirado",
    });
  }
}
