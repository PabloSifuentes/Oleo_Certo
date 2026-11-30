const formFiltro = document.getElementById('formFiltro');
const campoInicio = document.getElementById('dataInicio');
const campoFim = document.getElementById('dataFim');

const umAnoAtras = new Date();
umAnoAtras.setFullYear(umAnoAtras.getFullYear() - 1);
campoInicio.value = Dados.dataISO(umAnoAtras);
campoFim.value = Dados.dataISO();
campoFim.max = Dados.dataISO();

function gerarRelatorio(inicio, fim) {
  const oficina = Dados.getOficina();
  const coletoras = Dados.getColetoras();
  const noPeriodo = (data) => data >= inicio && data <= fim;

  const trocas = Dados.getTrocas().filter(t => noPeriodo(t.data));
  const coletas = Dados.getColetas()
    .filter(c => c.status === 'Concluída' && noPeriodo(c.dataConclusao))
    .sort((a, b) => a.dataConclusao.localeCompare(b.dataConclusao));

  const litrosGerados = trocas.reduce((soma, t) => soma + Number(t.litros), 0);
  const litrosColetados = coletas.reduce((soma, c) => soma + Number(c.volumeReal), 0);
  const receita = coletas.reduce((soma, c) => soma + Number(c.valorRecebido), 0);

  const dados = [
    ['Oficina', `${oficina.nomeFantasia} (${oficina.razaoSocial})`],
    ['CNPJ', UI.formatarCNPJ(oficina.cnpj)],
    ['Endereço', `${oficina.logradouro}, ${oficina.numero} – ${oficina.bairro}, ${oficina.cidade}/${oficina.uf}`],
    ['Período', `${UI.formatarData(inicio)} a ${UI.formatarData(fim)}`]
  ];
  document.getElementById('dadosRelatorio').innerHTML = dados
    .map(([rotulo, valor]) => `<dt>${rotulo}</dt><dd>${valor}</dd>`).join('');

  const totais = [
    ['bi-droplet-half', 'ambar', 'Óleo gerado', UI.formatarLitros(litrosGerados), `${trocas.length} trocas registradas`],
    ['bi-recycle', 'verde', 'Óleo destinado', UI.formatarLitros(litrosColetados), `${coletas.length} coletas com certificado`],
    ['bi-cash-coin', 'grafite', 'Receita', UI.formatarMoeda(receita), 'valor recebido das coletoras'],
    ['bi-water', 'verde-cheio', 'Água protegida', `${UI.formatarNumeroGrande(litrosColetados * 1000000)} L`, '1 L de óleo = 1 milhão de L de água']
  ];
  document.getElementById('totaisRelatorio').innerHTML = totais.map(([icone, cor, rotulo, valor, detalhe]) => `
    <div class="card indicador">
      <div class="indicador-icone ${cor}"><i class="bi ${icone}" aria-hidden="true"></i></div>
      <div>
        <div class="indicador-rotulo">${rotulo}</div>
        <div class="indicador-valor">${valor}</div>
        <div class="small text-body-secondary">${detalhe}</div>
      </div>
    </div>`).join('');

  const corpo = document.getElementById('corpoRelatorio');
  if (coletas.length === 0) {
    corpo.innerHTML = `
      <tr><td colspan="7" class="text-center text-body-secondary py-4">
        Nenhuma coleta concluída neste período.
      </td></tr>`;
  } else {
    corpo.innerHTML = coletas.map(c => {
      const coletora = coletoras.find(x => x.id === c.coletoraId) || {};
      return `
        <tr>
          <td class="text-nowrap">${UI.formatarData(c.dataConclusao)}</td>
          <td>${coletora.razaoSocial || '—'}</td>
          <td class="text-nowrap">${UI.formatarCNPJ(coletora.cnpj)}</td>
          <td class="text-nowrap">${coletora.autorizacaoAnp || '—'}</td>
          <td class="text-end text-nowrap">${UI.formatarLitros(c.volumeReal)}</td>
          <td class="text-end text-nowrap">${UI.formatarMoeda(c.valorRecebido)}</td>
          <td class="text-nowrap fw-semibold">${c.certificado}</td>
        </tr>`;
    }).join('');
  }

  document.getElementById('rodapeRelatorio').innerHTML = `
    <tr class="fw-bold">
      <td colspan="4">Total</td>
      <td class="text-end">${UI.formatarLitros(litrosColetados)}</td>
      <td class="text-end">${UI.formatarMoeda(receita)}</td>
      <td></td>
    </tr>`;

  document.getElementById('geradoEm').textContent =
    `Relatório gerado pelo ÓleoCerto em ${new Date().toLocaleString('pt-BR')}.`;
}

[campoInicio, campoFim].forEach(campo => campo.addEventListener('input', () => UI.limparInvalido(campo)));

formFiltro.addEventListener('submit', (evento) => {
  evento.preventDefault();
  UI.limparValidacao(formFiltro);

  let valido = true;
  if (!campoInicio.value) { UI.marcarInvalido(campoInicio, 'Informe a data inicial.'); valido = false; }
  if (!campoFim.value) { UI.marcarInvalido(campoFim, 'Informe a data final.'); valido = false; }
  if (valido && campoInicio.value > campoFim.value) {
    UI.marcarInvalido(campoFim, 'A data final deve ser depois da inicial.');
    valido = false;
  }
  if (!valido) {
    formFiltro.querySelector('.is-invalid').focus();
    return;
  }

  gerarRelatorio(campoInicio.value, campoFim.value);
  UI.toast('Relatório atualizado para o período escolhido.', 'sucesso');
});

document.getElementById('btnImprimir').addEventListener('click', () => window.print());

window.addEventListener('beforeprint', () => document.documentElement.setAttribute('data-bs-theme', 'light'));
window.addEventListener('afterprint', () => document.documentElement.setAttribute('data-bs-theme', Dados.getConfig().tema));

gerarRelatorio(campoInicio.value, campoFim.value);
