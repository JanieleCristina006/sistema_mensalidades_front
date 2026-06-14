import { ArrowLeft, Home, SearchX, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { getAuthToken } from "../utils/authToken";

type NotFoundProps = {
  isInsideLayout?: boolean;
};

export const NotFound = ({ isInsideLayout = false }: NotFoundProps) => {
  const navigate = useNavigate();
  const isAuthenticated = Boolean(getAuthToken());
  const homePath = isAuthenticated ? "/dashboard" : "/";
  const homeLabel = isAuthenticated ? "Ir para o dashboard" : "Ir para o login";
  const minHeightClass = isInsideLayout
    ? "min-h-[calc(100dvh-4rem)]"
    : "min-h-dvh";

  return (
    <section
      className={`flex ${minHeightClass} items-center justify-center bg-[var(--color-background)] px-4 py-8 text-[var(--color-text-primary)]`}
    >
      <section className="w-full max-w-xl rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          <SearchX className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="mt-6 text-sm font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
          Erro 404
        </p>

        <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
          Página não encontrada
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[var(--color-text-secondary)] sm:text-base">
          O endereço acessado não existe ou foi movido. Você pode voltar para a
          página anterior ou retornar para uma área segura do sistema.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar
          </button>

          <Link
            to={homePath}
            replace
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-dark)]"
          >
            {isAuthenticated ? (
              <Home className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            )}
            {homeLabel}
          </Link>
        </div>
      </section>
    </section>
  );
};
