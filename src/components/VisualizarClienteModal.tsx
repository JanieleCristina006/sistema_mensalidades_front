import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  FilePlus,
  User,
  Phone,
  Mail,
  CreditCard,
} from "lucide-react";

import type {
  AssinaturaCliente,
  ClienteComStatusAssinatura,
} from "../types/clientes";
import { getStatusAssinaturaStyle } from "../utils/statusAssinatura";

import { ModalShell } from "./ui/ModalShell";
import { StatusBadge } from "./ui/StatusBadge";

type VisualizarClienteModalProps = {
  cliente: ClienteComStatusAssinatura;
  onClose: () => void;
  onVisualizarAssinatura?: (assinatura: AssinaturaCliente) => void;
};

/* ---------------- helpers ---------------- */

const formatCPF = (cpf: string) =>
  cpf.replace(/\D/g, "").replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");

const formatPhone = (phone: string) =>
  phone.replace(/\D/g, "").replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");

const formatDate = (date?: string) =>
  date ? new Date(date).toLocaleDateString("pt-BR") : "-";

/* ---------------- component ---------------- */

export const VisualizarClienteModal = ({
  cliente,
  onClose,
  onVisualizarAssinatura,
}: VisualizarClienteModalProps) => {
  return (
    <ModalShell
      title="Detalhes do cliente"
      titleId="visualizar-cliente-title"
      description="Informações e assinaturas vinculadas"
      icon={User}
      onClose={onClose}
    >
      <div className="space-y-4 p-3 sm:space-y-6 sm:p-5">

        {/* DADOS */}
        <div className="grid gap-4 sm:grid-cols-2">
          <ClienteInfo icon={User} label="Nome" value={cliente.nome} />
          <ClienteInfo icon={Mail} label="Email" value={cliente.email} />
          <ClienteInfo icon={CreditCard} label="CPF" value={formatCPF(cliente.cpf)} />
          <ClienteInfo icon={Phone} label="Telefone" value={formatPhone(cliente.telefone)} />
        </div>

        {/* ASSINATURAS */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <FilePlus className="h-4 w-4 text-[var(--color-primary)]" />
            <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
              Assinaturas
            </h3>
          </div>

          {cliente.assinaturas.length > 0 ? (
            <div className="space-y-3">
              {cliente.assinaturas.map((assinatura) => {
                const status = getStatusAssinaturaStyle(assinatura.status);

                return (
                  <button
                    key={assinatura.id}
                    type="button"
                    onClick={() => onVisualizarAssinatura?.(assinatura)}
                    className="group w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] p-3 text-left transition hover:border-[var(--color-primary-soft)] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-ring)] sm:p-4"
                  >
                    <div className="flex items-start justify-between gap-3 sm:gap-4">

                      <div className="flex min-w-0 gap-3 sm:gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)]/20 sm:h-12 sm:w-12">
                          <CheckCircle2 className="h-5 w-5 text-[var(--color-primary)] sm:h-6 sm:w-6" />
                        </div>

                        <div className="min-w-0 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                              {assinatura.plano.nome}
                            </p>

                            <StatusBadge
                              label={status.label}
                              style={{
                                backgroundColor: status.background,
                                color: status.color,
                              }}
                            />
                          </div>

                          <div className="flex flex-col gap-1 text-xs text-[var(--color-text-secondary)]">
                            <span className="flex items-center gap-2">
                              <CalendarDays className="h-3.5 w-3.5" />
                              Início: {formatDate(assinatura.data_inicio)}
                            </span>

                            <span>
                              Vencimento: {formatDate(assinatura.proximo_vencimento)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <ArrowRight className="h-5 w-5 shrink-0 text-[var(--color-text-secondary)] group-hover:text-[var(--color-primary)]" />
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-background)] p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary-soft)]/20">
                <FilePlus className="h-7 w-7 text-[var(--color-primary)]" />
              </div>

              <h4 className="mt-4 text-sm font-semibold text-[var(--color-text-primary)]">
                Nenhuma assinatura encontrada
              </h4>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] p-3 sm:flex-row sm:justify-end sm:p-4">
        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-full items-center justify-center rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-primary)] transition hover:bg-[var(--color-background)] sm:w-auto"
        >
          Fechar
        </button>

      </div>
    </ModalShell>
  );
};


type ClienteInfoProps = {
  icon: any;
  label: string;
  value: string;
};

const ClienteInfo = ({ icon: Icon, label, value }: ClienteInfoProps) => (
  <div className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] p-3 sm:p-4">
    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
      <Icon className="h-3.5 w-3.5" />
      {label}
    </div>

    <p className="mt-2 break-words text-sm font-medium text-[var(--color-text-primary)]">
      {value || "-"}
    </p>
  </div>
);
