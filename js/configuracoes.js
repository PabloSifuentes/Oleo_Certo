const config = Dados.getConfig();
const oficina = Dados.getOficina();
const campo = (id) => document.getElementById(id);

const switchTema = campo('switchTema');
switchTema.checked = config.tema === 'dark';

switchTema.addEventListener('change', () => {
  const tema = switchTema.checked ? 'dark' : 'light';

  document.documentElement.setAttribute('data-bs-theme', tema);

  Dados.salvarConfig({ ...Dados.getConfig(), tema });

  UI.toast(tema === 'dark' ? 'Modo escuro ativado.' : 'Modo claro ativado.', 'sucesso');
});

const formTambor = campo('formTambor');
campo('capacidadeTambor').value = config.capacidadeTambor;
campo('alertaPercentual').value = config.alertaPercentual;

formTambor.addEventListener('submit', (evento) => {
  evento.preventDefault();
  UI.limparValidacao(formTambor);

  const capacidade = Number(campo('capacidadeTambor').value);
  const alerta = Number(campo('alertaPercentual').value);
  let valido = true;

  if (!Number.isInteger(capacidade) || capacidade < 20 || capacidade > 5000) {
    UI.marcarInvalido(campo('capacidadeTambor'), 'Informe uma capacidade entre 20 e 5.000 litros.');
    valido = false;
  }
  if (!Number.isInteger(alerta) || alerta < 10 || alerta > 100) {
    UI.marcarInvalido(campo('alertaPercentual'), 'Informe um percentual entre 10 e 100.');
    valido = false;
  }
  if (!valido) {
    formTambor.querySelector('.is-invalid').focus();
    return;
  }

  Dados.salvarConfig({ ...Dados.getConfig(), capacidadeTambor: capacidade, alertaPercentual: alerta });
  montarCabecalho();

  const nivel = Dados.getNivelTambor();
  UI.toast(`Tambor salvo: ${capacidade} L, alerta em ${alerta}%. Nível atual: ${nivel.percentual}%.`, 'sucesso');
});

const formOficina = campo('formOficina');
campo('nomeFantasia').value = oficina.nomeFantasia;
campo('email').value = oficina.email;

campo('dadosFixos').innerHTML = `
  <strong>CNPJ:</strong> ${UI.formatarCNPJ(oficina.cnpj)}<br>
  <strong>Razão social:</strong> ${oficina.razaoSocial}<br>
  <strong>Cidade:</strong> ${oficina.cidade}/${oficina.uf}`;

formOficina.querySelectorAll('input').forEach(input => {
  input.addEventListener('input', () => UI.limparInvalido(input));
});
formTambor.querySelectorAll('input').forEach(input => {
  input.addEventListener('input', () => UI.limparInvalido(input));
});

formOficina.addEventListener('submit', (evento) => {
  evento.preventDefault();
  UI.limparValidacao(formOficina);

  const nome = campo('nomeFantasia').value.trim();
  const email = campo('email').value.trim().toLowerCase();
  let valido = true;

  if (nome.length < 2) {
    UI.marcarInvalido(campo('nomeFantasia'), 'Informe o nome fantasia.');
    valido = false;
  }
  if (!UI.validarEmail(email)) {
    UI.marcarInvalido(campo('email'), 'Digite um e-mail válido. Ex.: contato@suaoficina.com.br');
    valido = false;
  }
  if (!valido) {
    formOficina.querySelector('.is-invalid').focus();
    return;
  }

  Dados.salvarOficina({ ...Dados.getOficina(), nomeFantasia: nome, email });
  montarMenu();
  UI.toast('Dados da oficina salvos com sucesso!', 'sucesso');
});

campo('btnRestaurar').addEventListener('click', async () => {
  const confirmou = await UI.confirmar({
    titulo: 'Restaurar dados de demonstração',
    mensagem: `Todas as trocas, coletas, coletoras e os dados da oficina serão
               <strong>substituídos</strong> pelos exemplos.<br>
               <small class="text-body-secondary">Esta ação não pode ser desfeita.</small>`,
    textoBotao: 'Restaurar'
  });
  if (!confirmou) return;

  Dados.restaurarDemo();
  UI.toastDepois('Dados de demonstração restaurados.', 'sucesso');
  window.location.reload();
});
