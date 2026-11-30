const nivel = Dados.getNivelTambor();
const config = Dados.getConfig();

UI.alertaTambor(document.getElementById('alertaTambor'), nivel);

document.getElementById('gaugeTambor').innerHTML = UI.gaugeTambor(nivel);

const livre = Math.max(nivel.capacidade - nivel.litros, 0);
const resumo = [
  ['Nível atual', UI.formatarLitros(nivel.litros)],
  ['Capacidade', UI.formatarLitros(nivel.capacidade)],
  ['Espaço livre', UI.formatarLitros(livre)],
  ['Alerta a partir de', `${config.alertaPercentual}%`],
  ['Última coleta concluída', UI.formatarData(nivel.ultimaColeta)]
];
document.getElementById('resumoTambor').innerHTML = resumo
  .map(([rotulo, valor]) => `<dt>${rotulo}</dt><dd>${valor}</dd>`)
  .join('');

const corBarra = { ok: 'bg-success', atencao: 'bg-warning', perigo: 'bg-danger' }[UI.corDoTambor(nivel)];

document.getElementById('barraTambor').innerHTML = `
  <span class="marca-alerta" style="left: ${config.alertaPercentual}%">Alerta ${config.alertaPercentual}%</span>
  <div class="progress" role="progressbar" aria-label="Nível do tambor"
       aria-valuenow="${nivel.percentual}" aria-valuemin="0" aria-valuemax="100">
    <div class="progress-bar ${corBarra} fw-semibold" style="width: ${Math.min(nivel.percentual, 100)}%">
      ${nivel.percentual}%
    </div>
  </div>`;

const trocasNoTambor = [...nivel.trocasDesdeColeta]
  .sort((a, b) => b.data.localeCompare(a.data));

const corpo = document.getElementById('tabelaTrocasTambor');

let linhas = trocasNoTambor.map(t => `
  <tr>
    <td>${UI.formatarData(t.data)}</td>
    <td><span class="badge bg-body-secondary text-body border placa">${t.placa}</span></td>
    <td>${t.marca} ${t.modelo}</td>
    <td class="text-end">${UI.formatarLitros(t.litros)}</td>
  </tr>`).join('');

if (nivel.saldoAnterior > 0) {
  linhas += `
    <tr class="table-warning">
      <td>${UI.formatarData(nivel.ultimaColeta)}</td>
      <td colspan="2"><i class="bi bi-arrow-return-right me-1" aria-hidden="true"></i>
        Sobra da última coleta (não foi recolhida)</td>
      <td class="text-end">${UI.formatarLitros(nivel.saldoAnterior)}</td>
    </tr>`;
}

corpo.innerHTML = linhas || `
  <tr><td colspan="4" class="text-center text-body-secondary py-4">
    Tambor vazio: nenhuma troca registrada desde a última coleta.
  </td></tr>`;

document.getElementById('totalTambor').innerHTML = `
  <tr class="fw-bold">
    <td colspan="3">Total no tambor (${trocasNoTambor.length} trocas${nivel.saldoAnterior > 0 ? ' + sobra' : ''})</td>
    <td class="text-end">${UI.formatarLitros(nivel.litros)}</td>
  </tr>`;
