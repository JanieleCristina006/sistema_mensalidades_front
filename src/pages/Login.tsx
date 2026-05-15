import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import background from "../assets/background.jpg";

import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";

import { toast } from "react-toastify";
import { Spinner } from "../components/Spnnier";

export const Login = () => {
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const [email, setEmail] = useState("");

  const [senha, setSenha] = useState("");

  const [loading,setLoading] = useState(false)

  const navigate = useNavigate();

  const fazerLogin = async (event: FormEvent<HTMLFormElement>) => {

    event.preventDefault();
    setLoading(true);
    console.log({ email, senha });

    try {
      const API =
        "https://sistemamensalidades.vps8317.panel.icontainer.cloud/admins/login";

      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          senha: senha,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Erro ao fazer login");
        return;
      }

      const token = data?.data?.token;

      if (!token) {
        toast.error("Token inválido");
        return;
      }

      localStorage.setItem("token", token);
      toast.success("Login efetuado com sucesso!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Erro:", error);
    }finally{
      setLoading(false)
    }
  };

  if (loading) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-[2px]">
      <div className="rounded-3xl border border-(--color-border) bg-(--color-surface) p-8 shadow-2xl">
        <Spinner />
      </div>
    </div>
  );
}


  return (
    <section className="relative flex min-h-screen overflow-hidden bg-(--color-background)">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-10%] top-[-10%] h-72 w-72 rounded-full bg-(--color-primary)/10 blur-3xl" />

        <div className="absolute bottom-[-10%] right-[-10%] h-96 w-96 rounded-full bg-(--color-info)/10 blur-3xl" />
      </div>

      <div className="relative hidden flex-1 overflow-hidden lg:flex">
        <img
          src={background}
          alt="Background"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-linear-to-br from-(--color-sidebar-start)/95 via-(--color-sidebar-start)/80 to-(--color-primary)/70" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(20,184,166,0.18),transparent_35%)]" />

        <div className="relative z-10 flex flex-1 flex-col justify-between p-12">
          <div>
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl border border-white/10 bg-white/10 backdrop-blur-xl">
              <ShieldCheck className="h-8 w-8 text-white" />
            </div>

            <h1 className="mt-10 max-w-xl text-5xl font-extrabold leading-tight text-white">
              Gerencie mensalidades com mais controle e praticidade
            </h1>

            <p className="mt-6 max-w-md text-lg leading-relaxed text-slate-200">
              Plataforma moderna para gerenciar pagamentos, assinaturas,
              clientes e cobranças em um único painel.
            </p>
          </div>

          <div className="max-w-xl rounded-3xl border border-white/10 bg-white/10 p-6 backdrop-blur-xl">
            <p className="text-sm leading-7 text-slate-100">
              “Automatize cobranças, acompanhe pagamentos em tempo real e tenha
              uma visão completa do seu negócio.”
            </p>
          </div>
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-6 py-10 lg:px-16">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center justify-center lg:hidden">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-(--color-primary-soft)">
              <ShieldCheck className="h-8 w-8 text-(--color-primary)" />
            </div>
          </div>

          <div>
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-(--color-primary)">
              Painel administrativo
            </span>

            <h2 className="mt-4 text-5xl font-extrabold leading-tight text-(--color-text-primary)">
              Bem-vindo de volta
            </h2>

            <p className="mt-4 text-base leading-7 text-(--color-text-secondary)">
              Entre com sua conta para acessar o painel de gerenciamento
              financeiro.
            </p>
          </div>

          <form onSubmit={fazerLogin} className="mt-10 space-y-6">
            <div>
              <label className="mb-3 block text-sm font-medium text-(--color-text-primary)">
                Email
              </label>

              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-(--color-text-secondary)" />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@email.com"
                  className="h-14 w-full rounded-2xl border border-(--color-border) bg-(--color-surface) pl-12 pr-4 text-(--color-text-primary) outline-none transition-all placeholder:text-(--color-text-secondary) focus:border-(--color-primary) focus:ring-4 focus:ring-(--color-ring)"
                />
              </div>
            </div>

            <div>
              <label className="mb-3 block text-sm font-medium text-(--color-text-primary)">
                Senha
              </label>

              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-(--color-text-secondary)" />

                <input
                  type={mostrarSenha ? "text" : "password"}
                  required
                  value={senha}
                  onChange={(event) => setSenha(event.target.value)}
                  placeholder="••••••••"
                  className="h-14 w-full rounded-2xl border border-(--color-border) bg-(--color-surface) pl-12 pr-12 text-(--color-text-primary) outline-none transition-all placeholder:text-(--color-text-secondary) focus:border-(--color-primary) focus:ring-4 focus:ring-(--color-ring)"
                />

                <button
                  type="button"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-(--color-text-secondary) transition-colors hover:text-(--color-text-primary)"
                >
                  {mostrarSenha ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-(--color-text-secondary)">
                <input
                  type="checkbox"
                  className="rounded border-(--color-border)"
                />
                Lembrar de mim
              </label>

              <button
                type="button"
                className="font-medium text-(--color-primary) transition hover:text-(--color-primary-dark)"
              >
                Esqueceu a senha?
              </button>

            </div>

            <button
              type="submit"
              className="h-14 w-full rounded-2xl bg-(--color-primary) text-sm font-bold text-white shadow-(--color-ring) transition-all hover:-translate-y-px hover:bg-(--color-primary-dark) active:translate-y-0"
            >
              Entrar no sistema
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
