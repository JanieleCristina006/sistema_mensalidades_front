import { Routes, Route } from "react-router-dom";

import { MainLayout } from "../layout/MainLayout";

import { Login } from "../pages/Login";
import { RedefinirSenha } from "../pages/RedefinirSenha";
import { RecuperarSenha } from "../pages/RecuperarSenha";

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
      <Route path="/recuperar-senha" element={<RecuperarSenha />} />
      <Route path="/redefinir-senha" element={<RedefinirSenha />} />
      <Route path="/redefinir-senha/:token" element={<RedefinirSenha />} />
      <Route path="/reset-password" element={<RedefinirSenha />} />
      <Route path="/reset-password/:token" element={<RedefinirSenha />} />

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
