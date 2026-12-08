// Lista de cards reutilizáveis. As ações sobem ao App por props para o estado ficar centralizado.
export default function ClienteLista({ clientes, carregando, aoEditar, aoExcluir }) {
  if (carregando) {
    return <p className="estado">Carregando clientes...</p>;
  }
  if (clientes.length === 0) {
    return <p className="estado">Nenhum cliente cadastrado.</p>;
  }

  return (
    <section className="painel" aria-labelledby="titulo-lista-clientes">
      <h2 id="titulo-lista-clientes">Clientes cadastrados</h2>
      <div className="lista">
        {clientes.map((cliente) => (
          <article className="card" key={cliente.id}>
            <h3>{cliente.nome}</h3>
            <p><strong>Telefone:</strong> {cliente.telefone}</p>
            <p><strong>E-mail:</strong> {cliente.email || "Não informado"}</p>
            <div className="acoes">
              <button type="button" onClick={() => aoEditar(cliente)}>Editar</button>
              <button className="perigo" type="button" onClick={() => aoExcluir(cliente)}>Excluir</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
