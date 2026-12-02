const UI = {
  toast(mensagem, tipo = 'sucesso') {
    const icones = {
      sucesso: 'bi-check-circle-fill',
      erro: 'bi-x-octagon-fill',
      aviso: 'bi-exclamation-triangle-fill',
      info: 'bi-info-circle-fill'
    };

    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${tipo}`;
    toast.setAttribute('role', tipo === 'erro' ? 'alert' : 'status');
    toast.setAttribute('aria-live', tipo === 'erro' ? 'assertive' : 'polite');
    toast.setAttribute('aria-atomic', 'true');
    toast.innerHTML = `
      <div class="d-flex align-items-center">
        <div class="toast-body d-flex align-items-center gap-2">
          <i class="bi ${icones[tipo]} fs-5" aria-hidden="true"></i>
          <span>${mensagem}</span>
        </div>
        <button type="button" class="btn-close ${tipo === 'aviso' ? '' : 'btn-close-white'} me-2 m-auto"
                data-bs-dismiss="toast" aria-label="Fechar"></button>
      </div>`;
    container.appendChild(toast);

    const bsToast = new bootstrap.Toast(toast, { delay: 4000 });
    toast.addEventListener('hidden.bs.toast', () => toast.remove());
    bsToast.show();
  },

  toastDepois(mensagem, tipo = 'sucesso') {
    if (typeof semSessao !== 'undefined' && semSessao) return;
    sessionStorage.setItem(CHAVE_AVISO, JSON.stringify({ mensagem, tipo }));
  },

  mostrarToastPendente() {
    const texto = sessionStorage.getItem(CHAVE_AVISO);
    if (texto) {
      sessionStorage.removeItem(CHAVE_AVISO);
      const { mensagem, tipo } = JSON.parse(texto);
      this.toast(mensagem, tipo);
    }
  },

  confirmar({ titulo = 'Confirmar exclusão', mensagem = 'Tem certeza?', textoBotao = 'Excluir', corBotao = 'danger' } = {}) {
    return new Promise((resolve) => {
      const modal = document.createElement('div');
      modal.className = 'modal fade';
      modal.tabIndex = -1;
      modal.setAttribute('aria-labelledby', 'tituloConfirmacao');
      modal.innerHTML = `
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h2 class="modal-title fs-5" id="tituloConfirmacao">
                <i class="bi bi-exclamation-triangle text-${corBotao} me-1" aria-hidden="true"></i> ${titulo}
              </h2>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
            </div>
            <div class="modal-body">${mensagem}</div>
            <div class="modal-footer">
              <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancelar</button>
              <button type="button" class="btn btn-${corBotao}" data-confirmar>${textoBotao}</button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(modal);

      const bsModal = new bootstrap.Modal(modal);
      let confirmou = false;

      modal.querySelector('[data-confirmar]').addEventListener('click', () => {
        confirmou = true;
        bsModal.hide();
      });

      modal.addEventListener('hidden.bs.modal', () => {
        modal.remove();
        resolve(confirmou);
      });

      bsModal.show();
    });
  },

  carregandoBotao(botao, carregando, texto = 'Aguarde...') {
    if (carregando) {
      botao.dataset.textoOriginal = botao.innerHTML;
      botao.disabled = true;
      botao.innerHTML = `<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                         <span role="status">${texto}</span>`;
    } else {
      botao.disabled = false;
      botao.innerHTML = botao.dataset.textoOriginal || botao.innerHTML;
    }
  },

  alerta(container, mensagem, tipo = 'danger') {
    const icones = { danger: 'bi-x-octagon', warning: 'bi-exclamation-triangle', success: 'bi-check-circle', info: 'bi-info-circle' };
    container.innerHTML = `
      <div class="alert alert-${tipo} d-flex align-items-center gap-2 mb-3" role="alert">
        <i class="bi ${icones[tipo]}" aria-hidden="true"></i>
        <div>${mensagem}</div>
      </div>`;
  },

  limparAlerta(container) {
    container.innerHTML = '';
  },

  marcarInvalido(campo, mensagem) {
    campo.classList.add('is-invalid');
    campo.setAttribute('aria-invalid', 'true');

    const grupo = campo.closest('.input-group') || campo;
    let feedback = grupo.parentElement.querySelector('.invalid-feedback');
    if (!feedback) {
      feedback = document.createElement('div');
      feedback.className = 'invalid-feedback';
      grupo.insertAdjacentElement('afterend', feedback);
    }
    feedback.id = feedback.id || campo.id + 'Erro';
    feedback.textContent = mensagem;
    feedback.classList.add('d-block');
    campo.setAttribute('aria-describedby', feedback.id);
  },

  limparInvalido(campo) {
    campo.classList.remove('is-invalid');
    campo.removeAttribute('aria-invalid');
    const feedback = document.getElementById(campo.getAttribute('aria-describedby'));
    feedback?.classList.remove('d-block');
  },

  limparValidacao(form) {
    form.querySelectorAll('.is-invalid').forEach(campo => this.limparInvalido(campo));
  },

  limparErroAoDigitar(container) {
    container.querySelectorAll('input, select, textarea').forEach(campo => {
      campo.addEventListener('input', () => this.limparInvalido(campo));
      campo.addEventListener('change', () => this.limparInvalido(campo));
    });
  },

  validarEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  },

  validarCNPJ(cnpj) {
    const numeros = this.somenteNumeros(cnpj);
    if (numeros.length !== 14 || /^(\d)\1+$/.test(numeros)) return false;

    const calcularDigito = (base, pesos) => {
      const soma = pesos.reduce((total, peso, i) => total + Number(base[i]) * peso, 0);
      const resto = soma % 11;
      return resto < 2 ? 0 : 11 - resto;
    };

    const dv1 = calcularDigito(numeros, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
    const dv2 = calcularDigito(numeros, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);

    return dv1 === Number(numeros[12]) && dv2 === Number(numeros[13]);
  },

  somenteNumeros(texto) {
    return String(texto || '').replace(/\D/g, '');
  },

  formatarCNPJ(cnpj) {
    return this.somenteNumeros(cnpj)
      .slice(0, 14)
      .replace(/^(\d{2})(\d)/, '$1.$2')
      .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  },

  formatarCEP(cep) {
    return this.somenteNumeros(cep)
      .slice(0, 8)
      .replace(/^(\d{5})(\d)/, '$1-$2');
  },

  formatarTelefone(telefone) {
    const n = this.somenteNumeros(telefone).slice(0, 11);
    if (n.length <= 2) return n.replace(/^(\d{1,2})/, '($1');
    if (n.length <= 6) return n.replace(/^(\d{2})(\d+)/, '($1) $2');
    if (n.length <= 10) return n.replace(/^(\d{2})(\d{4})(\d+)/, '($1) $2-$3');
    return n.replace(/^(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  },

  aplicarMascara(campo, tipo) {
    const formatadores = {
      cnpj: (v) => this.formatarCNPJ(v),
      cep: (v) => this.formatarCEP(v),
      telefone: (v) => this.formatarTelefone(v)
    };
    campo.addEventListener('input', () => {
      campo.value = formatadores[tipo](campo.value);
    });
  },

  formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  },

  formatarData(dataISO) {
    if (!dataISO) return '—';
    const [ano, mes, dia] = dataISO.split('-');
    return `${dia}/${mes}/${ano}`;
  },

  formatarLitros(litros) {
    return `${Number(litros || 0).toLocaleString('pt-BR')} L`;
  },

  formatarNumeroGrande(numero) {
    const umDecimal = { maximumFractionDigits: 1 };
    if (numero >= 1e9) return `${(numero / 1e9).toLocaleString('pt-BR', umDecimal)} bilhões`;
    if (numero >= 1e6) return `${(numero / 1e6).toLocaleString('pt-BR', umDecimal)} milhões`;
    return numero.toLocaleString('pt-BR');
  },

  cardIndicador({ icone, cor, rotulo, valor, detalhe }) {
    return `
      <div class="card indicador">
        <div class="indicador-icone ${cor}"><i class="bi ${icone}" aria-hidden="true"></i></div>
        <div>
          <div class="indicador-rotulo">${rotulo}</div>
          <div class="indicador-valor">${valor}</div>
          <div class="small text-body-secondary">${detalhe}</div>
        </div>
      </div>`;
  },

  badgeStatus(status) {
    const cores = { 'Pendente': 'text-bg-warning', 'Agendada': 'badge-agendada', 'Concluída': 'text-bg-success' };
    const icones = { 'Pendente': 'bi-hourglass-split', 'Agendada': 'bi-calendar-check', 'Concluída': 'bi-check-circle' };
    return `<span class="badge ${cores[status] || 'text-bg-secondary'}">
              <i class="bi ${icones[status] || 'bi-question-circle'} me-1" aria-hidden="true"></i>${status}</span>`;
  },

  corDoTambor(nivel) {
    if (nivel.emAlerta) return 'perigo';
    if (nivel.percentual >= 60) return 'atencao';
    return 'ok';
  },

  gaugeTambor(nivel) {
    const pct = Math.min(nivel.percentual, 100);
    return `
      <div class="gauge gauge-${this.corDoTambor(nivel)}" style="--pct: ${pct}"
           role="img" aria-label="Tambor com ${nivel.percentual}% da capacidade:
           ${nivel.litros} de ${nivel.capacidade} litros">
        <div class="gauge-texto" aria-hidden="true">
          <strong>${nivel.percentual}%</strong>
          <span>${this.formatarLitros(nivel.litros)} de ${this.formatarLitros(nivel.capacidade)}</span>
        </div>
      </div>`;
  },

  alertaTambor(container, nivel) {
    if (!nivel.emAlerta) {
      container.innerHTML = '';
      return;
    }
    container.innerHTML = `
      <div class="alert alert-danger alerta-tambor d-flex flex-wrap align-items-center gap-3" role="alert">
        <i class="bi bi-exclamation-triangle-fill fs-3" aria-hidden="true"></i>
        <div class="flex-grow-1">
          <strong>Tambor em ${nivel.percentual}% da capacidade!</strong><br>
          São ${this.formatarLitros(nivel.litros)} de ${this.formatarLitros(nivel.capacidade)}.
          Solicite a coleta para não ultrapassar o limite.
        </div>
        <a href="coleta-form.html" class="btn btn-danger">
          <i class="bi bi-truck me-1" aria-hidden="true"></i> Solicitar coleta
        </a>
      </div>`;
  }
};
