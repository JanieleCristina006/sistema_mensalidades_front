import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { administradoresMock } from "../data/administradores";
import { AdministradorTableRow } from "../components/tables/AdministradorTableRow";
import { ListPanel } from "../components/ui/ListPanel";
import { PaginatedFooter } from "../components/ui/PaginatedFooter";
import { PrimaryButton } from "../components/ui/PrimaryButton";
import { SearchInput } from "../components/ui/SearchInput";
import { TableEmptyRow } from "../components/ui/TableEmptyRow";
import { usePagination } from "../hooks/usePagination";
import { useRowActionMenu } from "../hooks/useRowActionMenu";

export const Administradores = () => {
  const [administradores] = useState(administradoresMock);
  const [busca, setBusca] = useState("");
  const { closeMenu, openId, toggleMenu } = useRowActionMenu<number>();

  const administradoresFiltrados = useMemo(() => {
    const termo = busca.toLowerCase();

    return administradores.filter(
      (admin) =>
        admin.nome.toLowerCase().includes(termo) ||
        admin.email.toLowerCase().includes(termo),
    );
  }, [administradores, busca]);

  const {
    itensPaginados: administradoresPaginados,
    paginaAtual,
    primeiroItem,
    setPaginaAtual,
    totalPaginas,
    ultimoItem,
  } = usePagination(administradoresFiltrados);

  useEffect(() => {
    setPaginaAtual(1);
    closeMenu();
  }, [busca, closeMenu, setPaginaAtual]);

  return (
    <ListPanel
      ariaLabel="Administradores"
      title="Lista de administradores"
      description="Gerencie acessos e administradores do sistema."
      toolbar={
        <>
          <SearchInput
            placeholder="Buscar administrador..."
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
          />

          <PrimaryButton icon={Plus}>Novo administrador</PrimaryButton>
        </>
      }
      footer={
        <PaginatedFooter
          itemLabel="administradores"
          paginaAtual={paginaAtual}
          primeiroItem={primeiroItem}
          setPaginaAtual={setPaginaAtual}
          totalItens={administradoresFiltrados.length}
          totalPaginas={totalPaginas}
          ultimoItem={ultimoItem}
          onPageChange={closeMenu}
        />
      }
    >
      <div>
        <table className="w-full table-fixed text-left">
          <thead className="bg-[var(--color-background)] text-xs uppercase tracking-wide text-[var(--color-text-secondary)]">
            <tr>
              <th className="px-4 py-3 font-semibold">
                Administrador
              </th>
              <th className="hidden px-4 py-3 font-semibold md:table-cell">
                Email
              </th>
              <th className="hidden px-4 py-3 font-semibold lg:table-cell">
                Criado em
              </th>
              <th className="px-4 py-3 text-right font-semibold">
                Acoes
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--color-border)]">
            {administradoresPaginados.map((admin) => (
              <AdministradorTableRow
                key={admin.id}
                admin={admin}
                isMenuOpen={openId === admin.id}
                onToggleMenu={() => toggleMenu(admin.id)}
                onCloseMenu={closeMenu}
              />
            ))}

            {administradoresFiltrados.length === 0 && (
              <TableEmptyRow
                colSpan={4}
                message="Nenhum administrador encontrado."
              />
            )}
          </tbody>
        </table>
      </div>
    </ListPanel>
  );
};
