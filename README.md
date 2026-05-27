# Mensalidades

Painel administrativo para gerenciamento de mensalidades, clientes, planos,
assinaturas, pagamentos e administradores. O projeto foi construido com React,
TypeScript, Vite e Tailwind CSS.

## Visao Geral

O sistema centraliza a operacao de cobrancas recorrentes em uma interface web.
Ele permite acompanhar metricas no dashboard, consultar registros, filtrar
listas, cadastrar novos itens, editar dados e executar acoes administrativas
relacionadas a clientes, planos, assinaturas e pagamentos.

## Funcionalidades

- Login de administradores e acesso como visitante.
- Recuperacao e redefinicao de senha.
- Dashboard com indicadores de clientes, assinaturas, pagamentos e receita.
- Grafico de receita mensal com ApexCharts.
- Cadastro, edicao, visualizacao, filtros e paginacao de clientes.
- Cadastro, edicao, visualizacao e alteracao de status de planos.
- Gestao de assinaturas e confirmacao de pagamentos.
- Listagem e acompanhamento de pagamentos por status.
- Gestao de administradores.
- Tema claro/escuro com persistencia no navegador.
- Notificacoes com React Toastify.

## Tecnologias

- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- React Router DOM
- React Hook Form
- Zod
- ApexCharts / React ApexCharts
- Lucide React
- React Toastify

## Requisitos

- Node.js em uma versao LTS recente
- npm

## Como Executar

Instale as dependencias:

```bash
npm install
```

Inicie o ambiente de desenvolvimento:

```bash
npm run dev
```

Depois, acesse a URL exibida pelo Vite no terminal, normalmente:

```text
http://localhost:5173
```

## Scripts Disponiveis

```bash
npm run dev
```

Executa o projeto em modo de desenvolvimento com hot reload.

```bash
npm run build
```

Compila o TypeScript e gera a versao de producao na pasta `dist`.

```bash
npm run preview
```

Serve localmente a build de producao gerada pelo Vite.

```bash
npm run lint
```

Executa o ESLint no projeto.

## Rotas

| Rota | Descricao |
| --- | --- |
| `/` | Login |
| `/recuperar-senha` | Recuperacao de senha |
| `/redefinir-senha` | Redefinicao de senha |
| `/dashboard` | Indicadores e grafico de receita |
| `/clientes` | Gestao de clientes |
| `/planos` | Gestao de planos |
| `/assinaturas` | Gestao de assinaturas |
| `/pagamentos` | Gestao de pagamentos |
| `/administradores` | Gestao de administradores |

## Estrutura do Projeto

```text
src/
  assets/        Imagens e arquivos estaticos usados pela interface
  components/    Componentes reutilizaveis, modais, tabelas e elementos de UI
  context/       Contextos globais, como tema claro/escuro
  data/          Dados auxiliares locais
  hooks/         Hooks reutilizaveis
  layout/        Layout principal da area autenticada
  pages/         Paginas da aplicacao
  routes/        Configuracao de rotas
  schemas/       Validacoes com Zod
  types/         Tipagens compartilhadas
  utils/         Utilitarios de status, formatacao e autenticacao
```

## API

O frontend consome a API:

```text
https://sistemamensalidades.vps8317.panel.icontainer.cloud
```

Os tokens de autenticacao sao armazenados em `sessionStorage` e `localStorage`
pelas funcoes de `src/utils/authToken.ts`. As chamadas protegidas enviam o
token no header `Authorization: Bearer <token>`.

## Build

Para gerar os arquivos finais:

```bash
npm run build
```

A saida sera criada em:

```text
dist/
```
