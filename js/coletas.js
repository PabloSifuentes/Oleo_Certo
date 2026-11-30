const corpoColetas = document.getElementById('corpoColetas');
const coletorasCadastradas = Dados.getColetoras();
let tabelaColetas = null;

const coletoraDa = (coleta) => coletorasCadastradas.find(c => c.id === coleta.coletoraId) || {};

const valorEstimado = (coleta) => {
  const coletora = coletoraDa(coleta);
  return coletora.pagaOleo ? coleta.volumeEstimado * coletora.valorLitro : 0;
};

function montarTabelaColetas() {
  if (tabelaColetas) tabelaColetas.destroy();

  corpoColetas.innerHTML = Dados.getColetas().map(coleta => {
    const concluida = coleta.status === 'Concluída';
    const dataColeta = concluida ? coleta.dataConclusao : coleta.dataPrevista;
    const volume = concluida ? coleta.volumeReal : coleta.volumeEstimado;
    const valor = concluida ? coleta.valorRecebido : valorEstimado(coleta);
    const aprox = concluida ? '' : '≈ ';

    return `
      <tr data-id="${coleta.id}">
        <td data-order="${coleta.dataSolicitacao}">${UI.formatarData(coleta.dataSolicitacao)}</td>
        <td>${coletoraDa(coleta).razaoSocial || '—'}</td>
        <td data-order="${dataColeta}">${UI.formatarData(dataColeta)}</td>
        <td class="text-end text-nowrap" data-order="${volume}">${aprox}${UI.formatarLitros(volume)}</td>
        <td class="text-end text-nowrap" data-order="${valor}">${aprox}${UI.formatarMoeda(valor)}</td>
        <td>${UI.badgeStatus(coleta.status)}</td>
        <td class="text-nowrap">${concluida
          ? `<i class="bi bi-patch-check-fill text-success me-1" aria-hidden="true"></i>${coleta.certificado}`
          : '—'}</td>
        <td class="text-end text-nowrap">${botoesDeAcao(coleta)}</td>
      </tr>`;
  }).join('');

  tabelaColetas = criarTabela('#tabelaColetas', 'Coletas de óleo', { order: [[0, 'desc']] });
}

function botoesDeAcao(coleta) {
  const nome = coletoraDa(coleta).razaoSocial;
  let botoes = '';

  if (coleta.status === 'Pendente') {
    botoes += `
      <button type="button" class="btn btn-sm btn-outline-primary btn-agendar"
              aria-label="Agendar coleta com ${nome}" title="Agendar">
        <i class="bi bi-calendar-check" aria-hidden="true"></i>
      </button>`;
  }
  if (coleta.status === 'Agendada') {
    botoes += `
      <button type="button" class="btn btn-sm btn-success btn-concluir"
              aria-label="Concluir coleta com ${nome}" title="Concluir coleta">
        <i class="bi bi-check2-circle" aria-hidden="true"></i>
      </button>`;
  }
  if (coleta.status !== 'Concluída') {
    botoes += `
      <a href="coleta-form.html?id=${coleta.id}" class="btn btn-sm btn-outline-secondary"
         aria-label="Editar coleta com ${nome}" title="Editar">
        <i class="bi bi-pencil" aria-hidden="true"></i>
      </a>`;
  }
  botoes += `
    <button type="button" class="btn btn-sm btn-outline-danger btn-excluir"
            aria-label="Excluir coleta com ${nome}" title="Excluir">
      <i class="bi bi-trash" aria-hidden="true"></i>
    </button>`;

  return botoes;
}

montarTabelaColetas();

corpoColetas.addEventListener('click', (evento) => {
  const botao = evento.target.closest('button');
  if (!botao) return;

  const id = botao.closest('tr').dataset.id;
  const coleta = Dados.getColetas().find(c => c.id === id);

  if (botao.classList.contains('btn-agendar')) agendarColeta(coleta);
  if (botao.classList.contains('btn-concluir')) abrirModalConcluir(coleta);
  if (botao.classList.contains('btn-excluir')) excluirColeta(coleta);
});

function atualizarColeta(coletaAlterada) {
  const coletas = Dados.getColetas().map(c => c.id === coletaAlterada.id ? coletaAlterada : c);
  Dados.salvarColetas(coletas);
  montarTabelaColetas();
}

async function agendarColeta(coleta) {
  const nome = coletoraDa(coleta).razaoSocial;
  const confirmou = await UI.confirmar({
    titulo: 'Agendar coleta',
    mensagem: `Confirmar com <strong>${nome}</strong> a coleta de
               ${UI.formatarLitros(coleta.volumeEstimado)} em <strong>${UI.formatarData(coleta.dataPrevista)}</strong>?`,
    textoBotao: 'Agendar',
    corBotao: 'primary'
  });
  if (!confirmou) return;

  atualizarColeta({ ...coleta, status: 'Agendada' });
  UI.toast(`Coleta agendada com ${nome} para ${UI.formatarData(coleta.dataPrevista)}.`, 'sucesso');
}

const modalConcluir = new bootstrap.Modal(document.getElementById('modalConcluir'));
const formConcluir = document.getElementById('formConcluir');
const campoVolumeReal = document.getElementById('volumeReal');
const campoValorRecebido = document.getElementById('valorRecebido');
const campoDataConclusao = document.getElementById('dataConclusao');
const campoCertificado = document.getElementById('certificado');
let coletaEmConclusao = null;

function abrirModalConcluir(coleta) {
  coletaEmConclusao = coleta;
  const coletora = coletoraDa(coleta);
  UI.limparValidacao(formConcluir);

  document.getElementById('resumoConcluir').innerHTML =
    `Coleta com <strong>${coletora.razaoSocial}</strong>, agendada para
     ${UI.formatarData(coleta.dataPrevista)} (estimativa: ${UI.formatarLitros(coleta.volumeEstimado)}).`;

  campoVolumeReal.value = coleta.volumeEstimado;
  campoValorRecebido.value = valorEstimado(coleta).toFixed(2);
  campoDataConclusao.value = Dados.dataISO();
  campoDataConclusao.min = coleta.dataSolicitacao;
  campoDataConclusao.max = Dados.dataISO();
  campoCertificado.value = '';
  atualizarDicaValor();
  atualizarDicaSaldo();

  modalConcluir.show();
}

campoVolumeReal.addEventListener('input', () => {
  const coletora = coletoraDa(coletaEmConclusao);
  if (coletora.pagaOleo) {
    campoValorRecebido.value = ((Number(campoVolumeReal.value) || 0) * coletora.valorLitro).toFixed(2);
  }
  atualizarDicaValor();
  atualizarDicaSaldo();
});

function atualizarDicaSaldo() {
  const nivel = Dados.getNivelTambor();
  const volume = Number(campoVolumeReal.value) || 0;
  const sobra = Math.max(Math.round((nivel.litros - volume) * 10) / 10, 0);
  const aviso = volume > nivel.litros
    ? ' (volume maior que o registrado: o tambor ficará vazio)'
    : '';
  document.getElementById('dicaSaldo').innerHTML =
    `Tambor agora: <strong>${UI.formatarLitros(nivel.litros)}</strong> →
     depois da coleta: <strong>${UI.formatarLitros(sobra)}</strong>${aviso}.`;
}

function atualizarDicaValor() {
  const coletora = coletoraDa(coletaEmConclusao);
  document.getElementById('dicaValor').textContent = coletora.pagaOleo
    ? `Sugestão: volume × ${UI.formatarMoeda(coletora.valorLitro)}/L`
    : 'Esta coletora não paga pelo óleo (R$ 0,00).';
}

document.getElementById('modalConcluir').addEventListener('shown.bs.modal', () => campoCertificado.focus());

formConcluir.querySelectorAll('input').forEach(input => {
  input.addEventListener('input', () => UI.limparInvalido(input));
});

formConcluir.addEventListener('submit', (evento) => {
  evento.preventDefault();
  UI.limparValidacao(formConcluir);

  let valido = true;
  const erro = (campo, mensagem) => { UI.marcarInvalido(campo, mensagem); valido = false; };

  if (!(Number(campoVolumeReal.value) > 0)) erro(campoVolumeReal, 'Informe o volume coletado.');
  if (campoValorRecebido.value === '' || Number(campoValorRecebido.value) < 0) {
    erro(campoValorRecebido, 'Informe o valor recebido (pode ser 0).');
  }
  const data = campoDataConclusao.value;
  if (!data) erro(campoDataConclusao, 'Informe a data da coleta.');
  else if (data > campoDataConclusao.max) erro(campoDataConclusao, 'A data não pode ser no futuro.');
  else if (data < campoDataConclusao.min) erro(campoDataConclusao, 'A data é anterior à solicitação.');
  if (campoCertificado.value.trim().length < 3) erro(campoCertificado, 'Informe o número do certificado (CCO).');

  if (!valido) {
    formConcluir.querySelector('.is-invalid').focus();
    return;
  }

  atualizarColeta({
    ...coletaEmConclusao,
    status: 'Concluída',
    volumeReal: Number(campoVolumeReal.value),
    valorRecebido: Number(campoValorRecebido.value),
    dataConclusao: data,
    concluidaEm: Date.now(),
    certificado: campoCertificado.value.trim()
  });

  modalConcluir.hide();
  montarCabecalho();

  const restante = Dados.getNivelTambor().litros;
  UI.toast(
    `Coleta concluída! Certificado ${campoCertificado.value.trim()} registrado. ` +
    (restante > 0 ? `Restam ${UI.formatarLitros(restante)} no tambor.` : 'Tambor zerado.'),
    'sucesso'
  );
});

async function excluirColeta(coleta) {
  const nome = coletoraDa(coleta).razaoSocial;
  const aviso = coleta.status === 'Concluída'
    ? '<br><small class="text-danger">Esta coleta está concluída: o certificado sai do relatório e o nível do tambor será recalculado.</small>'
    : '<br><small class="text-body-secondary">Esta ação não pode ser desfeita.</small>';

  const confirmou = await UI.confirmar({
    titulo: 'Excluir coleta',
    mensagem: `Deseja excluir a coleta com <strong>${nome}</strong>
               (${UI.badgeStatus(coleta.status)})?${aviso}`,
    textoBotao: 'Excluir'
  });
  if (!confirmou) return;

  Dados.salvarColetas(Dados.getColetas().filter(c => c.id !== coleta.id));
  montarTabelaColetas();
  montarCabecalho();
  UI.toast(`Coleta com ${nome} excluída.`, 'erro');
}
