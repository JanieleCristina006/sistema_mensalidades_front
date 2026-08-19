# Mensalidades

Painel administrativo para gerenciamento de mensalidades, clientes, planos, assinaturas, pagamentos e administradores. O projeto foi construído com React, TypeScript, Vite e Tailwind CSS.

O sistema também conta com modo visitante para demonstração pública. Nesse modo, a pessoa pode navegar pelas telas e visualizar os dados, mas a interface bloqueia ações de criação, edição, exclusão, alteração de status e confirmação de pagamentos.

## Visão Geral

O sistema centraliza a operação de cobranças recorrentes em uma interface web. Ele permite acompanhar métricas no dashboard, consultar registros, filtrar listas, cadastrar novos itens, editar dados e executar ações administrativas relacionadas a clientes, planos, assinaturas, pagamentos e administradores.

Para demonstrações, o modo visitante exibe um aviso global de somente leitura em todas as páginas autenticadas. No cabeçalho, o visitante aparece apenas como `Visitante`, deixando claro que a sessão é limitada.

## Funcionalidades

* Login de administradores e acesso como visitante.
* Modo visitante com aviso global de somente leitura.
* Recuperação e redefinição de senha por e-mail.
* Área "Minha conta" para solicitar redefinição de senha dentro da plataforma.
* Dashboard com indicadores de clientes, assinaturas, pagamentos e receita.
* Cards do dashboard com tooltip no card inteiro quando algum texto estiver truncado.
* Gráfico de receita mensal com ApexCharts.
* Cadastro, edição, visualização, filtros e paginação de clientes.
* Cadastro, edição, visualização e alteração de status de planos.
* Gestão de assinaturas e confirmação de pagamentos.
* Listagem e acompanhamento de pagamentos por status.
* Gestão de administradores.
* Tema claro/escuro com persistência no navegador.
* Notificações com React Toastify.

## Tecnologias

* React 19
* TypeScript
* Vite
* Tailwind CSS 4
* React Router DOM
* React Hook Form
* Zod
* ApexCharts / React ApexCharts
* Lucide React
* React Toastify

## Requisitos

* Node.js em uma versão LTS recente
* npm

## Como Executar

Instale as dependências:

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

## Modo Visitante

O modo visitante foi criado para permitir que outras pessoas conheçam a plataforma sem acesso administrativo completo.

No login, use a opção de entrar como visitante. A sessão visitante permite:

* Visualizar dashboard, listas, detalhes e dados cadastrados.
* Navegar por clientes, planos, assinaturas, pagamentos, administradores e Minha conta.
* Alternar entre tema claro e escuro.

A sessão visitante não deve permitir:

* Criar novos registros.
* Editar registros existentes.
* Excluir dados.
* Alterar status.
* Confirmar pagamentos.
* Preencher campos de formulários de criação, edição ou confirmação.
* Solicitar ações administrativas sensíveis.

Na rota `/minha-conta`, o visitante consegue abrir a tela pelo menu, mas o campo de e-mail e o envio de redefinição permanecem bloqueados.

> Observação: o frontend exibe avisos e bloqueia ações de mutação na interface, mas uma demo pública também deve ter bloqueio no backend para tokens de visitante.

## Scripts Disponíveis

```bash
npm run dev
```

Executa o projeto em modo de desenvolvimento com hot reload.

```bash
npm run build
```

Compila o TypeScript e gera a versão de produção na pasta `dist`.

```bash
npm run preview
```

Serve localmente a build de produção gerada pelo Vite.

```bash
npm run lint
```

Executa o ESLint no projeto.

```bash
npm test
```

Executa lint e build em sequência para validar o projeto antes de publicar.

## Rotas

| Rota               | Descrição                                              |
| ------------------ | ------------------------------------------------------ |
| `/`                | Login                                                  |
| `/recuperar-senha` | Recuperação de senha                                   |
| `/redefinir-senha` | Redefinição de senha                                   |
| `/dashboard`       | Indicadores e gráfico de receita                       |
| `/clientes`        | Gestão de clientes                                     |
| `/planos`          | Gestão de planos                                       |
| `/assinaturas`     | Gestão de assinaturas                                  |
| `/pagamentos`      | Gestão de pagamentos                                   |
| `/administradores` | Gestão de administradores                              |
| `/minha-conta`     | Solicitar redefinição de senha do administrador logado |
| `/404`             | Página de erro para rotas inexistentes                 |

## Estrutura do Projeto

```text
src/
  assets/        Imagens e arquivos estáticos usados pela interface
  components/    Componentes reutilizáveis, modais, tabelas e elementos de UI
  context/       Contextos globais, como tema claro/escuro
  data/          Dados auxiliares locais
  features/      Módulos por domínio, como clientes e assinaturas
  hooks/         Hooks reutilizáveis
  layout/        Layout principal da área autenticada
  pages/         Páginas da aplicação
  routes/        Configuração de rotas
  schemas/       Validações com Zod
  types/         Tipagens compartilhadas
  utils/         Utilitários de status, formatação e autenticação
```

## API

O frontend consome a API:

```text
https://api-sistema-mensalidades-l7ygmv6g1-janielecristinas-projects.vercel.app
```

Os tokens de autenticação são armazenados em `sessionStorage` e `localStorage` pelas funções de `src/utils/authToken.ts`. As chamadas protegidas enviam o token no header `Authorization: Bearer <token>`.

Endpoints usados no fluxo de senha:

```text
POST /admins/recuperar-senha
POST /admins/redefinir-senha
```

Na área autenticada, a página `/minha-conta` reaproveita o endpoint `/admins/recuperar-senha`: o administrador informa o e-mail e, se existir na base, recebe as instruções para redefinição.

## Demo Pública

Antes de divulgar o projeto em redes como o LinkedIn, recomenda-se:

* Usar apenas dados fictícios.
* Garantir que o backend bloqueie mutações feitas com token de visitante.
* Validar o fluxo de login visitante em desktop e mobile.
* Confirmar que e-mails, telefones e nomes exibidos são de demonstração.
* Publicar o link como uma demo de portfólio em modo somente leitura.

## Build

Para gerar os arquivos finais:

```bash
npm run build
```

A saída será criada em:

```text
dist/
```
