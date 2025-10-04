import { NextApiRequest, NextApiResponse } from "next";
import { hash } from "bcryptjs";
import { generateToken } from "../../../lib/auth";
import { addUser, getUserByEmail } from "../../../lib/stateManager";
import { AuthResponse, User } from "../../../types";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AuthResponse>
) {
  if (req.method !== "POST") {
    return res
      .status(405)
      .json({ success: false, message: "Método não permitido" });
  }

  const { email, password, name } = req.body;

  // Validações
  if (!email || !password || !name) {
    return res.status(400).json({
      success: false,
      message: "Todos os campos são obrigatórios",
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: "A senha deve ter pelo menos 6 caracteres",
    });
  }

  if (!/\S+@\S+\.\S+/.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Email inválido",
    });
  }

  // Verifica se usuário já existe usando o stateManager
  const existingUser = getUserByEmail(email);
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: "Usuário já cadastrado",
    });
  }

  try {
    const hashedPassword = await hash(password, 12);
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      name,
      password: hashedPassword,
      balance: 0,
      createdAt: new Date(),
    };

    addUser(newUser);

    const token = generateToken(newUser.id);
    const { password: _, ...userWithoutPassword } = newUser;

    res.status(201).json({
      success: true,
      message: "Usuário criado com sucesso",
      token,
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error("Erro no registro:", error);
    res.status(500).json({
      success: false,
      message: "Erro interno do servidor",
    });
  }
}
