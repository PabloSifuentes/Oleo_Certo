const form = document.getElementById('formLogin');
const campoEmail = document.getElementById('email');
const campoSenha = document.getElementById('senha');
const btnOlho = document.getElementById('btnOlho');
const btnEntrar = document.getElementById('btnEntrar');
const alertaLogin = document.getElementById('alertaLogin');

btnOlho.addEventListener('click', () => {
  const mostrando = campoSenha.type === 'text';

  campoSenha.type = mostrando ? 'password' : 'text';

  btnOlho.innerHTML = `<i class="bi ${mostrando ? 'bi-eye' : 'bi-eye-slash'}" aria-hidden="true"></i>`;
  btnOlho.setAttribute('aria-label', mostrando ? 'Mostrar senha' : 'Ocultar senha');
  btnOlho.setAttribute('aria-pressed', String(!mostrando));
});

[campoEmail, campoSenha].forEach(campo => {
  campo.addEventListener('input', () => {
    UI.limparInvalido(campo);
    UI.limparAlerta(alertaLogin);
  });
});

form.addEventListener('submit', (evento) => {
  evento.preventDefault();
  UI.limparValidacao(form);
  UI.limparAlerta(alertaLogin);

  let valido = true;

  if (!campoEmail.value.trim()) {
    UI.marcarInvalido(campoEmail, 'Informe o e-mail.');
    valido = false;
  } else if (!UI.validarEmail(campoEmail.value)) {
    UI.marcarInvalido(campoEmail, 'Digite um e-mail válido. Ex.: voce@oficina.com.br');
    valido = false;
  }

  if (!campoSenha.value) {
    UI.marcarInvalido(campoSenha, 'Informe a senha.');
    valido = false;
  }

  if (!valido) {
    form.querySelector('.is-invalid').focus();
    return;
  }

  UI.carregandoBotao(btnEntrar, true, 'Entrando...');

  setTimeout(() => {
    if (Dados.autenticar(campoEmail.value, campoSenha.value)) {
      Dados.iniciarSessao(campoEmail.value.trim().toLowerCase());
      UI.toastDepois('Login realizado. Bem-vindo ao ÓleoCerto!', 'sucesso');
      window.location.href = 'dashboard.html';
    } else {
      UI.carregandoBotao(btnEntrar, false);
      UI.alerta(alertaLogin, 'E-mail ou senha incorretos. Confira os dados e tente novamente.', 'danger');
      campoSenha.select();
    }
  }, 600);
});
