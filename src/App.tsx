import { useState } from "react";
import { MainLayout } from "./layout/MainLayout";
import { Administradores } from "./pages/Administradores";
import { Assinaturas } from "./pages/Assinaturas";
import { Clientes } from "./pages/Clientes";
import { Dashboard } from "./pages/Dashboard";
import { Pagamentos } from "./pages/Pagamentos";
import { Planos } from "./pages/Planos";
import type { PageId } from "./types/navigation";

const pages: Record<PageId, React.ReactNode> = {
  dashboard: <Dashboard />,
  clientes: <Clientes />,
  planos: <Planos />,
  assinaturas: <Assinaturas />,
  pagamentos: <Pagamentos />,
  administradores: <Administradores />,
};

export const App = () => {
  const [activePage, setActivePage] = useState<PageId>("dashboard");

  return (
    <MainLayout activePage={activePage} onNavigate={setActivePage}>
      {pages[activePage]}
    </MainLayout>
  );
};
