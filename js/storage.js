const CHAVES = {
  oficina: 'oleocerto_oficina',
  coletoras: 'oleocerto_coletoras',
  trocas: 'oleocerto_trocas',
  coletas: 'oleocerto_coletas',
  config: 'oleocerto_config',
  seed: 'oleocerto_seed_ok'
};

const CHAVE_SESSAO = 'oleocerto_sessao';

const CHAVE_AVISO = 'oleocerto_flash';

const CONFIG_PADRAO = { capacidadeTambor: 200, alertaPercentual: 80, tema: 'light' };

const LITROS_AGUA_POR_LITRO_OLEO = 1000000;

const USUARIO_DEMO = { email: 'demo@oleocerto.com', senha: '123456' };

const Dados = {
  ler(chave, padrao = null) {
    const texto = localStorage.getItem(chave);
    if (!texto) return padrao;
    try {
      return JSON.parse(texto);
    } catch (erro) {
      console.error(`Dado inválido em ${chave}:`, erro);
      return padrao;
    }
  },

  gravar(chave, valor) {
    localStorage.setItem(chave, JSON.stringify(valor));
  },

  dataISO(data = new Date()) {
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${data.getFullYear()}-${mes}-${dia}`;
  },

  gerarId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  },

  getOficina() {
    return this.ler(CHAVES.oficina);
  },

  salvarOficina(oficina) {
    this.gravar(CHAVES.oficina, oficina);
  },

  getConfig() {
    const config = { ...CONFIG_PADRAO, ...this.ler(CHAVES.config, {}) };
    if (!(Number(config.capacidadeTambor) > 0)) config.capacidadeTambor = CONFIG_PADRAO.capacidadeTambor;
    if (!(Number(config.alertaPercentual) > 0)) config.alertaPercentual = CONFIG_PADRAO.alertaPercentual;
    return config;
  },

  salvarConfig(config) {
    this.gravar(CHAVES.config, config);
  },

  getColetoras() { return this.ler(CHAVES.coletoras, []); },
  salvarColetoras(lista) { this.gravar(CHAVES.coletoras, lista); },

  getTrocas() { return this.ler(CHAVES.trocas, []); },
  salvarTrocas(lista) { this.gravar(CHAVES.trocas, lista); },

  getColetas() { return this.ler(CHAVES.coletas, []); },
  salvarColetas(lista) { this.gravar(CHAVES.coletas, lista); },

  getNivelTambor() {
    const config = this.getConfig();

    const eventos = [
      ...this.getTrocas().map(t => ({
        tipo: 'troca', data: t.data, momento: t.criadoEm || 0, litros: Number(t.litros), troca: t
      })),
      ...this.getColetas()
        .filter(c => c.status === 'Concluída')
        .map(c => ({
          tipo: 'coleta', data: c.dataConclusao, momento: c.concluidaEm || 0, litros: Number(c.volumeReal)
        }))
    ];

    eventos.sort((a, b) =>
      a.data.localeCompare(b.data) ||
      a.momento - b.momento ||
      (a.tipo === b.tipo ? 0 : a.tipo === 'troca' ? -1 : 1)
    );

    let litros = 0;
    let saldoAnterior = 0;
    let ultimaColeta = '';
    let trocasDesdeColeta = [];

    eventos.forEach(evento => {
      if (evento.tipo === 'troca') {
        litros += evento.litros;
        trocasDesdeColeta.push(evento.troca);
      } else {
        litros = Math.max(litros - evento.litros, 0);
        saldoAnterior = litros;
        ultimaColeta = evento.data;
        trocasDesdeColeta = [];
      }
    });

    litros = Math.round(litros * 10) / 10;
    const percentual = Math.round((litros / config.capacidadeTambor) * 100);

    return {
      litros,
      capacidade: config.capacidadeTambor,
      livre: Math.max(config.capacidadeTambor - litros, 0),
      percentual,
      alertaPercentual: config.alertaPercentual,
      emAlerta: percentual >= config.alertaPercentual,
      ultimaColeta,
      saldoAnterior: Math.round(saldoAnterior * 10) / 10,
      trocasDesdeColeta
    };
  },

  calcularReceita(volume, coletora) {
    return coletora && coletora.pagaOleo ? (Number(volume) || 0) * Number(coletora.valorLitro) : 0;
  },

  aguaProtegida(litrosColetados) {
    return (Number(litrosColetados) || 0) * LITROS_AGUA_POR_LITRO_OLEO;
  },

  getSessao() {
    const texto = sessionStorage.getItem(CHAVE_SESSAO);
    return texto ? JSON.parse(texto) : null;
  },

  iniciarSessao(email) {
    const sessao = { email, inicio: new Date().toISOString() };
    sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
  },

  encerrarSessao() {
    sessionStorage.removeItem(CHAVE_SESSAO);
  },

  autenticar(email, senha) {
    email = email.trim().toLowerCase();
    const oficina = this.getOficina();

    const ehDemo = email === USUARIO_DEMO.email && senha === USUARIO_DEMO.senha;
    const ehOficina = oficina &&
      email === oficina.email.toLowerCase() &&
      senha === oficina.senha;

    return ehDemo || ehOficina;
  },

  iniciarSeNecessario() {
    if (!localStorage.getItem(CHAVES.seed)) {
      this.restaurarDemo();
    }
  },

  restaurarDemo() {
    const temaAtual = this.getConfig().tema;

    const diasAtras = (n) => {
      const d = new Date();
      d.setDate(d.getDate() - n);
      return this.dataISO(d);
    };

    const oficina = {
      cnpj: '98765432000198',
      razaoSocial: 'Silva Serviços Automotivos Ltda',
      nomeFantasia: 'Auto Center Silva',
      email: 'contato@autocentersilva.com.br',
      senha: 'silva123',
      telefone: '(47) 3322-4455',
      cep: '89010-000',
      logradouro: 'Rua XV de Novembro',
      numero: '1250',
      bairro: 'Centro',
      cidade: 'Blumenau',
      uf: 'SC'
    };

    const coletoras = [
      {
        id: 'col1', cnpj: '87654329000154', razaoSocial: 'EcoLub Coleta de Óleos Ltda',
        autorizacaoAnp: 'ANP 0458/2019', cep: '89037-500', logradouro: 'Rua Bahia',
        numero: '4100', bairro: 'Salto', cidade: 'Blumenau', uf: 'SC',
        telefone: '(47) 3035-8800', email: 'coleta@ecolub.com.br',
        pagaOleo: true, valorLitro: 0.80, ativa: true
      },
      {
        id: 'col2', cnpj: '76543298000148', razaoSocial: 'Rerrefino Vale do Itajaí S.A.',
        autorizacaoAnp: 'ANP 0712/2020', cep: '89110-000', logradouro: 'Rodovia Jorge Lacerda',
        numero: '800', bairro: 'Belchior', cidade: 'Gaspar', uf: 'SC',
        telefone: '(47) 3397-1200', email: 'agendamento@rerrefinovale.com.br',
        pagaOleo: false, valorLitro: 0, ativa: true
      },
      {
        id: 'col3', cnpj: '91827364000103', razaoSocial: 'Coleta Verde Sul Ltda',
        autorizacaoAnp: 'ANP 0233/2017', cep: '89201-000', logradouro: 'Rua do Príncipe',
        numero: '310', bairro: 'Centro', cidade: 'Joinville', uf: 'SC',
        telefone: '(47) 3422-6070', email: 'contato@coletaverdesul.com.br',
        pagaOleo: true, valorLitro: 0.60, ativa: false
      }
    ];

    const t = (dias, placa, marca, modelo, ano, km, litros) => ({
      id: 'tr' + dias, data: diasAtras(dias), placa, marca, modelo, ano, km, litros
    });
    const trocas = [
      t(118, 'MNO3P45', 'Scania', 'G410', 2016, 602300, 38),
      t(112, 'QAZ1W23', 'Volkswagen', 'Gol', 2018, 95400, 4),
      t(106, 'RTY6U78', 'Mercedes-Benz', 'Atego', 2019, 287600, 24),
      t(101, 'PLM2K90', 'Ford', 'Cargo', 2017, 455100, 22),
      t(96,  'QWS4E56', 'Volvo', 'FH', 2018, 376200, 36),
      t(94,  'ZXC8B34', 'Toyota', 'Hilux', 2019, 143800, 8),
      t(92,  'HJK7L89', 'Iveco', 'Tector', 2020, 198400, 24),
      t(91,  'CVB2N67', 'Mercedes-Benz', 'Sprinter', 2018, 201500, 12),
      t(90,  'BNM5V12', 'Chevrolet', 'Onix', 2022, 31200, 4),

      t(85, 'QHT3B17', 'Honda', 'Civic', 2019, 68400, 4),
      t(76, 'RLA8D42', 'Volvo', 'FH', 2018, 402300, 36),
      t(65, 'MKF2E09', 'Toyota', 'Corolla', 2020, 51200, 4),
      t(55, 'QQZ5A61', 'Scania', 'R450', 2017, 518900, 38),
      t(46, 'RBC1J74', 'Jeep', 'Renegade', 2021, 39800, 5),

      t(36, 'QJK4F21', 'Volkswagen', 'Constellation', 2019, 312450, 26),
      t(33, 'RAB2C34', 'Toyota', 'Hilux', 2021, 88320, 8),
      t(29, 'MMT7H90', 'Mercedes-Benz', 'Sprinter', 2020, 145600, 12),
      t(25, 'RLA8D43', 'Volvo', 'FH', 2018, 389700, 36),
      t(21, 'QPS6G12', 'Chevrolet', 'S10', 2022, 42100, 7),
      t(17, 'MLB9K35', 'Iveco', 'Daily', 2019, 176300, 9),
      t(13, 'QQZ5A62', 'Scania', 'R450', 2017, 531200, 38),
      t(9,  'RFT0M58', 'Fiat', 'Strada', 2023, 18700, 4),
      t(5,  'QWE7L26', 'Ford', 'Ranger', 2020, 97500, 9),
      t(2,  'RKD4N80', 'Mercedes-Benz', 'Accelo', 2021, 121900, 15)
    ];

    const coletas = [
      {
        id: 'cl1', coletoraId: 'col1', status: 'Concluída',
        dataSolicitacao: diasAtras(92), dataPrevista: diasAtras(88), volumeEstimado: 170,
        dataConclusao: diasAtras(88), volumeReal: 172, valorRecebido: 137.60,
        certificado: 'CCO 004812/2026'
      },
      {
        id: 'cl2', coletoraId: 'col1', status: 'Concluída',
        dataSolicitacao: diasAtras(44), dataPrevista: diasAtras(40), volumeEstimado: 85,
        dataConclusao: diasAtras(40), volumeReal: 87, valorRecebido: 69.60,
        certificado: 'CCO 005377/2026'
      },
      {
        id: 'cl3', coletoraId: 'col2', status: 'Agendada',
        dataSolicitacao: diasAtras(1), dataPrevista: diasAtras(-4), volumeEstimado: 164,
        dataConclusao: '', volumeReal: 0, valorRecebido: 0, certificado: ''
      },
      {
        id: 'cl4', coletoraId: 'col1', status: 'Pendente',
        dataSolicitacao: diasAtras(0), dataPrevista: diasAtras(-7), volumeEstimado: 164,
        dataConclusao: '', volumeReal: 0, valorRecebido: 0, certificado: ''
      }
    ];

    this.salvarOficina(oficina);
    this.salvarColetoras(coletoras);
    this.salvarTrocas(trocas);
    this.salvarColetas(coletas);
    this.salvarConfig({ ...CONFIG_PADRAO, tema: temaAtual });
    localStorage.setItem(CHAVES.seed, 'sim');
  }
};

Dados.iniciarSeNecessario();
