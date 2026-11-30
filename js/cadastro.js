const formCadastro = document.getElementById('formCadastro');
const campoCnpj = document.getElementById('cnpj');
const btnConsultarCnpj = document.getElementById('btnConsultarCnpj');
const alertaCnpj = document.getElementById('alertaCnpj');
const fieldsetDados = document.getElementById('dadosOficina');
const campoCep = document.getElementById('cep');
const spinnerCep = document.getElementById('spinnerCep');
const btnSalvar = document.getElementById('btnSalvar');

const campo = (id) => document.getElementById(id);

const CAMPOS_EMPRESA = ['razaoSocial', 'nomeFantasia', 'telefone', 'cep',
  'logradouro', 'numero', 'bairro', 'cidade', 'uf', 'email'];

UI.aplicarMascara(campoCnpj, 'cnpj');
UI.aplicarMascara(campoCep, 'cep');
UI.aplicarMascara(campo('telefone'), 'telefone');

formCadastro.querySelectorAll('input').forEach(input => {
  input.addEventListener('input', () => UI.limparInvalido(input));
});

campoCnpj.addEventListener('input', () => {
  fieldsetDados.disabled = true;
  UI.limparAlerta(alertaCnpj);
});

campoCnpj.addEventListener('keydown', (evento) => {
  if (evento.key === 'Enter') {
    evento.preventDefault();
    consultarCnpj();
  }
});

btnConsultarCnpj.addEventListener('click', consultarCnpj);

async function consultarCnpj() {
  limparCamposEmpresa();
  const { status, dados } = await Empresa.consultarCnpj(campoCnpj, btnConsultarCnpj, alertaCnpj);

  if (status === 'ativa') Empresa.preencherCampos(dados);

  if (['ativa', 'nao-encontrado', 'erro'].includes(status)) liberarCampos();
}

function limparCamposEmpresa() {
  CAMPOS_EMPRESA.forEach(id => {
    campo(id).value = '';
    UI.limparInvalido(campo(id));
  });
}

function liberarCampos() {
  fieldsetDados.disabled = false;
  const primeiroVazio = [...fieldsetDados.querySelectorAll('input')].find(i => !i.value);
  (primeiroVazio || campo('razaoSocial')).focus();
}

Empresa.ligarBuscaCep(campoCep, spinnerCep);

formCadastro.addEventListener('submit', (evento) => {
  evento.preventDefault();
  UI.limparValidacao(formCadastro);

  if (!validarFormulario()) {
    formCadastro.querySelector('.is-invalid').focus();
    return;
  }

  UI.carregandoBotao(btnSalvar, true, 'Salvando...');

  setTimeout(() => {
    Dados.salvarOficina({
      cnpj: UI.somenteNumeros(campoCnpj.value),
      razaoSocial: campo('razaoSocial').value.trim(),
      nomeFantasia: campo('nomeFantasia').value.trim(),
      telefone: campo('telefone').value,
      email: campo('email').value.trim().toLowerCase(),
      senha: campo('senha').value,
      cep: campo('cep').value,
      logradouro: campo('logradouro').value.trim(),
      numero: campo('numero').value.trim(),
      bairro: campo('bairro').value.trim(),
      cidade: campo('cidade').value.trim(),
      uf: campo('uf').value.trim().toUpperCase()
    });

    UI.toastDepois('Oficina cadastrada com sucesso! Entre com seu e-mail e senha.', 'sucesso');
    window.location.href = 'login.html';
  }, 500);
});

function validarFormulario() {
  let valido = true;
  const erro = (id, mensagem) => {
    UI.marcarInvalido(campo(id), mensagem);
    valido = false;
  };

  if (!UI.validarCNPJ(campoCnpj.value)) erro('cnpj', 'CNPJ inválido.');

  const obrigatorios = {
    razaoSocial: 'Informe a razão social.',
    nomeFantasia: 'Informe o nome fantasia.',
    logradouro: 'Informe a rua.',
    numero: 'Informe o número.',
    bairro: 'Informe o bairro.',
    cidade: 'Informe a cidade.'
  };
  Object.entries(obrigatorios).forEach(([id, mensagem]) => {
    if (!campo(id).value.trim()) erro(id, mensagem);
  });

  if (UI.somenteNumeros(campo('telefone').value).length < 10) {
    erro('telefone', 'Informe o telefone com DDD.');
  }
  if (UI.somenteNumeros(campo('cep').value).length !== 8) {
    erro('cep', 'O CEP deve ter 8 dígitos.');
  }
  if (!/^[A-Za-z]{2}$/.test(campo('uf').value.trim())) {
    erro('uf', 'Use a sigla com 2 letras.');
  }
  if (!UI.validarEmail(campo('email').value)) {
    erro('email', 'Digite um e-mail válido. Ex.: contato@suaoficina.com.br');
  }
  if (campo('senha').value.length < 6) {
    erro('senha', 'A senha deve ter pelo menos 6 caracteres.');
  }
  if (campo('confirmarSenha').value !== campo('senha').value || !campo('confirmarSenha').value) {
    erro('confirmarSenha', 'As senhas não conferem.');
  }

  return valido;
}
