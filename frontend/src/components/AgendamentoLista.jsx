// Formata a data ISO sem sofrer alteração de fuso horário no navegador.
function formatarData(data) {
  const [ano, mes, dia] = String(data).slice(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}

// Cards de agendamento recebem dados e callbacks, mantendo a apresentação separada da API.
export default function AgendamentoLista({ agendamentos, carregando, aoEditar, aoExcluir }) {
  if (carregando) {
    return <p className="estado">Carregando agendamentos...</p>;
  }
  if (agendamentos.length === 0) {
    return <p className="estado">Nenhum agendamento cadastrado.</p>;
  }

  return (
    <section className="painel" aria-labelledby="titulo-lista-agendamentos">
      <h2 id="titulo-lista-agendamentos">Agenda</h2>
      <div className="lista">
        {agendamentos.map((agendamento) => (
          <article className="card" key={agendamento.id}>
            <h3>{agendamento.horario?.slice(0, 5)} - {agendamento.cliente_nome}</h3>
            <p><strong>Serviço:</strong> {agendamento.servico} ({agendamento.duracao} min)</p>
            <p><strong>Data:</strong> {formatarData(agendamento.data)}</p>
            <p><strong>Status:</strong> <span className={`status ${agendamento.status.toLowerCase()}`}>{agendamento.status}</span></p>
            {agendamento.observacoes && <p><strong>Observações:</strong> {agendamento.observacoes}</p>}
            <div className="acoes">
              <button type="button" onClick={() => aoEditar(agendamento)}>Editar</button>
              <button className="perigo" type="button" onClick={() => aoExcluir(agendamento)}>Excluir</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
