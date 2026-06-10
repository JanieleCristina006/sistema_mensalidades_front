import { useState, type FormEvent } from "react";
import { ArrowLeft, Mail, Send, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import background from "../assets/background.jpg";
import { recuperarSenhaSchema } from "../schemas/formSchemas";

const API_URL =
  "https://sistemamensalidades.vps8317.panel.icontainer.cloud";

const successMessage =
  "Se o email existir em nossa base, enviaremos as instruções de recuperação.";

export const RecuperarSenha = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const isFormValid = recuperarSenhaSchema.safeParse({ email }).success;

  const enviarRecuperacao = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) return;

    if (!isFormValid) return;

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
        throw new Error("Erro ao solicitar recuperação de senha.");
      }

      setMessage(successMessage);
      toast.success(successMessage);
    } catch (error) {
      console.error("Erro:", error);
      toast.error("Não foi possível enviar o email de recuperação.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative flex h-dvh overflow-hidden bg-(--color-background)">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-10%] top-[-10%] h-72 w-72 rounded-full bg-(--color-primary)/10 blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-10%] h-96 w-96 rounded-full bg-(--color-info)/10 blur-3xl" />
      </div>

      <div className="relative hidden min-h-0 flex-1 overflow-hidden lg:flex">
        <img
          src={background}
          alt="Background"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-linear-to-br from-(--color-sidebar-start)/95 via-(--color-sidebar-start)/80 to-(--color-primary)/70" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(20,184,166,0.18),transparent_35%)]" />

        <div className="relative z-10 flex min-h-0 flex-1 flex-col justify-between p-8 xl:p-12">
          <div>
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl border border-white/10 bg-white/10 backdrop-blur-xl">
              <ShieldCheck className="h-8 w-8 text-white" />
            </div>

            <h1 className="mt-8 max-w-xl text-4xl font-extrabold leading-tight text-white xl:mt-10 xl:text-5xl">
              Recupere o acesso ao painel administrativo
            </h1>

            <p className="mt-4 max-w-md text-base leading-7 text-slate-200 xl:mt-6 xl:text-lg">
              Informe seu email para receber as instruções de redefinição da
              senha.
            </p>
          </div>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-5 py-4 sm:px-6 sm:py-6 lg:px-12 lg:py-8 xl:px-16">
        <div className="w-full max-w-md">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-(--color-text-secondary) transition-colors hover:text-(--color-primary)"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar para login
          </button>

          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-(--color-primary) sm:text-sm sm:tracking-[0.2em]">
              Recuperar senha
            </span>

            <h2 className="mt-2 text-3xl font-extrabold leading-tight text-(--color-text-primary) sm:mt-3 sm:text-4xl lg:mt-4 lg:text-5xl">
              Esqueceu sua senha?
            </h2>

            <p className="mt-2 text-sm leading-6 text-(--color-text-secondary) sm:mt-3 sm:text-base sm:leading-7 lg:mt-4">
              Digite o email da sua conta administrativa para solicitar a
              recuperação.
            </p>
          </div>

          <form
            onSubmit={enviarRecuperacao}
            className="mt-7 space-y-5 lg:mt-10 lg:space-y-6"
          >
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
                  disabled={loading}
                  className="h-12 w-full rounded-xl border border-(--color-border) bg-(--color-surface) pl-12 pr-4 text-(--color-text-primary) outline-none transition-all placeholder:text-(--color-text-secondary) focus:border-(--color-primary) focus:ring-4 focus:ring-(--color-ring) disabled:cursor-not-allowed disabled:opacity-70 sm:h-14 sm:rounded-2xl"
                />
              </div>
            </div>

            {message ? (
              <p className="rounded-xl border border-[color-mix(in_srgb,var(--color-success)_28%,transparent)] bg-[color-mix(in_srgb,var(--color-success)_10%,transparent)] px-4 py-3 text-sm font-medium text-(--color-success)">
                {message}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading || !isFormValid}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-(--color-primary) text-sm font-bold text-white shadow-(--color-ring) transition-all hover:-translate-y-px hover:bg-(--color-primary-dark) active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 sm:h-14 sm:rounded-2xl"
            >
              <Send className="h-5 w-5" aria-hidden="true" />
              {loading ? "Enviando..." : "Enviar email de recuperação"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
