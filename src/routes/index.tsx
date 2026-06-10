import { Routes, Route } from "react-router-dom";

import { MainLayout } from "../layout/MainLayout";

import { Login } from "../pages/Login";
import { RedefinirSenha } from "../pages/RedefinirSenha";
import { RecuperarSenha } from "../pages/RecuperarSenha";

import { Dashboard } from "../pages/Dashboard";
import { Clientes } from "../features/clientes/pages/Clientes";
import { Planos } from "../pages/Planos";
import { Assinaturas } from "../features/assinaturas/pages/Assinaturas";
import { Pagamentos } from "../pages/Pagamentos";
import { Administradores } from "../pages/Administradores";
import { MinhaConta } from "../pages/MinhaConta";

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

      <Route
        path="/minha-conta"
        element={
          <MainLayout>
            <MinhaConta />
          </MainLayout>
        }
      />
    </Routes>
  );
}
