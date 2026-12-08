import { useEffect, useState } from "react";
import Campo from "./Campo";

// Valores usados ao abrir o formulário para criar um novo cliente.
const CLIENTE_VAZIO = { nome: "", telefone: "", email: "" };

// Valida no navegador para informar exatamente o campo incorreto antes do envio.
function validarCliente(dados) {
  const erros = {};
  const digitosTelefone = dados.telefone.replace(/\D/g, "");

  if (dados.nome.trim().length < 2 || dados.nome.trim().length > 80) {
    erros.nome = "Informe um nome com 2 a 80 caracteres.";
  }
  if (!/^[\d\s()+-]+$/.test(dados.telefone) || digitosTelefone.length < 10 || digitosTelefone.length > 11) {
    erros.telefone = "Informe DDD e 10 ou 11 dígitos, sem letras.";
  }
  if (dados.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email)) {
    erros.email = "Informe um e-mail válido ou deixe o campo vazio.";
  }

  return erros;
}

// Recebe um cliente opcional; com ele, o mesmo componente passa a editar em vez de criar.
export default function ClienteFormulario({ clienteEmEdicao, errosExternos, enviando, aoSalvar, aoCancelar }) {
  const [dados, setDados] = useState(CLIENTE_VAZIO);
  const [erros, setErros] = useState({});
  const editando = Boolean(clienteEmEdicao);

  // Quando o usuário clica em Editar, copia as props do cliente para o estado do formulário.
  useEffect(() => {
    setDados(clienteEmEdicao ? {
      nome: clienteEmEdicao.nome,
      telefone: clienteEmEdicao.telefone,
      email: clienteEmEdicao.email || ""
    } : CLIENTE_VAZIO);
    setErros({});
  }, [clienteEmEdicao]);

  // Mensagens retornadas pela API, como telefone duplicado, ficam no mesmo lugar da validação local.
  useEffect(() => {
    if (Object.keys(errosExternos).length > 0) {
      setErros((atuais) => ({ ...atuais, ...errosExternos }));
    }
  }, [errosExternos]);

  // Atualiza apenas o campo digitado e remove o erro anterior daquele campo.
  function alterarCampo(evento) {
    const { name, value } = evento.target;
    setDados((atual) => ({ ...atual, [name]: value }));
    setErros((atual) => ({ ...atual, [name]: "" }));
  }

  // Impede envio inválido e devolve os dados limpos para o componente App chamar a API.
  function enviarFormulario(evento) {
    evento.preventDefault();
    const dadosNormalizados = { ...dados, nome: dados.nome.trim(), telefone: dados.telefone.trim(), email: dados.email.trim().toLowerCase() };
    const errosEncontrados = validarCliente(dadosNormalizados);
    setErros(errosEncontrados);

    if (Object.keys(errosEncontrados).length === 0) {
      aoSalvar(dadosNormalizados, clienteEmEdicao?.id);
    }
  }

  return (
    <section className="painel" aria-labelledby="titulo-formulario-cliente">
      <h2 id="titulo-formulario-cliente">{editando ? "Editar cliente" : "Novo cliente"}</h2>
      <form onSubmit={enviarFormulario} noValidate>
        <Campo id="nome" rotulo="Nome" erro={erros.nome}>
          <input id="nome" name="nome" value={dados.nome} onChange={alterarCampo} disabled={enviando} />
        </Campo>
        <Campo id="telefone" rotulo="Telefone" erro={erros.telefone}>
          <input id="telefone" name="telefone" type="tel" value={dados.telefone} onChange={alterarCampo} disabled={enviando} placeholder="(11) 99999-9999" />
        </Campo>
        <Campo id="email" rotulo="E-mail (opcional)" erro={erros.email}>
          <input id="email" name="email" type="email" value={dados.email} onChange={alterarCampo} disabled={enviando} />
        </Campo>
        <div className="acoes">
          <button type="submit" disabled={enviando}>{enviando ? "Salvando..." : editando ? "Salvar alterações" : "Cadastrar cliente"}</button>
          {editando && <button className="secundario" type="button" onClick={aoCancelar} disabled={enviando}>Cancelar edição</button>}
        </div>
      </form>
    </section>
  );
}
