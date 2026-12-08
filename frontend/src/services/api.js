// Endereço centralizado da API própria criada nas etapas anteriores.
const URL_API = "http://localhost:3000/api";

// Erro próprio para preservar o status e o código retornados pela API.
export class ErroApi extends Error {
  constructor(mensagem, status = 0, codigo = "ERRO_COMUNICACAO") {
    super(mensagem);
    this.name = "ErroApi";
    this.status = status;
    this.codigo = codigo;
  }
}

// Faz uma chamada HTTP e converte tanto sucesso quanto erro para objetos previsíveis.
async function requisitar(caminho, opcoes = {}) {
  try {
    const resposta = await fetch(`${URL_API}${caminho}`, {
      headers: { "Content-Type": "application/json", ...opcoes.headers },
      ...opcoes
    });

    // DELETE responde 204 e, por isso, não possui corpo JSON para ler.
    if (resposta.status === 204) {
      return null;
    }

    const corpo = await resposta.json();

    if (!resposta.ok) {
      throw new ErroApi(corpo.erro?.mensagem || "Não foi possível concluir a operação.", resposta.status, corpo.erro?.codigo);
    }

    return corpo.dados;
  } catch (erro) {
    // Erros já conhecidos da API continuam com seus dados; os demais são falhas de conexão.
    if (erro instanceof ErroApi) {
      throw erro;
    }

    throw new ErroApi("Não foi possível comunicar com a API. Verifique se ela está em execução.");
  }
}

// Funções de cliente usadas pelos componentes React, sem misturar URL e JSX.
export const apiClientes = {
  listar: () => requisitar("/clientes"),
  criar: (dados) => requisitar("/clientes", { method: "POST", body: JSON.stringify(dados) }),
  atualizar: (id, dados) => requisitar(`/clientes/${id}`, { method: "PUT", body: JSON.stringify(dados) }),
  excluir: (id) => requisitar(`/clientes/${id}`, { method: "DELETE" })
};

// Funções de agendamento seguem o mesmo contrato REST da API própria.
export const apiAgendamentos = {
  listar: () => requisitar("/agendamentos"),
  criar: (dados) => requisitar("/agendamentos", { method: "POST", body: JSON.stringify(dados) }),
  atualizar: (id, dados) => requisitar(`/agendamentos/${id}`, { method: "PUT", body: JSON.stringify(dados) }),
  excluir: (id) => requisitar(`/agendamentos/${id}`, { method: "DELETE" })
};
