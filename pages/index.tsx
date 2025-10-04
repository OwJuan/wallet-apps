import { useState } from "react";
import LoginForm from "../components/LoginForm";
import RegisterForm from "../components/RegisterForm";

type FormType = "initial" | "login" | "register";

export default function Home() {
  const [currentForm, setCurrentForm] = useState<FormType>("initial");

  const handleToggleForm = () => {
    setCurrentForm(currentForm === "login" ? "register" : "login");
  };

  const handleBackToInitial = () => {
    setCurrentForm("initial");
  };

  const handleSuccess = () => {
    // Redirecionar para dashboard após login/cadastro bem-sucedido
    window.location.href = "/dashboard";
  };

  const renderFormContent = () => {
    switch (currentForm) {
      case "login":
        return (
          <LoginForm
            onToggleForm={handleToggleForm}
            onBack={handleBackToInitial}
            onSuccess={handleSuccess}
          />
        );
      case "register":
        return (
          <RegisterForm
            onToggleForm={handleToggleForm}
            onBack={handleBackToInitial}
            onSuccess={handleSuccess}
          />
        );
      default:
        return (
          <div className="text-center w-full max-w-sm">
            <h2 className="text-3xl font-bold text-gray-800 mb-8">Bem-vindo</h2>
            <div className="space-y-4">
              <button
                onClick={() => setCurrentForm("login")}
                className="block w-full bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors text-center"
              >
                Entrar
              </button>
              <button
                onClick={() => setCurrentForm("register")}
                className="block w-full border-2 border-gray-600 text-gray-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors text-center"
              >
                Cadastrar
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <div className="hidden lg:flex lg:w-9/12 bg-gradient-to-r from-gray-700 via-gray-800 to-gray-900 items-center justify-center">
        <div className="text-center text-white">
          <h1 className="text-5xl font-bold mb-6">Carteira Digital App</h1>
        </div>
      </div>

      <div className="w-full lg:w-5/12 bg-white flex items-center justify-center min-h-screen lg:min-h-0">
        <div className="w-full max-w-sm px-8">
          {currentForm === "initial" && (
            <>
              <h1 className="text-3xl font-bold text-gray-800 mb-2 lg:hidden text-center">
                Wallet App
              </h1>
              <p className="text-gray-600 mb-8 lg:hidden text-center">
                Sua carteira digital segura
              </p>
            </>
          )}

          {renderFormContent()}
        </div>
      </div>
    </div>
  );
}
