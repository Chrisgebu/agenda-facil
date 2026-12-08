// Campo reutilizável: mantém o rótulo, o controle e o erro visualmente próximos.
export default function Campo({ id, rotulo, erro, children }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      {children}
      {erro && <small className="erro-campo" role="alert">{erro}</small>}
    </div>
  );
}
