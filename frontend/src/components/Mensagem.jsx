// Mostra feedback geral apenas para sucesso, carregamento e erros sem um campo específico.
export default function Mensagem({ tipo, children, aoFechar }) {
  if (!children) {
    return null;
  }

  return (
    <div className={`mensagem ${tipo}`} role={tipo === "erro" ? "alert" : "status"}>
      <span>{children}</span>
      {aoFechar && <button className="fechar-mensagem" type="button" onClick={aoFechar} aria-label="Fechar mensagem">×</button>}
    </div>
  );
}
