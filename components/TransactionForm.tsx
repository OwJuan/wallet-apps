import { useState } from "react";

interface DepositData {
  amount: number;
}

interface TransferData {
  amount: number;
  toUserEmail: string;
}

interface TransactionFormProps {
  type: "deposit" | "transfer";
  onSubmit: (data: DepositData | TransferData) => Promise<void>;
}

export default function TransactionForm({
  type,
  onSubmit,
}: TransactionFormProps) {
  const [amount, setAmount] = useState("");
  const [displayAmount, setDisplayAmount] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  //Manipulando o input para que a mascara monetária haja corretamente
  //condições para eventos ao digitar os valores
  // Converte para formato numérico (substitui vírgula por ponto) garante virgula mesmo se começar com 0
  // Permite apenas números, vírgula e backspace
  //No final converte virgula para ponto.

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputValue = e.target.value;

    inputValue = inputValue.replace(/[^\d,]/g, "");

    const commaCount = (inputValue.match(/,/g) || []).length;
    if (commaCount > 1) {
      inputValue = inputValue.replace(/,+$/, "");
    }

    if (!inputValue) {
      setDisplayAmount("");
      setAmount("");
      return;
    }

    if (inputValue.startsWith(",")) {
      inputValue = "0" + inputValue;
    }

    let [integerPart, decimalPart] = inputValue.split(",");

    integerPart = integerPart.replace(/^0+/, "") || "0";

    if (decimalPart && decimalPart.length > 2) {
      decimalPart = decimalPart.substring(0, 2);
    }

    let formattedValue = integerPart;
    if (decimalPart !== undefined) {
      formattedValue += "," + decimalPart.padEnd(2, "0");
    }

    if (integerPart.length > 3) {
      formattedValue =
        integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".") +
        (decimalPart ? "," + decimalPart : "");
    }

    setDisplayAmount(formattedValue);

    const numericValue = formattedValue.replace(/\./g, "").replace(",", ".");
    setAmount(numericValue);
  };

  //Trataa função do botão para deposito ou transferencia simulando uma requisição de modo assincrono
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const amountNumber = parseFloat(amount);

    if (isNaN(amountNumber) || amountNumber <= 0) {
      setError("Valor deve ser maior que zero");
      setLoading(false);
      return;
    }

    if (type === "transfer" && !email) {
      setError("Email do destinatário é obrigatório");
      setLoading(false);
      return;
    }

    try {
      if (type === "deposit") {
        await onSubmit({ amount: amountNumber });
      } else {
        await onSubmit({ amount: amountNumber, toUserEmail: email });
      }

      setAmount("");
      setDisplayAmount("");
      setEmail("");
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else if (typeof err === "string") {
        setError(err);
      } else {
        setError("Erro ao processar transação");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">
        {type === "deposit" ? "💰 Adicionar Saldo" : "🔄 Fazer Transferência"}
      </h3>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Valor (R$)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-3 text-gray-500">R$</span>
            <input
              type="text"
              value={displayAmount}
              onChange={handleAmountChange}
              className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500 bg-white text-gray-900 placeholder-gray-400"
              placeholder="0,00"
              required
              disabled={loading}
            />
          </div>
        </div>

        {type === "transfer" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email do Destinatário
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500 bg-white text-gray-900 placeholder-gray-500"
              placeholder="destinatario@email.com"
              required
              disabled={loading}
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gray-600 text-white p-3 rounded-lg font-semibold hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          {loading
            ? "Processando..."
            : type === "deposit"
            ? "Depositar"
            : "Transferir"}
        </button>
      </form>
    </div>
  );
}
