import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import background from "../assets/background.jpg";
import { Spinner } from "../components/Spnnier";
import { loginSchema } from "../schemas/formSchemas";
import { setAuthToken, type AuthUser } from "../utils/authToken";

const API_URL =
  "https://sistemamensalidades.vps8317.panel.icontainer.cloud";

const isObject = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const extrairUsuarioAutenticado = (data: unknown): AuthUser | null => {
  if (!isObject(data)) {
    return null;
  }

  const payload = isObject(data.data) ? data.data : data;
  const usuario =
    (isObject(payload.user) && payload.user) ||
    (isObject(payload.admin) && payload.admin) ||
    (isObject(payload.administrador) && payload.administrador) ||
    null;

  if (usuario) {
    return usuario as AuthUser;
  }

  if (payload.id || payload.email || payload.nome || payload.name) {
    return payload as AuthUser;
  }

  return null;
};

const extrairAdmins = (data: unknown) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (!isObject(data)) {
    return [];
  }

  if (Array.isArray(data.data)) {
    return data.data;
  }

  if (Array.isArray(data.admins)) {
    return data.admins;
  }

  if (Array.isArray(data.administradores)) {
    return data.administradores;
  }

  return [];
};

const buscarAdminLogado = async (
  token: string,
  emailAdmin: string,
): Promise<AuthUser | null> => {
  try {
    const response = await fetch(`${API_URL}/admins`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const emailNormalizado = emailAdmin.trim().toLowerCase();
    const admin = extrairAdmins(data).find(
      (item) =>
        isObject(item) &&
        String(item.email ?? "").trim().toLowerCase() === emailNormalizado,
    );

    return isObject(admin) ? (admin as AuthUser) : null;
  } catch (error) {
    console.error("Erro ao buscar administrador logado:", error);
    return null;
  }
};

export const Login = () => {
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const isLoginValid = loginSchema.safeParse({ email, senha }).success;

  const entrarComoVisitante = async () => {
    if (loading) return;

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/guest`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Erro ao entrar como visitante");
        return;
      }

      const token = data?.data?.token;
      const user = extrairUsuarioAutenticado(data);

      if (!token) {
        toast.error("Token inválido");
        return;
      }

      setAuthToken(token, user);
      toast.success(data.message || "Modo visitante ativado.");
      navigate("/dashboard");
    } catch (error) {
      console.error("Erro:", error);
      toast.error("Erro inesperado ao entrar como visitante");
    } finally {
      setLoading(false);
    }
  };

  const fazerLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) return;

    if (!isLoginValid) return;

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/admins/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          senha,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Erro ao fazer login");
        return;
      }

      const token = data?.data?.token;
      const user = extrairUsuarioAutenticado(data);

      if (!token) {
        toast.error("Token inválido");
        return;
      }

      const adminLogado = await buscarAdminLogado(token, user?.email ?? email);

      setAuthToken(token, adminLogado ?? user ?? { email, role: "ADMIN" });
      toast.success("Login efetuado com sucesso!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Erro:", error);
      toast.error("Erro inesperado ao fazer login.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="flex h-dvh items-center justify-center bg-(--color-background)">
        <Spinner />
      </section>
    );
  }

  return (
    <section className="grid h-dvh overflow-hidden bg-(--color-background) lg:grid-cols-[minmax(0,0.9fr)_minmax(420px,1fr)]">
      <div className="relative hidden min-h-0 overflow-hidden lg:block">
        <img
          src={background}
          alt="Mensalidades"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-[rgba(17,19,21,0.68)]" />

        <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-12">
          <div className="flex items-center gap-3 text-white">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/15">
              <ShieldCheck className="h-6 w-6" />
            </div>

            <span className="text-base font-semibold">Mensalidades</span>
          </div>

          <div className="max-w-md">
            <h1 className="text-3xl font-bold leading-tight text-white xl:text-4xl">
              Controle mensalidades, clientes e pagamentos em um só lugar.
            </h1>

            <p className="mt-4 text-sm leading-6 text-slate-200 xl:text-base">
              Um painel direto para acompanhar a operação do dia a dia.
            </p>
          </div>
        </div>
      </div>

      <div className="flex min-h-0 items-center justify-center overflow-y-auto px-5 py-6 sm:px-6 lg:px-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-(--color-primary-soft)">
              <ShieldCheck className="h-6 w-6 text-(--color-primary)" />
            </div>

            <span className="text-base font-semibold text-(--color-text-primary)">
              Mensalidades
            </span>
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-(--color-primary)">
              Painel administrativo
            </span>

            <h2 className="mt-3 text-3xl font-bold leading-tight text-(--color-text-primary)">
              Entrar
            </h2>

            <p className="mt-2 text-sm leading-6 text-(--color-text-secondary)">
              Acesse sua conta para continuar.
            </p>
          </div>

          <form onSubmit={fazerLogin} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-(--color-text-primary)">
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
                  className="h-12 w-full rounded-xl border border-(--color-border) bg-(--color-surface) pl-12 pr-4 text-(--color-text-primary) outline-none transition-all placeholder:text-(--color-text-secondary) focus:border-(--color-primary) focus:ring-4 focus:ring-(--color-ring)"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-(--color-text-primary)">
                Senha
              </label>

              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-(--color-text-secondary)" />

                <input
                  type={mostrarSenha ? "text" : "password"}
                  required
                  value={senha}
                  onChange={(event) => setSenha(event.target.value)}
                  placeholder="********"
                  className="h-12 w-full rounded-xl border border-(--color-border) bg-(--color-surface) pl-12 pr-12 text-(--color-text-primary) outline-none transition-all placeholder:text-(--color-text-secondary) focus:border-(--color-primary) focus:ring-4 focus:ring-(--color-ring)"
                />

                <button
                  type="button"
                  aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  title={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  onClick={() => setMostrarSenha((value) => !value)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-(--color-text-secondary) transition-colors hover:text-(--color-text-primary)"
                >
                  {mostrarSenha ? (
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => navigate("/recuperar-senha")}
                className="text-sm font-medium text-(--color-primary) transition hover:text-(--color-primary-dark)"
              >
                Esqueceu a senha?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading || !isLoginValid}
              className="h-12 w-full rounded-xl bg-(--color-primary) text-sm font-bold text-white shadow-(--color-ring) transition-all hover:-translate-y-px hover:bg-(--color-primary-dark) active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
              Entrar no sistema
            </button>

            <button
              type="button"
              onClick={entrarComoVisitante}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-(--color-border) bg-transparent text-sm font-semibold text-(--color-text-secondary) transition-colors hover:border-(--color-primary) hover:text-(--color-primary)"
            >
              <UserRound className="h-5 w-5" aria-hidden="true" />
              Entrar como visitante
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
