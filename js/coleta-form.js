const formColeta = document.getElementById('formColeta');
const selectColetora = document.getElementById('coletoraId');
const campoData = document.getElementById('dataPrevista');
const campoVolume = document.getElementById('volumeEstimado');
const btnSalvarColeta = document.getElementById('btnSalvar');

const hoje = Dados.dataISO();
const nivel = Dados.getNivelTambor();
const todasColetoras = Dados.getColetoras();

const idEdicao = new URLSearchParams(window.location.search).get('id');
const coletaEditada = idEdicao ? Dados.getColetas().find(c => c.id === idEdicao) : null;

if (idEdicao && (!coletaEditada || coletaEditada.status === 'Concluída')) {
  UI.toastDepois('Esta coleta não pode ser editada (não existe ou já foi concluída).', 'erro');
  window.location.replace('coletas.html');
}

const opcoes = todasColetoras.filter(c => c.ativa || (coletaEditada && c.id === coletaEditada.coletoraId));

opcoes.forEach(c => {
  const pagamento = c.pagaOleo ? `${UI.formatarMoeda(c.valorLitro)}/L` : 'não paga';
  selectColetora.insertAdjacentHTML('beforeend',
    `<option value="${c.id}">${c.razaoSocial} · ${c.cidade}/${c.uf} (${pagamento})${c.ativa ? '' : ' — inativa'}</option>`);
});

if (opcoes.length === 0) {
  UI.alerta(document.getElementById('alertaColetoras'),
    'Não há coletoras ativas. <a href="coletora-form.html" class="alert-link">Cadastre uma coletora</a> antes de solicitar a coleta.',
    'warning');
  btnSalvarColeta.disabled = true;
}

if (coletaEditada) {
  document.documentElement.dataset.titulo = 'Editar coleta';
  document.title = 'Editar coleta · ÓleoCerto';
  document.getElementById('tituloForm').textContent = `Editando coleta (${coletaEditada.status})`;
  btnSalvarColeta.innerHTML = '<i class="bi bi-check-lg me-1" aria-hidden="true"></i> Salvar alterações';

  selectColetora.value = coletaEditada.coletoraId;
  campoData.value = coletaEditada.dataPrevista;
  campoVolume.value = coletaEditada.volumeEstimado;
} else {
  campoVolume.value = nivel.litros || '';
  campoData.value = '';
}
campoData.min = coletaEditada ? coletaEditada.dataSolicitacao : hoje;

document.getElementById('gaugeTambor').innerHTML = UI.gaugeTambor(nivel);

function atualizarReceita() {
  const coletora = todasColetoras.find(c => c.id === selectColetora.value);
  const volume = Number(campoVolume.value) || 0;
  const elValor = document.getElementById('receitaEstimada');
  const elCalculo = document.getElementById('calculoReceita');

  if (!coletora) {
    elValor.textContent = UI.formatarMoeda(0);
    elCalculo.textContent = 'Escolha a coletora para calcular.';
    return;
  }

  if (!coletora.pagaOleo) {
    elValor.textContent = UI.formatarMoeda(0);
    elCalculo.textContent = 'Esta coletora não paga pelo óleo (coleta gratuita).';
    return;
  }

  elValor.textContent = UI.formatarMoeda(volume * coletora.valorLitro);
  elCalculo.textContent = `${UI.formatarLitros(volume)} × ${UI.formatarMoeda(coletora.valorLitro)}/L`;
}

selectColetora.addEventListener('change', atualizarReceita);
campoVolume.addEventListener('input', atualizarReceita);
atualizarReceita();

[selectColetora, campoData, campoVolume].forEach(campo => {
  campo.addEventListener('input', () => UI.limparInvalido(campo));
  campo.addEventListener('change', () => UI.limparInvalido(campo));
});

formColeta.addEventListener('submit', (evento) => {
  evento.preventDefault();
  UI.limparValidacao(formColeta);

  if (!validarColeta()) {
    formColeta.querySelector('.is-invalid').focus();
    return;
  }

  UI.carregandoBotao(btnSalvarColeta, true, 'Enviando...');

  setTimeout(() => {
    const coletas = Dados.getColetas();
    const dados = {
      coletoraId: selectColetora.value,
      dataPrevista: campoData.value,
      volumeEstimado: Number(campoVolume.value)
    };

    if (coletaEditada) {
      const indice = coletas.findIndex(c => c.id === coletaEditada.id);
      coletas[indice] = { ...coletaEditada, ...dados };
    } else {
      coletas.push({
        id: Dados.gerarId(),
        status: 'Pendente',
        dataSolicitacao: hoje,
        ...dados,
        dataConclusao: '', volumeReal: 0, valorRecebido: 0, certificado: ''
      });
    }
    Dados.salvarColetas(coletas);

    UI.toastDepois(coletaEditada ? 'Coleta atualizada com sucesso!' : 'Coleta solicitada com sucesso! Status: Pendente.', 'sucesso');
    window.location.href = 'coletas.html';
  }, 400);
});

function validarColeta() {
  let valido = true;
  const erro = (campo, mensagem) => {
    UI.marcarInvalido(campo, mensagem);
    valido = false;
  };

  if (!selectColetora.value) erro(selectColetora, 'Escolha a coletora.');

  if (!campoData.value) erro(campoData, 'Informe a data desejada.');
  else if (campoData.value < campoData.min) erro(campoData, 'A data não pode ser anterior a hoje.');

  const volume = Number(campoVolume.value);
  if (!volume || volume <= 0) erro(campoVolume, 'Informe o volume estimado em litros.');

  return valido;
}
