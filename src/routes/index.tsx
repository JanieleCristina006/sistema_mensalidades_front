import { lazy, Suspense, type ReactNode } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import { Spinner } from "../components/Spnnier";
import { MainLayout } from "../layout/MainLayout";
import { getAuthToken } from "../utils/authToken";

const Login = lazy(() =>
  import("../pages/Login").then((module) => ({ default: module.Login })),
);
const RedefinirSenha = lazy(() =>
  import("../pages/RedefinirSenha").then((module) => ({
    default: module.RedefinirSenha,
  })),
);
const RecuperarSenha = lazy(() =>
  import("../pages/RecuperarSenha").then((module) => ({
    default: module.RecuperarSenha,
  })),
);
const Dashboard = lazy(() =>
  import("../pages/Dashboard").then((module) => ({
    default: module.Dashboard,
  })),
);
const Clientes = lazy(() =>
  import("../features/clientes/pages/Clientes").then((module) => ({
    default: module.Clientes,
  })),
);
const Planos = lazy(() =>
  import("../pages/Planos").then((module) => ({ default: module.Planos })),
);
const Assinaturas = lazy(() =>
  import("../features/assinaturas/pages/Assinaturas").then((module) => ({
    default: module.Assinaturas,
  })),
);
const Pagamentos = lazy(() =>
  import("../pages/Pagamentos").then((module) => ({
    default: module.Pagamentos,
  })),
);
const Administradores = lazy(() =>
  import("../pages/Administradores").then((module) => ({
    default: module.Administradores,
  })),
);
const MinhaConta = lazy(() =>
  import("../pages/MinhaConta").then((module) => ({
    default: module.MinhaConta,
  })),
);
const NotFound = lazy(() =>
  import("../pages/NotFound").then((module) => ({
    default: module.NotFound,
  })),
);

type RouteGuardProps = {
  children: ReactNode;
};

const RequireAuth = ({ children }: RouteGuardProps) => {
  const location = useLocation();

  if (!getAuthToken()) {
    return <Navigate to="/" replace state={{ from: location.pathname }} />;
  }

  return children;
};

const RedirectAuthenticated = ({ children }: RouteGuardProps) => {
  if (getAuthToken()) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const RouteFallback = () => (
  <div className="flex min-h-[60vh] items-center justify-center bg-(--color-background)">
    <Spinner />
  </div>
);

const SuspendedPage = ({ children }: RouteGuardProps) => (
  <Suspense fallback={<RouteFallback />}>{children}</Suspense>
);

const PublicPage = ({ children }: RouteGuardProps) => (
  <RedirectAuthenticated>
    <SuspendedPage>{children}</SuspendedPage>
  </RedirectAuthenticated>
);

const ProtectedPage = ({ children }: RouteGuardProps) => {
  return (
    <RequireAuth>
      <MainLayout>
        <SuspendedPage>{children}</SuspendedPage>
      </MainLayout>
    </RequireAuth>
  );
};

const NotFoundRoute = () => {
  const isAuthenticated = Boolean(getAuthToken());
  const page = (
    <SuspendedPage>
      <NotFound isInsideLayout={isAuthenticated} />
    </SuspendedPage>
  );

  if (isAuthenticated) {
    return <MainLayout>{page}</MainLayout>;
  }

  return page;
};

export default function Rotas() {
  return (
    <Routes>
      {/* LOGIN */}
      <Route
        path="/"
        element={
          <PublicPage>
            <Login />
          </PublicPage>
        }
      />
      <Route
        path="/recuperar-senha"
        element={
          <SuspendedPage>
            <RecuperarSenha />
          </SuspendedPage>
        }
      />
      <Route
        path="/redefinir-senha"
        element={
          <SuspendedPage>
            <RedefinirSenha />
          </SuspendedPage>
        }
      />
      <Route
        path="/redefinir-senha/:token"
        element={
          <SuspendedPage>
            <RedefinirSenha />
          </SuspendedPage>
        }
      />
      <Route
        path="/reset-password"
        element={
          <SuspendedPage>
            <RedefinirSenha />
          </SuspendedPage>
        }
      />
      <Route
        path="/reset-password/:token"
        element={
          <SuspendedPage>
            <RedefinirSenha />
          </SuspendedPage>
        }
      />

      {/* ROTAS COM LAYOUT */}
      <Route
        path="/dashboard"
        element={
          <ProtectedPage>
            <Dashboard />
          </ProtectedPage>
        }
      />

      <Route
        path="/clientes"
        element={
          <ProtectedPage>
            <Clientes />
          </ProtectedPage>
        }
      />

      <Route
        path="/planos"
        element={
          <ProtectedPage>
            <Planos />
          </ProtectedPage>
        }
      />

      <Route
        path="/assinaturas"
        element={
          <ProtectedPage>
            <Assinaturas />
          </ProtectedPage>
        }
      />

      <Route
        path="/pagamentos"
        element={
          <ProtectedPage>
            <Pagamentos />
          </ProtectedPage>
        }
      />

      <Route
        path="/administradores"
        element={
          <ProtectedPage>
            <Administradores />
          </ProtectedPage>
        }
      />

      <Route
        path="/minha-conta"
        element={
          <ProtectedPage>
            <MinhaConta />
          </ProtectedPage>
        }
      />

      <Route path="/404" element={<NotFoundRoute />} />
      <Route path="*" element={<NotFoundRoute />} />
    </Routes>
  );
}
