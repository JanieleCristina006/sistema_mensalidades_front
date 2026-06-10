import { useState, type FormEvent } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

import background from "../assets/background.jpg";
import { redefinirSenhaSchema } from "../schemas/formSchemas";

const API_URL =
  "https://sistemamensalidades.vps8317.panel.icontainer.cloud";

const parseApiResponse = (body: string): unknown => {
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
};

const getApiErrorMessage = (data: unknown, fallback: string) =>
  typeof data === "string"
    ? data
    : data && typeof data === "object" && !Array.isArray(data)
      ? (data as { error?: string; message?: string }).message ??
        (data as { error?: string; message?: string }).error ??
        fallback
      : fallback;

export const RedefinirSenha = () => {
  const { token: tokenParam } = useParams();
  const [searchParams] = useSearchParams();
  const tokenUrl = searchParams.get("token") ?? tokenParam ?? "";
  const [token, setToken] = useState(tokenUrl);
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const isFormValid = redefinirSenhaSchema.safeParse({
    confirmarSenha,
    novaSenha,
    token,
  }).success;

  const redefinirSenha = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) return;

    if (!isFormValid) return;

    if (!token.trim()) {
      toast.error("Informe o token de recuperação.");
      return;
    }

    if (novaSenha !== confirmarSenha) {
      toast.error("As senhas não conferem.");
      return;
    }

    try {
      setLoading(true);
      setSuccess("");

      const response = await fetch(`${API_URL}/admins/redefinir-senha`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          novaSenha: novaSenha.trim(),
          token: token.trim(),
        }),
      });

      const responseBody = await response.text();
      const data = responseBody ? parseApiResponse(responseBody) : null;

      if (!response.ok) {
        throw new Error(
          getApiErrorMessage(data, "Não foi possível redefinir a senha."),
        );
      }

      const message = "Senha redefinida com sucesso. Você já pode entrar.";

      setSuccess(message);
      setNovaSenha("");
      setConfirmarSenha("");
      toast.success(message);
    } catch (error) {
      console.error("Erro:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível redefinir a senha.",
      );
    } finally {
      setLoading(false);
    }
  };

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
              Crie uma nova senha para voltar ao painel.
            </h1>

            <p className="mt-4 text-sm leading-6 text-slate-200 xl:text-base">
              Use o token enviado por email para concluir a redefinição.
            </p>
          </div>
        </div>
      </div>

      <div className="flex min-h-0 items-center justify-center overflow-y-auto px-5 py-6 sm:px-6 lg:px-12">
        <div className="w-full max-w-sm">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-(--color-text-secondary) transition-colors hover:text-(--color-primary)"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar para login
          </button>

          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-(--color-primary)">
              Redefinir senha
            </span>

            <h2 className="mt-3 text-3xl font-bold leading-tight text-(--color-text-primary)">
              Nova senha
            </h2>

            <p className="mt-2 text-sm leading-6 text-(--color-text-secondary)">
              Informe sua nova senha para finalizar a recuperação.
            </p>
          </div>

          <form onSubmit={redefinirSenha} className="mt-8 space-y-5">
            {!tokenUrl ? (
              <div>
                <label className="mb-2 block text-sm font-medium text-(--color-text-primary)">
                  Token
                </label>

                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-(--color-text-secondary)" />

                  <input
                    type="text"
                    required
                    value={token}
                    onChange={(event) => setToken(event.target.value)}
                    placeholder="token-de-recuperacao"
                    disabled={loading}
                    className="h-12 w-full rounded-xl border border-(--color-border) bg-(--color-surface) pl-12 pr-4 text-(--color-text-primary) outline-none transition-all placeholder:text-(--color-text-secondary) focus:border-(--color-primary) focus:ring-4 focus:ring-(--color-ring) disabled:cursor-not-allowed disabled:opacity-70"
                  />
                </div>
              </div>
            ) : null}

            <div>
              <label className="mb-2 block text-sm font-medium text-(--color-text-primary)">
                Nova senha
              </label>

              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-(--color-text-secondary)" />

                <input
                  type={mostrarSenha ? "text" : "password"}
                  required
                  value={novaSenha}
                  onChange={(event) => setNovaSenha(event.target.value)}
                  placeholder="********"
                  disabled={loading}
                  className="h-12 w-full rounded-xl border border-(--color-border) bg-(--color-surface) pl-12 pr-12 text-(--color-text-primary) outline-none transition-all placeholder:text-(--color-text-secondary) focus:border-(--color-primary) focus:ring-4 focus:ring-(--color-ring) disabled:cursor-not-allowed disabled:opacity-70"
                />

                <button
                  type="button"
                  aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  title={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  onClick={() => setMostrarSenha((value) => !value)}
                  disabled={loading}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-(--color-text-secondary) transition-colors hover:text-(--color-text-primary) disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {mostrarSenha ? (
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-(--color-text-primary)">
                Confirmar senha
              </label>

              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-(--color-text-secondary)" />

                <input
                  type={mostrarSenha ? "text" : "password"}
                  required
                  value={confirmarSenha}
                  onChange={(event) => setConfirmarSenha(event.target.value)}
                  placeholder="********"
                  disabled={loading}
                  className="h-12 w-full rounded-xl border border-(--color-border) bg-(--color-surface) pl-12 pr-4 text-(--color-text-primary) outline-none transition-all placeholder:text-(--color-text-secondary) focus:border-(--color-primary) focus:ring-4 focus:ring-(--color-ring) disabled:cursor-not-allowed disabled:opacity-70"
                />
              </div>
            </div>

            {success ? (
              <p className="rounded-xl border border-[color-mix(in_srgb,var(--color-success)_28%,transparent)] bg-[color-mix(in_srgb,var(--color-success)_10%,transparent)] px-4 py-3 text-sm font-medium text-(--color-success)">
                {success}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading || !isFormValid}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-(--color-primary) text-sm font-bold text-white shadow-(--color-ring) transition-all hover:-translate-y-px hover:bg-(--color-primary-dark) active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Check className="h-5 w-5" aria-hidden="true" />
              {loading ? "Salvando..." : "Redefinir senha"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
