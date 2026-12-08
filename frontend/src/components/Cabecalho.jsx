// Recebe a tela ativa e uma função do componente pai para trocar de seção.
export default function Cabecalho({ telaAtiva, aoMudarTela }) {
  return (
    <header className="cabecalho">
      <div className="conteudo-cabecalho">
        <h1>AgendaFácil</h1>
        <nav aria-label="Navegação principal">
          <button className={telaAtiva === "agenda" ? "aba ativa" : "aba"} onClick={() => aoMudarTela("agenda")}>Agenda</button>
          <button className={telaAtiva === "novo-agendamento" ? "aba ativa" : "aba"} onClick={() => aoMudarTela("novo-agendamento")}>Novo agendamento</button>
          <button className={telaAtiva === "clientes" ? "aba ativa" : "aba"} onClick={() => aoMudarTela("clientes")}>Clientes</button>
        </nav>
      </div>
    </header>
  );
}
