const formColetora = document.getElementById('formColetora');
const campoCnpj = document.getElementById('cnpj');
const btnConsultarCnpj = document.getElementById('btnConsultarCnpj');
const alertaCnpj = document.getElementById('alertaCnpj');
const fieldsetDados = document.getElementById('dadosColetora');
const btnSalvarColetora = document.getElementById('btnSalvar');
const switchPaga = document.getElementById('pagaOleo');
const campoValorLitro = document.getElementById('valorLitro');
const campo = (id) => document.getElementById(id);

const CAMPOS_TEXTO = ['razaoSocial', 'autorizacaoAnp', 'telefone', 'email',
  'cep', 'logradouro', 'numero', 'bairro', 'cidade', 'uf'];

const idEdicao = new URLSearchParams(window.location.search).get('id');
const coletoraEditada = idEdicao ? Dados.getColetoras().find(c => c.id === idEdicao) : null;

if (idEdicao && !coletoraEditada) {
  UI.toastDepois('Coletora não encontrada. Ela pode ter sido excluída.', 'erro');
  window.location.replace('coletoras.html');
}

if (coletoraEditada) {
  document.documentElement.dataset.titulo = 'Editar coletora';
  document.title = 'Editar coletora · ÓleoCerto';
  btnSalvarColetora.innerHTML = '<i class="bi bi-check-lg me-1" aria-hidden="true"></i> Salvar alterações';

  campoCnpj.value = UI.formatarCNPJ(coletoraEditada.cnpj);
  CAMPOS_TEXTO.forEach(id => campo(id).value = coletoraEditada[id] || '');
  switchPaga.checked = coletoraEditada.pagaOleo;
  campoValorLitro.value = coletoraEditada.pagaOleo ? coletoraEditada.valorLitro : '';
  campo('ativa').checked = coletoraEditada.ativa;

  fieldsetDados.disabled = false;
}
atualizarCampoValor();

UI.aplicarMascara(campoCnpj, 'cnpj');
UI.aplicarMascara(campo('cep'), 'cep');
UI.aplicarMascara(campo('telefone'), 'telefone');

formColetora.querySelectorAll('input').forEach(input => {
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
  const { status, dados } = await Empresa.consultarCnpj(campoCnpj, btnConsultarCnpj, alertaCnpj);

  if (status === 'ativa') Empresa.preencherCampos(dados);

  if (['ativa', 'nao-encontrado', 'erro'].includes(status)) {
    fieldsetDados.disabled = false;
    const primeiroVazio = CAMPOS_TEXTO.map(campo).find(c => !c.value);
    (primeiroVazio || campo('razaoSocial')).focus();
  }
}

Empresa.ligarBuscaCep(campo('cep'), campo('spinnerCep'));

switchPaga.addEventListener('change', () => {
  atualizarCampoValor();
  if (switchPaga.checked) campoValorLitro.focus();
});

function atualizarCampoValor() {
  campoValorLitro.disabled = !switchPaga.checked;
  if (!switchPaga.checked) {
    campoValorLitro.value = '';
    UI.limparInvalido(campoValorLitro);
  }
}

formColetora.addEventListener('submit', (evento) => {
  evento.preventDefault();
  UI.limparValidacao(formColetora);

  if (!validarColetora()) {
    formColetora.querySelector('.is-invalid').focus();
    return;
  }

  UI.carregandoBotao(btnSalvarColetora, true, 'Salvando...');

  setTimeout(() => {
    const coletora = {
      id: coletoraEditada ? coletoraEditada.id : Dados.gerarId(),
      cnpj: UI.somenteNumeros(campoCnpj.value),
      pagaOleo: switchPaga.checked,
      valorLitro: switchPaga.checked ? Number(campoValorLitro.value) : 0,
      ativa: campo('ativa').checked
    };
    CAMPOS_TEXTO.forEach(id => coletora[id] = campo(id).value.trim());
    coletora.uf = coletora.uf.toUpperCase();
    coletora.email = coletora.email.toLowerCase();

    const coletoras = Dados.getColetoras();
    if (coletoraEditada) {
      const indice = coletoras.findIndex(c => c.id === coletora.id);
      coletoras[indice] = coletora;
    } else {
      coletoras.push(coletora);
    }
    Dados.salvarColetoras(coletoras);

    UI.toastDepois(coletoraEditada ? 'Coletora atualizada com sucesso!' : 'Coletora cadastrada com sucesso!', 'sucesso');
    window.location.href = 'coletoras.html';
  }, 400);
});

function validarColetora() {
  let valido = true;
  const erro = (id, mensagem) => {
    UI.marcarInvalido(campo(id), mensagem);
    valido = false;
  };

  const cnpj = UI.somenteNumeros(campoCnpj.value);
  const repetido = Dados.getColetoras().some(c => c.cnpj === cnpj && c.id !== idEdicao);
  if (!UI.validarCNPJ(cnpj)) erro('cnpj', 'CNPJ inválido.');
  else if (repetido) erro('cnpj', 'Já existe uma coletora cadastrada com este CNPJ.');

  const obrigatorios = {
    razaoSocial: 'Informe a razão social.',
    autorizacaoAnp: 'Informe o número de autorização da ANP.',
    logradouro: 'Informe a rua.',
    numero: 'Informe o número.',
    bairro: 'Informe o bairro.',
    cidade: 'Informe a cidade.'
  };
  Object.entries(obrigatorios).forEach(([id, mensagem]) => {
    if (!campo(id).value.trim()) erro(id, mensagem);
  });

  if (UI.somenteNumeros(campo('telefone').value).length < 10) erro('telefone', 'Informe o telefone com DDD.');
  if (!UI.validarEmail(campo('email').value)) erro('email', 'Digite um e-mail válido.');
  if (UI.somenteNumeros(campo('cep').value).length !== 8) erro('cep', 'O CEP deve ter 8 dígitos.');
  if (!/^[A-Za-z]{2}$/.test(campo('uf').value.trim())) erro('uf', 'Use a sigla com 2 letras.');

  if (switchPaga.checked) {
    const valor = Number(campoValorLitro.value);
    if (!valor || valor <= 0) erro('valorLitro', 'Informe quanto a coletora paga por litro.');
    else if (valor > 10) erro('valorLitro', 'Valor muito alto. Confira (ex.: 0,80).');
  }

  return valido;
}
