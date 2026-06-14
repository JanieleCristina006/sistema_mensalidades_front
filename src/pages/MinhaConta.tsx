import { useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import { Mail, Send, ShieldCheck, UserRound } from "lucide-react";

import { recuperarSenhaSchema } from "../schemas/formSchemas";
import { getAuthUser, isGuestUser } from "../utils/authToken";
import { ensureCanMutate } from "../utils/guestAccess";

const API_URL =
  "https://sistemamensalidades.vps8317.panel.icontainer.cloud";

const successMessage =
  "Se o e-mail existir em nossa base, enviaremos as instruções de recuperação.";

const getFirstText = (...values: Array<string | null | undefined>) =>
  values.find((value) => value?.trim())?.trim() ?? "";

export const MinhaConta = () => {
  const authUser = getAuthUser();
  const isReadOnlyVisitor = isGuestUser();
  const adminName =
    getFirstText(authUser?.nome, authUser?.name) ||
    authUser?.email?.split("@")[0] ||
    "Administrador";
  const adminEmail = getFirstText(authUser?.email);

  const [email, setEmail] = useState(adminEmail);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const isFormValid = recuperarSenhaSchema.safeParse({ email }).success;

  const enviarRecuperacao = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading || !isFormValid) return;

    if (!ensureCanMutate()) return;

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(`${API_URL}/admins/recuperar-senha`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
        }),
      });

      if (!response.ok && response.status >= 500) {
        throw new Error("Erro ao solicitar a recuperação de senha.");
      }

      setMessage(successMessage);
      toast.success(successMessage);
    } catch (error) {
      console.error(error);
      toast.error("Não foi possível enviar o e-mail de recuperação.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      className="space-y-4 p-3 sm:p-4 2xl:p-6"
      aria-label="Minha conta"
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(260px,0.75fr)_minmax(0,1fr)]">
        <aside className="rounded-xl border border-(--color-border) bg-(--color-surface) p-4 shadow-sm sm:rounded-2xl sm:p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-[var(--color-text-primary)]">
                Conta administrativa
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Solicite uma redefinição de senha por e-mail.
              </p>
            </div>
          </div>

          <dl className="mt-6 space-y-4">
            <div>
              <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
                <UserRound className="h-4 w-4" aria-hidden="true" />
                Administrador
              </dt>
              <dd className="mt-1 break-words text-sm font-semibold text-[var(--color-text-primary)]">
                {adminName}
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
                <Mail className="h-4 w-4" aria-hidden="true" />
                E-mail da sessão
              </dt>
              <dd className="mt-1 break-words text-sm font-semibold text-[var(--color-text-primary)]">
                {adminEmail || "E-mail não encontrado"}
              </dd>
            </div>
          </dl>
        </aside>

        <form
          onSubmit={enviarRecuperacao}
          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:rounded-2xl sm:p-5"
        >
          <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-background)] text-[var(--color-primary)]">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
                Redefinir senha
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Informe o e-mail da conta administrativa.
              </p>
            </div>
          </div>

          <label className="mt-5 flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              E-mail
            </span>

            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--color-text-secondary)]" />

              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@email.com"
                disabled={loading || isReadOnlyVisitor}
                className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] pl-12 pr-4 text-sm text-[var(--color-text-primary)] outline-none transition-colors placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-ring)] disabled:cursor-not-allowed disabled:opacity-70"
              />
            </div>
          </label>

          {message ? (
            <p className="mt-5 rounded-xl border border-[color-mix(in_srgb,var(--color-success)_28%,transparent)] bg-[color-mix(in_srgb,var(--color-success)_10%,transparent)] px-4 py-3 text-sm font-medium text-[var(--color-success)]">
              {message}
            </p>
          ) : null}

          <div className="mt-5 flex flex-col gap-3 border-t border-[var(--color-border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[var(--color-text-secondary)]">
              O link de redefinição será enviado para o e-mail informado.
            </p>

            <button
              type="submit"
              disabled={loading || isReadOnlyVisitor || !isFormValid}
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-dark)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {loading ? "Enviando..." : "Enviar e-mail"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
