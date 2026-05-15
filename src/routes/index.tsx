import { Routes, Route } from "react-router-dom";

import { MainLayout } from "../layout/MainLayout";

import { Login } from "../pages/Login";

import { Dashboard } from "../pages/Dashboard";
import { Clientes } from "../pages/Clientes";
import { Planos } from "../pages/Planos";
import { Assinaturas } from "../pages/Assinaturas";
import { Pagamentos } from "../pages/Pagamentos";
import { Administradores } from "../pages/Administradores";

export default function Rotas() {
  return (
    <Routes>
      {/* LOGIN */}
      <Route path="/" element={<Login />} />

      {/* ROTAS COM LAYOUT */}
      <Route
        path="/dashboard"
        element={
          <MainLayout>
            <Dashboard />
          </MainLayout>
        }
      />

      <Route
        path="/clientes"
        element={
          <MainLayout>
            <Clientes />
          </MainLayout>
        }
      />

      <Route
        path="/planos"
        element={
          <MainLayout>
            <Planos />
          </MainLayout>
        }
      />

      <Route
        path="/assinaturas"
        element={
          <MainLayout>
            <Assinaturas />
          </MainLayout>
        }
      />

      <Route
        path="/pagamentos"
        element={
          <MainLayout>
            <Pagamentos />
          </MainLayout>
        }
      />

      <Route
        path="/administradores"
        element={
          <MainLayout>
            <Administradores />
          </MainLayout>
        }
      />
    </Routes>
  );
}