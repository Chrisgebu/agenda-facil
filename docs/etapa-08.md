# Etapa 08 - Aplicação com Framework Front-end

## Objetivo

Esta etapa cria a interface final do AgendaFácil com **React**. A aplicação consome a API própria desenvolvida nas etapas 06 e 07, que permanece responsável pela validação de negócio e pela persistência no PostgreSQL.

## Tecnologias

- **React:** biblioteca usada para organizar a interface em componentes e atualizar a tela a partir do estado.
- **Vite:** ferramenta de desenvolvimento que inicia o projeto React localmente.
- **Fetch API:** recurso nativo do navegador usado para chamar a API REST.
- **Express, PostgreSQL e pg:** permanecem no back-end, criado anteriormente.

O Fetch foi escolhido porque é nativo do navegador e suficiente para as chamadas REST do projeto. Cada resposta HTTP é verificada antes de a interface usar os dados.

## Componentes e estado

```text
App
├── Cabecalho
├── Mensagem
├── ClienteFormulario
├── ClienteLista
├── AgendamentoFormulario
└── AgendamentoLista
```

| Componente | Responsabilidade | Props recebidas |
| --- | --- | --- |
| `App` | Mantém clientes, agendamentos, carregamento, mensagem e item em edição. | Não recebe props. |
| `Cabecalho` | Troca entre as telas Clientes e Agendamentos. | `telaAtiva`, `aoMudarTela`. |
| `ClienteFormulario` | Cria e edita clientes; valida campos antes do envio. | Cliente em edição, erros, callbacks. |
| `ClienteLista` | Exibe os clientes e envia eventos de editar/excluir para o pai. | Lista e callbacks. |
| `AgendamentoFormulario` | Cria e edita agendamentos. | Clientes, item em edição, erros e callbacks. |
| `AgendamentoLista` | Exibe os agendamentos associados aos clientes. | Lista e callbacks. |
| `Campo` | Reutiliza rótulo, input e mensagem de erro próxima ao campo. | `id`, `rotulo`, `erro`, `children`. |

O estado vive em `App.jsx` porque é compartilhado pelos formulários e pelas listas. Os dados e funções descem aos componentes por **props**. Quando um botão é clicado, o evento volta ao `App` por um callback, onde a API é chamada e a lista é atualizada.

## Telas da aplicação

1. **Agenda:** consulta os agendamentos cadastrados e disponibiliza editar ou excluir cada atendimento.
2. **Novo agendamento:** apresenta o formulário de criação e também recebe o modo de edição quando o usuário escolhe editar na Agenda.
3. **Clientes:** consulta, cria, edita e exclui clientes.

## Consumo da API própria

O arquivo `frontend/src/services/api.js` concentra as chamadas HTTP. Ele usa `fetch`, envia JSON e converte respostas de erro em um objeto `ErroApi` com mensagem, status e código.

| Recurso | Operações usadas pela interface |
| --- | --- |
| Clientes | `GET`, `POST`, `PUT` e `DELETE` em `/api/clientes`. |
| Agendamentos | `GET`, `POST`, `PUT` e `DELETE` em `/api/agendamentos`. |

Depois de criar, editar ou excluir, `App` consulta novamente a API. Assim, a interface mostra o que foi realmente persistido no banco, sem recarregar a página do navegador.

## Estados da interface

- **Carregamento:** aparece enquanto a consulta inicial com `Promise.all` espera clientes e agendamentos.
- **Sucesso:** informa a conclusão após operações CRUD.
- **Erro de comunicação:** informa quando a API não estiver em execução ou não puder ser acessada.
- **Erro de campo:** a validação local e erros conhecidos do servidor, como telefone duplicado ou horário ocupado, aparecem em vermelho abaixo do respectivo input.

## Executar o projeto

### 1. Iniciar API e banco

Confirme que PostgreSQL está em execução e que o arquivo `api/.env` possui a senha correta. O valor de `FRONTEND_ORIGIN` pode permanecer como está no `.env.example`. Em um primeiro PowerShell:

```powershell
cd "C:\Users\chris\OneDrive\Documentos\GitHub\agenda-facil\api"
npm.cmd install
npm.cmd start
```

O terminal deve indicar que a API está disponível em `http://localhost:3000` e conectada ao banco.

### 2. Iniciar a interface React

Abra um **segundo** PowerShell e execute:

```powershell
cd "C:\Users\chris\OneDrive\Documentos\GitHub\agenda-facil\frontend"
npm.cmd install
npm.cmd run dev
```

Abra a URL exibida pelo Vite, normalmente:

```text
http://localhost:5173
```

Não feche os dois terminais enquanto testa: um mantém a API ativa e o outro mantém o React ativo.

## Jornada CRUD demonstrada

1. A tela **Clientes** consulta e mostra os clientes existentes.
2. Preencha Nome, Telefone e, opcionalmente, E-mail; clique em **Cadastrar cliente**.
3. Clique em **Editar** no card, altere os dados e salve.
4. Clique em **Excluir** para remover um cliente sem agendamentos.
5. Na tela **Agendamentos**, selecione um cliente, preencha os dados e clique em **Criar agendamento**.
6. Use os botões de editar e excluir dos cards para completar o CRUD desse recurso também.

## Arquivos principais

```text
frontend/
├── src/
│   ├── components/       # Componentes React reutilizáveis
│   ├── services/api.js   # Comunicação com a API REST
│   ├── App.jsx           # Estado compartilhado e fluxo CRUD
│   ├── main.jsx          # Montagem da aplicação React
│   └── styles.css        # Estilos e mensagens de erro por campo
├── index.html
├── package.json
└── vite.config.js
```

## Evidências

As imagens sugeridas ficam em `docs/evidencias/etapa-08/`. Elas demonstram consulta, criação, edição, exclusão, carregamento, erros próximos aos campos e o uso da API própria.

## Versão da entrega

Tag Git: `etapa-08`.
