import { NextApiRequest, NextApiResponse } from "next";
import { compare } from "bcryptjs";
import { generateToken } from "../../../lib/auth";
import { getUserByEmail } from "../../../lib/stateManager";
import { AuthResponse } from "../../../types";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AuthResponse>
) {
  if (req.method !== "POST") {
    return res
      .status(405)
      .json({ success: false, message: "Método não permitido" });
  }

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email e senha são obrigatórios",
    });
  }

  // Busca usuário usando o stateManager
  const user = getUserByEmail(email);

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Credenciais inválidas",
    });
  }

  try {
    const isValidPassword = await compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: "Credenciais inválidas",
      });
    }

    const token = generateToken(user.id);
    const { password: _, ...userWithoutPassword } = user;

    res.status(200).json({
      success: true,
      message: "Login realizado com sucesso",
      token,
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error("Erro no login:", error);
    res.status(500).json({
      success: false,
      message: "Erro interno do servidor",
    });
  }
}
