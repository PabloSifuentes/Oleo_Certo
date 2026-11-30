const Empresa = {
  async consultarCnpj(campoCnpj, botao, areaAlerta) {
    UI.limparInvalido(campoCnpj);
    UI.limparAlerta(areaAlerta);

    const numeros = UI.somenteNumeros(campoCnpj.value);
    if (numeros.length !== 14) {
      UI.marcarInvalido(campoCnpj, 'Digite os 14 dígitos do CNPJ.');
      campoCnpj.focus();
      return { status: 'invalido' };
    }
    if (!UI.validarCNPJ(numeros)) {
      UI.marcarInvalido(campoCnpj, 'CNPJ inválido. Confira os números digitados.');
      campoCnpj.focus();
      return { status: 'invalido' };
    }

    UI.carregandoBotao(botao, true, 'Consultando...');
    try {
      const resultado = await APIs.consultarCNPJ(numeros);

      if (!resultado.encontrado) {
        UI.alerta(areaAlerta,
          'CNPJ não localizado na Receita Federal. Preencha manualmente (modo demonstração).',
          'warning');
        return { status: 'nao-encontrado' };
      }

      const dados = resultado.dados;

      if (dados.situacao.toUpperCase() !== 'ATIVA') {
        UI.marcarInvalido(campoCnpj, `Situação cadastral: ${dados.situacao || 'desconhecida'}.`);
        UI.alerta(areaAlerta,
          `<strong>Cadastro bloqueado.</strong> Este CNPJ está com situação
           <strong>${dados.situacao || 'desconhecida'}</strong> na Receita Federal.
           Apenas empresas ATIVAS podem ser cadastradas.`,
          'danger');
        return { status: 'bloqueado' };
      }

      UI.alerta(areaAlerta,
        `<strong>${dados.razaoSocial}</strong> encontrada e ATIVA na Receita Federal. Confira os dados abaixo.`,
        'success');
      return { status: 'ativa', dados };
    } catch (erro) {
      console.error(erro);
      UI.alerta(areaAlerta,
        'Não foi possível consultar a Receita Federal agora (sem internet ou serviço fora do ar). Você pode preencher os dados manualmente.',
        'danger');
      return { status: 'erro' };
    } finally {
      UI.carregandoBotao(botao, false);
    }
  },

  preencherCampos(dados) {
    const valores = {
      razaoSocial: dados.razaoSocial,
      nomeFantasia: dados.nomeFantasia,
      telefone: UI.formatarTelefone(dados.telefone),
      email: dados.email.toLowerCase(),
      cep: UI.formatarCEP(dados.cep),
      logradouro: dados.logradouro,
      numero: dados.numero,
      bairro: dados.bairro,
      cidade: dados.cidade,
      uf: dados.uf
    };
    Object.entries(valores).forEach(([id, valor]) => {
      const campo = document.getElementById(id);
      if (campo) {
        campo.value = valor;
        UI.limparInvalido(campo);
      }
    });
  },

  ligarBuscaCep(campoCep, spinner) {
    const campo = (id) => document.getElementById(id);

    campoCep.addEventListener('blur', async () => {
      const numeros = UI.somenteNumeros(campoCep.value);
      if (!numeros) return;

      if (numeros.length !== 8) {
        UI.marcarInvalido(campoCep, 'O CEP deve ter 8 dígitos.');
        return;
      }

      spinner.classList.remove('d-none');
      try {
        const endereco = await APIs.consultarCEP(numeros);

        if (!endereco) {
          UI.marcarInvalido(campoCep, 'CEP não encontrado. Confira ou preencha o endereço manualmente.');
          return;
        }

        campo('logradouro').value = endereco.logradouro;
        campo('bairro').value = endereco.bairro;
        campo('cidade').value = endereco.cidade;
        campo('uf').value = endereco.uf;
        ['logradouro', 'bairro', 'cidade', 'uf'].forEach(id => UI.limparInvalido(campo(id)));
        campo('numero').focus();
      } catch (erro) {
        console.error(erro);
        UI.marcarInvalido(campoCep, 'Não foi possível consultar o CEP agora. Preencha o endereço manualmente.');
      } finally {
        spinner.classList.add('d-none');
      }
    });
  }
};
