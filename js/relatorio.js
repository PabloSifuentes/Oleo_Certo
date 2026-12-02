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
    { icone: 'bi-droplet-half', cor: 'ambar', rotulo: 'Óleo gerado',
      valor: UI.formatarLitros(litrosGerados), detalhe: `${trocas.length} trocas registradas` },
    { icone: 'bi-recycle', cor: 'verde', rotulo: 'Óleo destinado',
      valor: UI.formatarLitros(litrosColetados), detalhe: `${coletas.length} coletas com certificado` },
    { icone: 'bi-cash-coin', cor: 'verde', rotulo: 'Receita com o óleo',
      valor: UI.formatarMoeda(receita), detalhe: 'valor recebido das coletoras' },
    { icone: 'bi-water', cor: 'verde-cheio', rotulo: 'Água protegida',
      valor: `${UI.formatarNumeroGrande(Dados.aguaProtegida(litrosColetados))} L`, detalhe: '1 L de óleo = 1 milhão de L de água' }
  ];
  document.getElementById('totaisRelatorio').innerHTML = totais.map(card => UI.cardIndicador(card)).join('');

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

UI.limparErroAoDigitar(formFiltro);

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
