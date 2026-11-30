const APIs = {
  TEMPO_LIMITE: 10000,

  async buscar(url, opcoes = {}) {
    const controle = new AbortController();
    const timer = setTimeout(() => controle.abort(), this.TEMPO_LIMITE);
    try {
      return await fetch(url, { ...opcoes, signal: controle.signal });
    } finally {
      clearTimeout(timer);
    }
  },

  async consultarCNPJ(cnpj) {
    const numeros = UI.somenteNumeros(cnpj);
    const resposta = await this.buscar(`https://brasilapi.com.br/api/cnpj/v1/${numeros}`);

    if (resposta.status === 404) {
      return { encontrado: false };
    }
    if (!resposta.ok) {
      throw new Error(`BrasilAPI respondeu com status ${resposta.status}`);
    }

    const json = await resposta.json();

    return {
      encontrado: true,
      dados: {
        razaoSocial: json.razao_social || '',
        nomeFantasia: json.nome_fantasia || '',
        telefone: json.ddd_telefone_1 || '',
        email: json.email || '',
        situacao: json.descricao_situacao_cadastral || '',
        cep: String(json.cep || ''),
        logradouro: [json.descricao_tipo_de_logradouro, json.logradouro].filter(Boolean).join(' '),
        numero: json.numero || '',
        complemento: json.complemento || '',
        bairro: json.bairro || '',
        cidade: json.municipio || '',
        uf: json.uf || ''
      }
    };
  },

  async consultarCEP(cep) {
    const numeros = UI.somenteNumeros(cep);
    const resposta = await this.buscar(`https://viacep.com.br/ws/${numeros}/json/`);

    if (!resposta.ok) {
      throw new Error(`ViaCEP respondeu com status ${resposta.status}`);
    }

    const json = await resposta.json();

    if (json.erro) return null;

    return {
      logradouro: json.logradouro || '',
      bairro: json.bairro || '',
      cidade: json.localidade || '',
      uf: json.uf || ''
    };
  },

  async consultarVeiculo(marca, modelo) {
    const chave = (typeof CONFIG !== 'undefined') ? CONFIG.API_NINJAS_KEY : '';
    if (!chave || chave === 'COLE_SUA_CHAVE_AQUI') {
      throw new Error('A chave da API Ninjas não foi configurada (arquivo js/config.js).');
    }

    const url = `https://api.api-ninjas.com/v1/cars?make=${encodeURIComponent(marca)}&model=${encodeURIComponent(modelo)}`;
    const resposta = await this.buscar(url, { headers: { 'X-Api-Key': chave } });

    if (resposta.status === 401 || resposta.status === 403) {
      throw new Error('A chave da API Ninjas é inválida. Confira o arquivo js/config.js.');
    }
    if (!resposta.ok) {
      throw new Error(`A API Ninjas respondeu com erro (status ${resposta.status}).`);
    }

    const lista = await resposta.json();
    if (!Array.isArray(lista) || lista.length === 0) return null;

    const carro = lista[0];

    const combustiveis = { gas: 'Gasolina', diesel: 'Diesel', electricity: 'Elétrico' };
    const transmissoes = { a: 'Automática', m: 'Manual' };

    return {
      cilindros: carro.cylinders ?? '—',
      cilindrada: carro.displacement ? `${carro.displacement} L` : '—',
      combustivel: combustiveis[carro.fuel_type] || carro.fuel_type || '—',
      transmissao: transmissoes[carro.transmission] || carro.transmission || '—',
      classe: carro.class || '—'
    };
  }
};
