import { useCallback, useEffect, useState } from "react";
import Cabecalho from "./components/Cabecalho";
import ClienteFormulario from "./components/ClienteFormulario";
import ClienteLista from "./components/ClienteLista";
import AgendamentoFormulario from "./components/AgendamentoFormulario";
import AgendamentoLista from "./components/AgendamentoLista";
import Mensagem from "./components/Mensagem";
import { apiAgendamentos, apiClientes } from "./services/api";

// Relaciona erros conhecidos da API ao campo onde a pessoa consegue corrigi-los.
function campoDoErro(erro) {
  if (erro.codigo === "TELEFONE_DUPLICADO") return "telefone";
  if (erro.codigo === "HORARIO_OCUPADO") return "horario";
  return null;
}

// Componente raiz: concentra o estado compartilhado e entrega dados e callbacks aos filhos por props.
export default function App() {
  // A aplicação React mantém as três telas exigidas: Agenda, Novo agendamento e Clientes.
  const [telaAtiva, setTelaAtiva] = useState("agenda");
  const [clientes, setClientes] = useState([]);
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [clienteEmEdicao, setClienteEmEdicao] = useState(null);
  const [agendamentoEmEdicao, setAgendamentoEmEdicao] = useState(null);
  const [errosCliente, setErrosCliente] = useState({});
  const [errosAgendamento, setErrosAgendamento] = useState({});
  const [mensagem, setMensagem] = useState(null);

  // Consulta os dois recursos da API própria em paralelo e atualiza a interface com os dados persistidos.
  const carregarDados = useCallback(async () => {
    setCarregando(true);
    setMensagem(null);
    try {
      const [clientesRecebidos, agendamentosRecebidos] = await Promise.all([apiClientes.listar(), apiAgendamentos.listar()]);
      setClientes(clientesRecebidos);
      setAgendamentos(agendamentosRecebidos);
    } catch (erro) {
      setMensagem({ tipo: "erro", texto: erro.message });
    } finally {
      setCarregando(false);
    }
  }, []);

  // O efeito executa a primeira consulta quando o React monta a aplicação.
  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  // Cria ou atualiza cliente e recarrega a lista para refletir a resposta do servidor.
  async function salvarCliente(dados, id) {
    setEnviando(true);
    setMensagem(null);
    setErrosCliente({});
    try {
      if (id) await apiClientes.atualizar(id, dados);
      else await apiClientes.criar(dados);
      setClienteEmEdicao(null);
      await carregarDados();
      setMensagem({ tipo: "sucesso", texto: id ? "Cliente atualizado com sucesso." : "Cliente cadastrado com sucesso." });
    } catch (erro) {
      const campo = campoDoErro(erro);
      // Telefone duplicado vem do servidor e é mostrado exatamente abaixo do input de telefone.
      if (campo) setErrosCliente({ [campo]: erro.message });
      else setMensagem({ tipo: "erro", texto: erro.message });
    } finally {
      setEnviando(false);
    }
  }

  // Exclui cliente depois da confirmação e exibe regras de integridade retornadas pelo banco.
  async function excluirCliente(cliente) {
    if (!window.confirm(`Excluir o cliente ${cliente.nome}?`)) return;
    setEnviando(true);
    setMensagem(null);
    try {
      await apiClientes.excluir(cliente.id);
      if (clienteEmEdicao?.id === cliente.id) setClienteEmEdicao(null);
      await carregarDados();
      setMensagem({ tipo: "sucesso", texto: "Cliente excluído com sucesso." });
    } catch (erro) {
      setMensagem({ tipo: "erro", texto: erro.message });
    } finally {
      setEnviando(false);
    }
  }

  // Cria ou atualiza agendamento, preservando a mesma jornada CRUD da tela de clientes.
  async function salvarAgendamento(dados, id) {
    setEnviando(true);
    setMensagem(null);
    setErrosAgendamento({});
    try {
      if (id) await apiAgendamentos.atualizar(id, dados);
      else await apiAgendamentos.criar(dados);
      setAgendamentoEmEdicao(null);
      await carregarDados();
      setMensagem({ tipo: "sucesso", texto: id ? "Agendamento atualizado com sucesso." : "Agendamento criado com sucesso." });
    } catch (erro) {
      // Conflito retornado pela API aponta o campo de horário, evitando uma mensagem distante no topo.
      if (campoDoErro(erro) === "horario") setErrosAgendamento({ horario: erro.message });
      else setMensagem({ tipo: "erro", texto: erro.message });
    } finally {
      setEnviando(false);
    }
  }

  // Remove o agendamento selecionado e atualiza a lista sem recarregar a página inteira.
  async function excluirAgendamento(agendamento) {
    if (!window.confirm(`Excluir o agendamento de ${agendamento.cliente_nome}?`)) return;
    setEnviando(true);
    setMensagem(null);
    try {
      await apiAgendamentos.excluir(agendamento.id);
      if (agendamentoEmEdicao?.id === agendamento.id) setAgendamentoEmEdicao(null);
      await carregarDados();
      setMensagem({ tipo: "sucesso", texto: "Agendamento excluído com sucesso." });
    } catch (erro) {
      setMensagem({ tipo: "erro", texto: erro.message });
    } finally {
      setEnviando(false);
    }
  }

  // Troca a tela, encerra uma edição pendente e remove mensagens que pertenciam à tela anterior.
  function mudarTela(tela) {
    setTelaAtiva(tela);
    setClienteEmEdicao(null);
    setAgendamentoEmEdicao(null);
    setErrosCliente({});
    setErrosAgendamento({});
    setMensagem(null);
  }

  // Ao escolher Editar na agenda, abre o mesmo formulário em uma tela própria já preenchido.
  function iniciarEdicaoAgendamento(agendamento) {
    setAgendamentoEmEdicao(agendamento);
    setErrosAgendamento({});
    setTelaAtiva("novo-agendamento");
  }

  return (
    <>
      <Cabecalho telaAtiva={telaAtiva} aoMudarTela={mudarTela} />
      <main className="conteudo-principal">
        <Mensagem tipo={mensagem?.tipo} aoFechar={() => setMensagem(null)}>{mensagem?.texto}</Mensagem>
        {carregando && <p className="estado" role="status">Consultando dados da API...</p>}
        {!carregando && telaAtiva === "clientes" && <>
          <ClienteFormulario clienteEmEdicao={clienteEmEdicao} errosExternos={errosCliente} enviando={enviando} aoSalvar={salvarCliente} aoCancelar={() => { setClienteEmEdicao(null); setErrosCliente({}); }} />
          <ClienteLista clientes={clientes} carregando={false} aoEditar={setClienteEmEdicao} aoExcluir={excluirCliente} />
        </>}
        {!carregando && telaAtiva === "agenda" && <>
          <section className="introducao" aria-labelledby="titulo-agenda">
            <h2 id="titulo-agenda">Agenda de atendimentos</h2>
            <p>Consulte os horários cadastrados, edite informações ou exclua um atendimento.</p>
          </section>
          <AgendamentoLista agendamentos={agendamentos} carregando={false} aoEditar={iniciarEdicaoAgendamento} aoExcluir={excluirAgendamento} />
        </>}
        {!carregando && telaAtiva === "novo-agendamento" && <>
          <AgendamentoFormulario clientes={clientes} agendamentoEmEdicao={agendamentoEmEdicao} errosExternos={errosAgendamento} enviando={enviando} aoSalvar={salvarAgendamento} aoCancelar={() => { setAgendamentoEmEdicao(null); setErrosAgendamento({}); }} />
        </>}
      </main>
      <footer><p>AgendaFácil - interface React conectada à API própria.</p></footer>
    </>
  );
}
