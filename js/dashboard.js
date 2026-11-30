const trocas = Dados.getTrocas();
const coletas = Dados.getColetas();
const nivel = Dados.getNivelTambor();

const mesAtual = Dados.dataISO().slice(0, 7);

UI.alertaTambor(document.getElementById('alertaTambor'), nivel);

const trocasDoMes = trocas.filter(t => t.data.startsWith(mesAtual));
const litrosNoMes = trocasDoMes.reduce((soma, t) => soma + Number(t.litros), 0);

const coletasDoMes = coletas.filter(c => c.dataSolicitacao.startsWith(mesAtual));

const concluidas = coletas.filter(c => c.status === 'Concluída');
const receita = concluidas.reduce((soma, c) => soma + Number(c.valorRecebido), 0);

const litrosColetados = concluidas.reduce((soma, c) => soma + Number(c.volumeReal), 0);
const aguaProtegida = litrosColetados * 1000000;

const cards = [
  {
    icone: 'bi-droplet-half', cor: 'ambar', rotulo: 'Litros no mês',
    valor: UI.formatarLitros(litrosNoMes),
    detalhe: `${trocasDoMes.length} trocas registradas`
  },
  {
    icone: 'bi-truck', cor: 'grafite', rotulo: 'Coletas no mês',
    valor: coletasDoMes.length,
    detalhe: 'solicitadas este mês'
  },
  {
    icone: 'bi-cash-coin', cor: 'verde', rotulo: 'Receita com o óleo',
    valor: UI.formatarMoeda(receita),
    detalhe: `${concluidas.length} coletas concluídas`
  },
  {
    icone: 'bi-water', cor: 'verde-cheio', rotulo: 'Água protegida',
    valor: `${UI.formatarNumeroGrande(aguaProtegida)} L`,
    detalhe: `${UI.formatarLitros(litrosColetados)} destinados corretamente`
  }
];

document.getElementById('indicadores').innerHTML = cards.map(card => `
  <div class="card indicador">
    <div class="indicador-icone ${card.cor}"><i class="bi ${card.icone}" aria-hidden="true"></i></div>
    <div>
      <div class="indicador-rotulo">${card.rotulo}</div>
      <div class="indicador-valor">${card.valor}</div>
      <div class="small text-body-secondary">${card.detalhe}</div>
    </div>
  </div>`).join('');

document.getElementById('gaugeTambor').innerHTML = UI.gaugeTambor(nivel);

const livre = Math.max(nivel.capacidade - nivel.litros, 0);
document.getElementById('textoTambor').textContent = nivel.emAlerta
  ? `Atenção: restam apenas ${UI.formatarLitros(livre)} livres.`
  : `Ainda cabem ${UI.formatarLitros(livre)} no tambor.`;

const meses = [];
for (let i = 5; i >= 0; i--) {
  const data = new Date();
  data.setDate(1);
  data.setMonth(data.getMonth() - i);
  meses.push({
    chave: Dados.dataISO(data).slice(0, 7),
    rotulo: data.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' })
  });
}

const litrosPorMes = meses.map(mes =>
  trocas
    .filter(t => t.data.startsWith(mes.chave))
    .reduce((soma, t) => soma + Number(t.litros), 0)
);

const temaEscuro = document.documentElement.getAttribute('data-bs-theme') === 'dark';
Chart.defaults.color = temaEscuro ? '#FFFFFF' : '#2B2D31';
Chart.defaults.borderColor = temaEscuro ? 'rgba(255, 255, 255, .15)' : 'rgba(43, 45, 49, .1)';
Chart.defaults.font.family = 'Inter, system-ui, sans-serif';
Chart.defaults.font.size = 13;

new Chart(document.getElementById('graficoLitros'), {
  type: 'bar',
  data: {
    labels: meses.map(m => m.rotulo.replace(' de ', '/').replace('.', '')),
    datasets: [{
      label: 'Litros retirados',
      data: litrosPorMes,
      backgroundColor: '#F2A900',
      borderRadius: 6,
      maxBarThickness: 48
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (ctx) => ` ${ctx.parsed.y} litros` } }
    },
    scales: {
      y: { beginAtZero: true, title: { display: true, text: 'Litros' } },
      x: { grid: { display: false } }
    }
  }
});
