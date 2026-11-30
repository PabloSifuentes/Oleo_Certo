const corpoColetoras = document.getElementById('corpoColetoras');
let tabelaColetoras = null;

function montarTabelaColetoras() {
  if (tabelaColetoras) tabelaColetoras.destroy();

  corpoColetoras.innerHTML = Dados.getColetoras().map(c => `
    <tr data-id="${c.id}" class="${c.ativa ? '' : 'linha-inativa'}">
      <td class="fw-semibold">${c.razaoSocial}</td>
      <td class="text-nowrap">${UI.formatarCNPJ(c.cnpj)}</td>
      <td class="text-nowrap">${c.autorizacaoAnp}</td>
      <td>${c.cidade}/${c.uf}</td>
      <td class="text-end" data-order="${c.pagaOleo ? c.valorLitro : 0}">
        ${c.pagaOleo
          ? UI.formatarMoeda(c.valorLitro)
          : '<span class="badge bg-body-secondary text-body border">Não paga</span>'}
      </td>
      <td>
        ${c.ativa
          ? '<span class="badge text-bg-success">Ativa</span>'
          : '<span class="badge text-bg-secondary">Inativa</span>'}
      </td>
      <td class="text-end text-nowrap">
        <a href="coletora-form.html?id=${c.id}" class="btn btn-sm btn-outline-secondary"
           aria-label="Editar ${c.razaoSocial}" title="Editar">
          <i class="bi bi-pencil" aria-hidden="true"></i>
        </a>
        <button type="button" class="btn btn-sm btn-outline-warning btn-situacao"
                aria-label="${c.ativa ? 'Inativar' : 'Reativar'} ${c.razaoSocial}"
                title="${c.ativa ? 'Inativar' : 'Reativar'}">
          <i class="bi ${c.ativa ? 'bi-pause-circle' : 'bi-play-circle'}" aria-hidden="true"></i>
        </button>
        <button type="button" class="btn btn-sm btn-outline-danger btn-excluir"
                aria-label="Excluir ${c.razaoSocial}" title="Excluir">
          <i class="bi bi-trash" aria-hidden="true"></i>
        </button>
      </td>
    </tr>`).join('');

  tabelaColetoras = criarTabela('#tabelaColetoras', 'Coletoras cadastradas', {
    order: [[0, 'asc']]
  });
}

montarTabelaColetoras();

corpoColetoras.addEventListener('click', (evento) => {
  const botao = evento.target.closest('button');
  if (!botao) return;

  const id = botao.closest('tr').dataset.id;
  const coletora = Dados.getColetoras().find(c => c.id === id);

  if (botao.classList.contains('btn-situacao')) alternarSituacao(coletora);
  if (botao.classList.contains('btn-excluir')) excluirColetora(coletora);
});

async function alternarSituacao(coletora) {
  const inativar = coletora.ativa;

  const confirmou = await UI.confirmar({
    titulo: inativar ? 'Inativar coletora' : 'Reativar coletora',
    mensagem: inativar
      ? `A coletora <strong>${coletora.razaoSocial}</strong> deixará de aparecer ao solicitar coletas.
         O histórico dela continua guardado.`
      : `A coletora <strong>${coletora.razaoSocial}</strong> voltará a aparecer ao solicitar coletas.`,
    textoBotao: inativar ? 'Inativar' : 'Reativar',
    corBotao: inativar ? 'warning' : 'success'
  });
  if (!confirmou) return;

  const coletoras = Dados.getColetoras().map(c =>
    c.id === coletora.id ? { ...c, ativa: !c.ativa } : c
  );
  Dados.salvarColetoras(coletoras);
  montarTabelaColetoras();

  UI.toast(
    inativar ? `${coletora.razaoSocial} foi inativada.` : `${coletora.razaoSocial} foi reativada.`,
    inativar ? 'aviso' : 'sucesso'
  );
}

async function excluirColetora(coletora) {
  const qtdColetas = Dados.getColetas().filter(c => c.coletoraId === coletora.id).length;
  if (qtdColetas > 0) {
    UI.toast(
      `Não é possível excluir: ${coletora.razaoSocial} tem ${qtdColetas} coleta(s) no histórico. Use "Inativar".`,
      'aviso'
    );
    return;
  }

  const confirmou = await UI.confirmar({
    titulo: 'Excluir coletora',
    mensagem: `Deseja excluir <strong>${coletora.razaoSocial}</strong>?<br>
               <small class="text-body-secondary">Esta ação não pode ser desfeita.</small>`,
    textoBotao: 'Excluir'
  });
  if (!confirmou) return;

  Dados.salvarColetoras(Dados.getColetoras().filter(c => c.id !== coletora.id));
  montarTabelaColetoras();
  UI.toast(`${coletora.razaoSocial} foi excluída.`, 'erro');
}
