const corpoTrocas = document.getElementById('corpoTrocas');

corpoTrocas.innerHTML = Dados.getTrocas().map(t => `
  <tr data-id="${t.id}">
    <td data-order="${t.data}">${UI.formatarData(t.data)}</td>
    <td><span class="badge bg-body-secondary text-body border fs-6 placa">${t.placa}</span></td>
    <td>${t.marca} ${t.modelo}</td>
    <td>${t.ano}</td>
    <td class="text-end" data-order="${t.km}">${Number(t.km).toLocaleString('pt-BR')} km</td>
    <td class="text-end" data-order="${t.litros}">${UI.formatarLitros(t.litros)}</td>
    <td class="text-end coluna-acoes">
      <a href="troca-form.html?id=${t.id}" class="btn btn-sm btn-outline-secondary"
         aria-label="Editar troca da placa ${t.placa}" title="Editar">
        <i class="bi bi-pencil" aria-hidden="true"></i>
      </a>
      <button type="button" class="btn btn-sm btn-outline-danger btn-excluir"
              aria-label="Excluir troca da placa ${t.placa}" title="Excluir">
        <i class="bi bi-trash" aria-hidden="true"></i>
      </button>
    </td>
  </tr>`).join('');

const tabelaTrocas = criarTabela('#tabelaTrocas', 'Histórico de trocas', {
  order: [[0, 'desc']]
});

corpoTrocas.addEventListener('click', async (evento) => {
  const botao = evento.target.closest('.btn-excluir');
  if (!botao) return;

  const linha = botao.closest('tr');
  const id = linha.dataset.id;
  const troca = Dados.getTrocas().find(t => t.id === id);

  const confirmou = await UI.confirmar({
    titulo: 'Excluir troca',
    mensagem: `Deseja excluir a troca da placa <strong>${troca.placa}</strong>
               (${UI.formatarData(troca.data)}, ${UI.formatarLitros(troca.litros)})?<br>
               <small class="text-body-secondary">Esta ação não pode ser desfeita e altera o nível do tambor.</small>`,
    textoBotao: 'Excluir'
  });
  if (!confirmou) return;

  Dados.salvarTrocas(Dados.getTrocas().filter(t => t.id !== id));
  tabelaTrocas.row(linha).remove().draw(false);
  montarCabecalho();

  UI.toast(`Troca da placa ${troca.placa} excluída.`, 'erro');
});
