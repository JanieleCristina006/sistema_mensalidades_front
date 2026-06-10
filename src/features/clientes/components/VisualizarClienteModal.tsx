import { useMemo, useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Download,
  FilePlus,
  Mail,
  Phone,
  ReceiptText,
  User,
} from "lucide-react";

import type {
  AssinaturaCliente,
  ClienteComStatusAssinatura,
  PagamentoCliente,
} from "../types/clientes";
import { formatarDataPlano, formatarPrecoPlano } from "../../../utils/planoFormatters";
import { getStatusAssinaturaStyle } from "../../assinaturas/utils/statusAssinatura";
import {
  metodoPagamentoLabel,
  pagamentoStatusStyle,
} from "../../../utils/statusPagamento";

import { ModalShell } from "../../../components/ui/ModalShell";
import { StatusBadge } from "../../../components/ui/StatusBadge";

type VisualizarClienteModalProps = {
  cliente: ClienteComStatusAssinatura;
  onClose: () => void;
  onVisualizarAssinatura?: (assinatura: AssinaturaCliente) => void;
};

type AbaCliente = "dados" | "historico";

type PagamentoHistorico = PagamentoCliente & {
  assinaturaId: number;
  planoNome: string;
};

type PdfFont = "regular" | "bold";

const encoder = new TextEncoder();
const pageWidth = 595;
const pageHeight = 842;
const marginX = 50;
const topY = 796;
const bottomY = 56;

const cp1252Special: Record<number, number> = {
  0x0152: 0x8c,
  0x0153: 0x9c,
  0x0160: 0x8a,
  0x0161: 0x9a,
  0x0178: 0x9f,
  0x017d: 0x8e,
  0x017e: 0x9e,
  0x0192: 0x83,
  0x02c6: 0x88,
  0x02dc: 0x98,
  0x2013: 0x96,
  0x2014: 0x97,
  0x2018: 0x91,
  0x2019: 0x92,
  0x201a: 0x82,
  0x201c: 0x93,
  0x201d: 0x94,
  0x201e: 0x84,
  0x2020: 0x86,
  0x2021: 0x87,
  0x2022: 0x95,
  0x2026: 0x85,
  0x2030: 0x89,
  0x2039: 0x8b,
  0x203a: 0x9b,
  0x20ac: 0x80,
  0x2122: 0x99,
};

const normalizarNomeArquivo = (nome: string) =>
  nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase() || "cliente";

const formatCPF = (cpf: string) => {
  const numeros = cpf.replace(/\D/g, "");

  if (numeros.length !== 11) {
    return cpf.trim() || "-";
  }

  return numeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
};

const formatPhone = (phone: string) => {
  const numeros = phone.replace(/\D/g, "");

  if (numeros.length !== 11) {
    return phone.trim() || "-";
  }

  return numeros.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
};

const formatDate = (date?: string | null) => {
  if (!date) {
    return "-";
  }

  const data = new Date(date);

  if (Number.isNaN(data.getTime())) {
    return "-";
  }

  return data.toLocaleDateString("pt-BR");
};

const formatDateTime = (date?: string | null) =>
  date ? formatarDataPlano(date) : "-";

const formatReferencia = (pagamento: PagamentoCliente) => {
  const mes = Number(pagamento.referencia_mes);
  const ano = Number(pagamento.referencia_ano);

  if (!Number.isFinite(mes) || !Number.isFinite(ano)) {
    return "-";
  }

  return `${String(mes).padStart(2, "0")}/${ano}`;
};

const getReferenciaPeso = (pagamento: PagamentoCliente) => {
  const mes = Number(pagamento.referencia_mes);
  const ano = Number(pagamento.referencia_ano);

  if (!Number.isFinite(mes) || !Number.isFinite(ano)) {
    return 0;
  }

  return ano * 100 + mes;
};

const getDataPeso = (pagamento: PagamentoCliente) => {
  const data = pagamento.pago_em ?? pagamento.data_pagamento ?? pagamento.criado_em;

  if (!data) {
    return 0;
  }

  const timestamp = new Date(data).getTime();

  return Number.isNaN(timestamp) ? 0 : timestamp;
};

const getClienteStatus = (status: ClienteComStatusAssinatura["status"]) =>
  status === "ACTIVE"
    ? {
        label: "Ativo",
        style: {
          backgroundColor:
            "color-mix(in srgb, var(--color-success) 12%, transparent)",
          color: "var(--color-success)",
        },
      }
    : {
        label: "Inativo",
        style: {
          backgroundColor:
            "color-mix(in srgb, var(--color-error) 12%, transparent)",
          color: "var(--color-error)",
        },
      };

const getPagamentoStatus = (status: PagamentoCliente["status"]) => {
  const statusNormalizado = String(
    status,
  ).toUpperCase() as keyof typeof pagamentoStatusStyle;

  return pagamentoStatusStyle[statusNormalizado] ?? pagamentoStatusStyle.PENDING;
};

const getMetodoPagamento = (metodo: PagamentoCliente["metodo"]) => {
  if (!metodo) {
    return "-";
  }

  const metodoNormalizado = String(
    metodo,
  ).toUpperCase() as keyof typeof metodoPagamentoLabel;

  return metodoPagamentoLabel[metodoNormalizado] ?? String(metodo);
};

const bytes = (value: string) => encoder.encode(value);

const concatBytes = (chunks: Uint8Array[]) => {
  const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const output = new Uint8Array(totalLength);
  let offset = 0;

  chunks.forEach((chunk) => {
    output.set(chunk, offset);
    offset += chunk.length;
  });

  return output;
};

const encodeWinAnsi = (value: string) => {
  const encoded: number[] = [];

  for (const character of value.replace(/\s+/g, " ").trim()) {
    const code = character.codePointAt(0) ?? 63;

    if (code <= 0x7f || (code >= 0xa0 && code <= 0xff)) {
      encoded.push(code);
      continue;
    }

    encoded.push(cp1252Special[code] ?? 63);
  }

  return encoded;
};

const pdfLiteral = (value: string) => {
  const encoded = encodeWinAnsi(value);
  const output: number[] = [40];

  encoded.forEach((byte) => {
    if (byte === 40 || byte === 41 || byte === 92) {
      output.push(92, byte);
      return;
    }

    output.push(byte);
  });

  output.push(41);

  return new Uint8Array(output);
};

const drawTextCommand = (
  text: string,
  x: number,
  y: number,
  size: number,
  font: PdfFont,
) =>
  concatBytes([
    bytes(`BT\n/${font === "bold" ? "F2" : "F1"} ${size} Tf\n${x} ${y} Td\n`),
    pdfLiteral(text),
    bytes(" Tj\nET\n"),
  ]);

const drawLineCommand = (y: number) =>
  bytes(
    `0.78 0.82 0.88 RG\n0.5 w\n${marginX} ${y} m ${
      pageWidth - marginX
    } ${y} l S\n0 0 0 RG\n`,
  );

const wrapText = (text: string, maxChars: number) => {
  const normalizedText = text.trim() || "-";
  const words = normalizedText.split(/\s+/);
  const lines: string[] = [];
  let currentLine = "";

  words.forEach((word) => {
    if (!currentLine) {
      currentLine = word;
      return;
    }

    if (`${currentLine} ${word}`.length <= maxChars) {
      currentLine = `${currentLine} ${word}`;
      return;
    }

    lines.push(currentLine);
    currentLine = word;
  });

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
};

const criarPdfHistorico = (
  cliente: ClienteComStatusAssinatura,
  pagamentos: PagamentoHistorico[],
) => {
  const pages: Uint8Array[][] = [[]];
  let pageIndex = 0;
  let y = topY;

  const newPage = () => {
    pages.push([]);
    pageIndex += 1;
    y = topY;
  };

  const addText = (
    text: string,
    options: {
      font?: PdfFont;
      size?: number;
      spacing?: number;
      x?: number;
    } = {},
  ) => {
    const font = options.font ?? "regular";
    const size = options.size ?? 9;
    const x = options.x ?? marginX;
    const spacing = options.spacing ?? size + 5;
    const maxChars = Math.max(18, Math.floor((pageWidth - marginX - x) / (size * 0.48)));

    wrapText(text, maxChars).forEach((line) => {
      if (y < bottomY) {
        newPage();
      }

      pages[pageIndex].push(drawTextCommand(line, x, y, size, font));
      y -= spacing;
    });
  };

  const addSeparator = () => {
    if (y < bottomY + 16) {
      newPage();
    }

    pages[pageIndex].push(drawLineCommand(y));
    y -= 14;
  };

  addText("Histórico de pagamentos", {
    font: "bold",
    size: 17,
    spacing: 24,
  });
  addText(`Cliente: ${cliente.nome}`, { font: "bold", size: 10 });
  addText(`CPF: ${formatCPF(cliente.cpf)}`, { size: 10 });
  addText(`Gerado em: ${formatarDataPlano(new Date().toISOString())}`, {
    size: 9,
  });
  addSeparator();

  if (pagamentos.length === 0) {
    addText("Nenhum pagamento encontrado.", { size: 10 });
  }

  pagamentos.forEach((pagamento) => {
    if (y < bottomY + 92) {
      newPage();
    }

    const status = getPagamentoStatus(pagamento.status);
    const dataPagamento =
      pagamento.pago_em ?? pagamento.data_pagamento ?? null;
    const observacao = pagamento.obs?.trim();

    addText(
      `${pagamento.planoNome} - ${formatarPrecoPlano(String(pagamento.valor))}`,
      { font: "bold", size: 11, spacing: 16 },
    );
    addText(
      `Referência ${formatReferencia(pagamento)} | Assinatura #${
        pagamento.assinaturaId
      } | Status: ${status.label}`,
      { size: 9, spacing: 13 },
    );
    addText(
      `Método: ${getMetodoPagamento(pagamento.metodo)} | Pago em: ${formatDateTime(
        dataPagamento,
      )}`,
      { size: 9, spacing: 13 },
    );
    addText(`Criado em: ${formatDateTime(pagamento.criado_em)}`, {
      size: 9,
      spacing: 13,
    });

    if (observacao) {
      addText(`Observação: ${observacao}`, { size: 9, spacing: 13 });
    }

    addSeparator();
  });

  pages.forEach((page, index) => {
    page.push(
      drawTextCommand(
        `Página ${index + 1} de ${pages.length}`,
        pageWidth - 116,
        30,
        8,
        "regular",
      ),
    );
  });

  const maxObjectId = 4 + pages.length * 2;
  const pageObjectIds = pages.map((_, index) => 5 + index * 2);
  const contentObjectIds = pages.map((_, index) => 6 + index * 2);
  const objects: { id: number; content: Uint8Array }[] = [
    {
      id: 1,
      content: bytes("<< /Type /Catalog /Pages 2 0 R >>"),
    },
    {
      id: 2,
      content: bytes(
        `<< /Type /Pages /Kids [${pageObjectIds
          .map((id) => `${id} 0 R`)
          .join(" ")}] /Count ${pages.length} >>`,
      ),
    },
    {
      id: 3,
      content: bytes(
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
      ),
    },
    {
      id: 4,
      content: bytes(
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
      ),
    },
  ];

  pages.forEach((page, index) => {
    const pageObjectId = pageObjectIds[index];
    const contentObjectId = contentObjectIds[index];
    const stream = concatBytes(page);

    objects.push({
      id: pageObjectId,
      content: bytes(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjectId} 0 R >>`,
      ),
    });
    objects.push({
      id: contentObjectId,
      content: concatBytes([
        bytes(`<< /Length ${stream.length} >>\nstream\n`),
        stream,
        bytes("\nendstream"),
      ]),
    });
  });

  const chunks: Uint8Array[] = [bytes("%PDF-1.4\n")];
  const offsets = new Array<number>(maxObjectId + 1).fill(0);
  let currentOffset = chunks[0].length;

  objects
    .sort((objectA, objectB) => objectA.id - objectB.id)
    .forEach((object) => {
      const header = bytes(`${object.id} 0 obj\n`);
      const footer = bytes("\nendobj\n");

      offsets[object.id] = currentOffset;
      chunks.push(header, object.content, footer);
      currentOffset += header.length + object.content.length + footer.length;
    });

  const xrefOffset = currentOffset;
  const xrefEntries = offsets
    .slice(1)
    .map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`)
    .join("");

  chunks.push(
    bytes(
      `xref\n0 ${maxObjectId + 1}\n0000000000 65535 f \n${xrefEntries}trailer\n<< /Size ${
        maxObjectId + 1
      } /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`,
    ),
  );

  const pdfBytes = concatBytes(chunks);
  const pdfBuffer = new ArrayBuffer(pdfBytes.byteLength);

  new Uint8Array(pdfBuffer).set(pdfBytes);

  return new Blob([pdfBuffer], {
    type: "application/pdf",
  });
};

export const VisualizarClienteModal = ({
  cliente,
  onClose,
  onVisualizarAssinatura,
}: VisualizarClienteModalProps) => {
  const [abaAtiva, setAbaAtiva] = useState<AbaCliente>("dados");
  const clienteStatus = getClienteStatus(cliente.status);

  const pagamentosHistorico = useMemo<PagamentoHistorico[]>(
    () =>
      cliente.assinaturas
        .flatMap((assinatura) =>
          (assinatura.pagamentos ?? []).map((pagamento) => ({
            ...pagamento,
            assinaturaId: assinatura.id,
            planoNome: assinatura.plano.nome,
          })),
        )
        .sort((pagamentoA, pagamentoB) => {
          const referenciaDiff =
            getReferenciaPeso(pagamentoB) - getReferenciaPeso(pagamentoA);

          if (referenciaDiff !== 0) {
            return referenciaDiff;
          }

          return getDataPeso(pagamentoB) - getDataPeso(pagamentoA);
        }),
    [cliente.assinaturas],
  );

  const baixarHistorico = () => {
    if (pagamentosHistorico.length === 0) {
      return;
    }

    const pdf = criarPdfHistorico(cliente, pagamentosHistorico);
    const url = URL.createObjectURL(pdf);
    const link = document.createElement("a");

    link.href = url;
    link.download = `historico-pagamentos-${normalizarNomeArquivo(
      cliente.nome,
    )}.pdf`;

    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <ModalShell
      title="Detalhes do cliente"
      titleId="visualizar-cliente-title"
      description="Informações, assinaturas e pagamentos"
      icon={User}
      onClose={onClose}
    >
      <div className="space-y-5 p-3 sm:space-y-6 sm:p-5">
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-1">
          <TabButton
            active={abaAtiva === "dados"}
            onClick={() => setAbaAtiva("dados")}
          >
            Dados
          </TabButton>

          <TabButton
            active={abaAtiva === "historico"}
            onClick={() => setAbaAtiva("historico")}
          >
            Histórico
          </TabButton>
        </div>

        {abaAtiva === "dados" ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <ClienteInfo icon={User} label="Cliente" value={cliente.nome} />
              <ClienteInfo icon={Mail} label="Email" value={cliente.email} />
              <ClienteInfo
                icon={CreditCard}
                label="CPF"
                value={formatCPF(cliente.cpf)}
              />
              <ClienteInfo
                icon={Phone}
                label="Telefone"
                value={formatPhone(cliente.telefone)}
              />
              <ClienteInfo icon={CheckCircle2} label="Status">
                <StatusBadge
                  label={clienteStatus.label}
                  style={clienteStatus.style}
                />
              </ClienteInfo>
            </div>

            <section className="space-y-4">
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
                    const assinaturaCancelada =
                      assinatura.status === "CANCELLED";
                    const proximoVencimento = assinaturaCancelada
                      ? "-"
                      : formatDate(assinatura.proximo_vencimento);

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

                                <span>Vencimento: {proximoVencimento}</span>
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
                <EmptyState
                  icon={FilePlus}
                  title="Nenhuma assinatura encontrada"
                />
              )}
            </section>
          </>
        ) : (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ReceiptText className="h-4 w-4 text-[var(--color-primary)]" />
                <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
                  Histórico de pagamentos
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--color-background)] px-3 py-1 text-xs font-semibold text-[var(--color-text-secondary)]">
                  {pagamentosHistorico.length} registro
                  {pagamentosHistorico.length === 1 ? "" : "s"}
                </span>

                <button
                  type="button"
                  onClick={baixarHistorico}
                  disabled={pagamentosHistorico.length === 0}
                  className="flex h-8 items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-text-primary)] transition hover:bg-[var(--color-background)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Baixar PDF
                </button>
              </div>
            </div>

            {pagamentosHistorico.length > 0 ? (
              <div className="max-h-[28rem] overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)]">
                {pagamentosHistorico.map((pagamento) => {
                  const status = getPagamentoStatus(pagamento.status);
                  const observacao = pagamento.obs?.trim();
                  const dataPagamento =
                    pagamento.pago_em ?? pagamento.data_pagamento ?? null;

                  return (
                    <article
                      key={`${pagamento.assinaturaId}-${pagamento.id}`}
                      className="border-b border-[var(--color-border)] p-3 last:border-b-0 sm:p-4"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                              {pagamento.planoNome}
                            </p>

                            <StatusBadge
                              label={status.label}
                              style={status.style}
                            />
                          </div>

                          <p className="mt-1 text-xs font-medium text-[var(--color-text-secondary)]">
                            Referência {formatReferencia(pagamento)} |
                            Assinatura #{pagamento.assinaturaId}
                          </p>
                        </div>

                        <p className="shrink-0 text-sm font-bold text-[var(--color-text-primary)]">
                          {formatarPrecoPlano(String(pagamento.valor))}
                        </p>
                      </div>

                      <dl className="mt-3 grid gap-2 sm:grid-cols-3">
                        <PagamentoMeta
                          label="Método"
                          value={getMetodoPagamento(pagamento.metodo)}
                        />
                        <PagamentoMeta
                          label="Pago em"
                          value={formatDateTime(dataPagamento)}
                        />
                        <PagamentoMeta
                          label="Criado em"
                          value={formatDateTime(pagamento.criado_em)}
                        />

                        {observacao && (
                          <PagamentoMeta
                            className="sm:col-span-3"
                            label="Observação"
                            value={observacao}
                          />
                        )}
                      </dl>
                    </article>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={ReceiptText}
                title="Nenhum pagamento encontrado"
              />
            )}
          </section>
        )}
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

type TabButtonProps = {
  active: boolean;
  children: ReactNode;
  onClick: () => void;
};

const TabButton = ({
  active,
  children,
  onClick,
}: TabButtonProps) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`h-9 rounded-lg text-sm font-semibold transition ${
      active
        ? "bg-[var(--color-surface)] text-[var(--color-primary)] shadow-sm"
        : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
    }`}
  >
    {children}
  </button>
);

type ClienteInfoProps = {
  children?: ReactNode;
  icon: LucideIcon;
  label: string;
  value?: string;
};

const ClienteInfo = ({
  children,
  icon: Icon,
  label,
  value,
}: ClienteInfoProps) => (
  <div className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] p-3 sm:p-4">
    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
      <Icon className="h-3.5 w-3.5" />
      {label}
    </div>

    <p className="mt-2 break-words text-sm font-medium text-[var(--color-text-primary)]">
      {children ?? (value || "-")}
    </p>
  </div>
);

type PagamentoMetaProps = {
  className?: string;
  label: string;
  value: string;
};

const PagamentoMeta = ({
  className = "",
  label,
  value,
}: PagamentoMetaProps) => (
  <div className={`min-w-0 rounded-xl bg-[var(--color-surface)] p-3 ${className}`}>
    <dt className="text-[0.6875rem] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
      {label}
    </dt>
    <dd className="mt-1 break-words text-xs font-semibold text-[var(--color-text-primary)]">
      {value || "-"}
    </dd>
  </div>
);

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
};

const EmptyState = ({
  icon: Icon,
  title,
}: EmptyStateProps) => (
  <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-background)] p-8 text-center">
    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary-soft)]/20">
      <Icon className="h-7 w-7 text-[var(--color-primary)]" />
    </div>

    <h4 className="mt-4 text-sm font-semibold text-[var(--color-text-primary)]">
      {title}
    </h4>
  </div>
);
