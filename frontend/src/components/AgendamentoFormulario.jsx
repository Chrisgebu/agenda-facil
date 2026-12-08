import { useEffect, useState } from "react";
import Campo from "./Campo";

// Estado inicial usado na criação de um agendamento.
const AGENDAMENTO_VAZIO = {
  clienteId: "",
  servico: "",
  duracao: "30",
  data: "",
  horario: "",
  observacoes: "",
  status: "Confirmado"
};

// Aplica no navegador as regras principais que também são confirmadas pela API.
function validarAgendamento(dados) {
  const erros = {};

  if (!dados.clienteId) erros.clienteId = "Selecione um cliente.";
  if (dados.servico.trim().length < 2 || dados.servico.trim().length > 80) erros.servico = "Informe um serviço com 2 a 80 caracteres.";
  if (!Number.isInteger(Number(dados.duracao)) || Number(dados.duracao) < 15 || Number(dados.duracao) > 480 || Number(dados.duracao) % 15 !== 0) erros.duracao = "Use de 15 a 480 minutos, em intervalos de 15.";
  if (!dados.data) erros.data = "Informe a data do atendimento.";
  if (!dados.horario) erros.horario = "Informe o horário de início.";
  if (dados.observacoes.trim().length > 300) erros.observacoes = "Use no máximo 300 caracteres.";

  return erros;
}

// Formulário compartilhado entre criação e edição de agendamento.
export default function AgendamentoFormulario({ clientes, agendamentoEmEdicao, errosExternos, enviando, aoSalvar, aoCancelar }) {
  const [dados, setDados] = useState(AGENDAMENTO_VAZIO);
  const [erros, setErros] = useState({});
  const editando = Boolean(agendamentoEmEdicao);

  // Converte o formato recebido do PostgreSQL para os valores que inputs HTML aceitam.
  useEffect(() => {
    setDados(agendamentoEmEdicao ? {
      clienteId: String(agendamentoEmEdicao.cliente_id),
      servico: agendamentoEmEdicao.servico,
      duracao: String(agendamentoEmEdicao.duracao),
      data: String(agendamentoEmEdicao.data).slice(0, 10),
      horario: String(agendamentoEmEdicao.horario).slice(0, 5),
      observacoes: agendamentoEmEdicao.observacoes || "",
      status: agendamentoEmEdicao.status
    } : AGENDAMENTO_VAZIO);
    setErros({});
  }, [agendamentoEmEdicao]);

  // Conflitos de horário vindos do banco são exibidos abaixo do campo que deve ser alterado.
  useEffect(() => {
    if (Object.keys(errosExternos).length > 0) {
      setErros((atuais) => ({ ...atuais, ...errosExternos }));
    }
  }, [errosExternos]);

  // Mantém os campos controlados pelo estado e retira o aviso ao corrigir o valor.
  function alterarCampo(evento) {
    const { name, value } = evento.target;
    setDados((atual) => ({ ...atual, [name]: value }));
    setErros((atual) => ({ ...atual, [name]: "" }));
  }

  // Prepara os tipos que a API espera e só chama o pai depois da validação local.
  function enviarFormulario(evento) {
    evento.preventDefault();
    const dadosNormalizados = {
      ...dados,
      clienteId: Number(dados.clienteId),
      duracao: Number(dados.duracao),
      servico: dados.servico.trim(),
      observacoes: dados.observacoes.trim()
    };
    const errosEncontrados = validarAgendamento(dadosNormalizados);
    setErros(errosEncontrados);

    if (Object.keys(errosEncontrados).length === 0) {
      aoSalvar(dadosNormalizados, agendamentoEmEdicao?.id);
    }
  }

  return (
    <section className="painel" aria-labelledby="titulo-formulario-agendamento">
      <h2 id="titulo-formulario-agendamento">{editando ? "Editar agendamento" : "Novo agendamento"}</h2>
      {clientes.length === 0 && <p className="aviso">Cadastre um cliente antes de criar um agendamento.</p>}
      <form onSubmit={enviarFormulario} noValidate>
        <Campo id="clienteId" rotulo="Cliente" erro={erros.clienteId}>
          <select id="clienteId" name="clienteId" value={dados.clienteId} onChange={alterarCampo} disabled={enviando || clientes.length === 0}>
            <option value="">Selecione um cliente</option>
            {clientes.map((cliente) => <option key={cliente.id} value={cliente.id}>{cliente.nome}</option>)}
          </select>
        </Campo>
        <Campo id="servico" rotulo="Serviço" erro={erros.servico}>
          <input id="servico" name="servico" value={dados.servico} onChange={alterarCampo} disabled={enviando} />
        </Campo>
        <Campo id="duracao" rotulo="Duração (minutos)" erro={erros.duracao}>
          <input id="duracao" name="duracao" type="number" min="15" max="480" step="15" value={dados.duracao} onChange={alterarCampo} disabled={enviando} />
        </Campo>
        <Campo id="data" rotulo="Data" erro={erros.data}>
          <input id="data" name="data" type="date" value={dados.data} onChange={alterarCampo} disabled={enviando} />
        </Campo>
        <Campo id="horario" rotulo="Horário" erro={erros.horario}>
          <input id="horario" name="horario" type="time" value={dados.horario} onChange={alterarCampo} disabled={enviando} />
        </Campo>
        <Campo id="status" rotulo="Status" erro={erros.status}>
          <select id="status" name="status" value={dados.status} onChange={alterarCampo} disabled={enviando}>
            <option value="Confirmado">Confirmado</option>
            <option value="Concluido">Concluído</option>
            <option value="Cancelado">Cancelado</option>
          </select>
        </Campo>
        <Campo id="observacoes" rotulo="Observações (opcional)" erro={erros.observacoes}>
          <textarea id="observacoes" name="observacoes" rows="3" value={dados.observacoes} onChange={alterarCampo} disabled={enviando} />
        </Campo>
        <div className="acoes">
          <button type="submit" disabled={enviando || clientes.length === 0}>{enviando ? "Salvando..." : editando ? "Salvar alterações" : "Criar agendamento"}</button>
          {editando && <button className="secundario" type="button" onClick={aoCancelar} disabled={enviando}>Cancelar edição</button>}
        </div>
      </form>
    </section>
  );
}
