interface BalanceCardProps {
  balance: number;
}

export default function BalanceCard({ balance }: BalanceCardProps) {
  const isNegative = balance < 0;

  // Função para formatar o valor como moeda brasileira
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.abs(value)); // Usa Math.abs para evitar sinal negativo na formatação
  };

  return (
    <div className="bg-gradient-to-r from-gray-700 via-gray-800 to-gray-900 rounded-lg shadow-lg p-6 mb-6 text-white">
      <h2 className="text-lg font-semibold mb-2 opacity-90">
        Saldo Disponível
      </h2>
      <p className="text-4xl font-bold mb-2">
        {isNegative ? "- " : ""}
        {formatCurrency(balance)}
      </p>
      {isNegative && (
        <p className="text-sm opacity-80">
          ⚠️ Seu saldo está negativo. O próximo depósito será ajustado.
        </p>
      )}
      {!isNegative && balance > 0 && (
        <p className="text-sm opacity-80">
          ✅ Saldo positivo! Você pode fazer transferências.
        </p>
      )}
      {balance === 0 && (
        <p className="text-sm opacity-80">
          💰 Faça um depósito para começar a usar sua carteira.
        </p>
      )}
    </div>
  );
}
