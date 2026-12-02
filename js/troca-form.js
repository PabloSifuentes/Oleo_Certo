const formTroca = document.getElementById('formTroca');
const btnSalvarTroca = document.getElementById('btnSalvar');
const btnBuscarVeiculo = document.getElementById('btnBuscarVeiculo');
const resultadoVeiculo = document.getElementById('resultadoVeiculo');
const campo = (id) => document.getElementById(id);

const hoje = Dados.dataISO();
const anoAtual = new Date().getFullYear();

let infoVeiculo = null;

const idEdicao = new URLSearchParams(window.location.search).get('id');
const trocaEditada = idEdicao ? Dados.getTrocas().find(t => t.id === idEdicao) : null;

if (idEdicao && !trocaEditada) {
  UI.toastDepois('Troca não encontrada. Ela pode ter sido excluída.', 'erro');
  window.location.replace('trocas.html');
}

if (trocaEditada) {
  document.documentElement.dataset.titulo = 'Editar troca';
  document.title = 'Editar troca · ÓleoCerto';
  campo('tituloForm').textContent = `Editando a troca da placa ${trocaEditada.placa}`;
  btnSalvarTroca.innerHTML = '<i class="bi bi-check-lg me-1" aria-hidden="true"></i> Salvar alterações';

  ['placa', 'data', 'marca', 'modelo', 'ano', 'km', 'litros']
    .forEach(id => campo(id).value = trocaEditada[id]);

  if (trocaEditada.infoVeiculo) {
    infoVeiculo = trocaEditada.infoVeiculo;
    mostrarCardVeiculo(infoVeiculo);
  }
} else {
  campo('data').value = hoje;
}

campo('data').max = hoje;

campo('placa').addEventListener('input', (e) => {
  e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7);
});

UI.limparErroAoDigitar(formTroca);

['marca', 'modelo'].forEach(id => {
  campo(id).addEventListener('input', () => {
    infoVeiculo = null;
    resultadoVeiculo.innerHTML = '';
  });
});

btnBuscarVeiculo.addEventListener('click', async () => {
  const marca = campo('marca').value.trim();
  const modelo = campo('modelo').value.trim();

  let ok = true;
  if (!marca) { UI.marcarInvalido(campo('marca'), 'Informe a marca para buscar.'); ok = false; }
  if (!modelo) { UI.marcarInvalido(campo('modelo'), 'Informe o modelo para buscar.'); ok = false; }
  if (!ok) {
    formTroca.querySelector('.is-invalid').focus();
    return;
  }

  UI.carregandoBotao(btnBuscarVeiculo, true, 'Buscando...');
  resultadoVeiculo.innerHTML = '';

  try {
    infoVeiculo = await APIs.consultarVeiculo(marca, modelo);

    if (infoVeiculo) {
      mostrarCardVeiculo(infoVeiculo);
    } else {
      UI.alerta(resultadoVeiculo,
        `Não encontramos <strong>${marca} ${modelo}</strong> na base da API Ninjas.
         Confira a grafia (em inglês) ou salve a troca mesmo assim.`,
        'warning');
    }
  } catch (erro) {
    console.error(erro);
    infoVeiculo = null;
    UI.alerta(resultadoVeiculo,
      `Não foi possível buscar o veículo agora. ${erro.name === 'AbortError' ? 'A API demorou demais para responder.' : erro.message}
       <br><small>Você pode salvar a troca normalmente.</small>`,
      'danger');
  } finally {
    UI.carregandoBotao(btnBuscarVeiculo, false);
  }
});

function mostrarCardVeiculo(info) {
  const itens = [
    ['bi-gear-wide-connected', 'Cilindros', info.cilindros],
    ['bi-speedometer', 'Cilindrada', info.cilindrada],
    ['bi-fuel-pump', 'Combustível', info.combustivel],
    ['bi-joystick', 'Transmissão', info.transmissao],
    ['bi-car-front', 'Classe', info.classe]
  ];
  resultadoVeiculo.innerHTML = `
    <div class="card card-veiculo border-success-subtle bg-success-subtle">
      <div class="card-body">
        <div class="fw-semibold text-success-emphasis mb-2">
          <i class="bi bi-check-circle-fill me-1" aria-hidden="true"></i> Veículo encontrado
        </div>
        <dl class="lista-dados">
          ${itens.map(([icone, rotulo, valor]) => `
            <dt><i class="bi ${icone} me-1" aria-hidden="true"></i>${rotulo}</dt>
            <dd>${valor}</dd>`).join('')}
        </dl>
      </div>
    </div>`;
}

formTroca.addEventListener('submit', (evento) => {
  evento.preventDefault();
  UI.limparValidacao(formTroca);

  if (!validarTroca()) {
    formTroca.querySelector('.is-invalid').focus();
    return;
  }

  UI.carregandoBotao(btnSalvarTroca, true, 'Salvando...');

  setTimeout(() => {
    const troca = {
      id: trocaEditada ? trocaEditada.id : Dados.gerarId(),
      placa: campo('placa').value,
      data: campo('data').value,
      marca: campo('marca').value.trim(),
      modelo: campo('modelo').value.trim(),
      ano: Number(campo('ano').value),
      km: Number(campo('km').value),
      litros: Number(campo('litros').value),
      infoVeiculo,
      criadoEm: trocaEditada ? (trocaEditada.criadoEm || 0) : Date.now()
    };

    const trocas = Dados.getTrocas();
    if (trocaEditada) {
      const indice = trocas.findIndex(t => t.id === troca.id);
      trocas[indice] = troca;
    } else {
      trocas.push(troca);
    }
    Dados.salvarTrocas(trocas);

    UI.toastDepois(trocaEditada ? 'Troca atualizada com sucesso!' : 'Troca registrada com sucesso!', 'sucesso');
    window.location.href = 'trocas.html';
  }, 400);
});

function validarTroca() {
  let valido = true;
  const erro = (id, mensagem) => {
    UI.marcarInvalido(campo(id), mensagem);
    valido = false;
  };

  if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(campo('placa').value)) {
    erro('placa', 'Placa inválida. Use o formato ABC1D23 ou ABC1234.');
  }

  const data = campo('data').value;
  if (!data) erro('data', 'Informe a data da troca.');
  else if (data > hoje) erro('data', 'A data não pode ser no futuro.');

  if (!campo('marca').value.trim()) erro('marca', 'Informe a marca.');
  if (!campo('modelo').value.trim()) erro('modelo', 'Informe o modelo.');

  const ano = Number(campo('ano').value);
  if (!Number.isInteger(ano) || ano < 1950 || ano > anoAtual + 1) {
    erro('ano', `Informe um ano entre 1950 e ${anoAtual + 1}.`);
  }

  const km = campo('km').value;
  if (km === '' || Number(km) < 0 || !Number.isInteger(Number(km))) {
    erro('km', 'Informe a quilometragem (número inteiro).');
  }

  const litros = Number(campo('litros').value);
  const capacidade = Dados.getConfig().capacidadeTambor;
  if (!litros || litros <= 0) {
    erro('litros', 'Informe quantos litros foram retirados.');
  } else if (litros > capacidade) {
    erro('litros', `Valor maior que a capacidade do tambor (${capacidade} L).`);
  }

  return valido;
}
