const MENU = [
  { id: 'dashboard',     titulo: 'Dashboard',     icone: 'bi-speedometer2',    link: 'dashboard.html' },
  { id: 'trocas',        titulo: 'Trocas',        icone: 'bi-droplet-half',    link: 'trocas.html' },
  { id: 'tambor',        titulo: 'Tambor',        icone: 'bi-database',        link: 'tambor.html' },
  { id: 'coletas',       titulo: 'Coletas',       icone: 'bi-truck',           link: 'coletas.html' },
  { id: 'coletoras',     titulo: 'Coletoras',     icone: 'bi-building-check',  link: 'coletoras.html' },
  { id: 'relatorio',     titulo: 'Relatórios',    icone: 'bi-file-earmark-text', link: 'relatorio.html' },
  { id: 'configuracoes', titulo: 'Configurações', icone: 'bi-gear',            link: 'configuracoes.html' }
];

const PAGINAS_PUBLICAS = ['login', 'cadastro'];

const paginaAtual = document.documentElement.dataset.pagina;

const menuAtivo = document.documentElement.dataset.menu || paginaAtual;
const ehPaginaInterna = !PAGINAS_PUBLICAS.includes(paginaAtual);

document.documentElement.setAttribute('data-bs-theme', Dados.getConfig().tema);

const semSessao = ehPaginaInterna && !Dados.getSessao();

if (semSessao) {
  document.documentElement.style.visibility = 'hidden';
  window.location.replace('login.html');
}

document.addEventListener('DOMContentLoaded', () => {
  if (semSessao) return;

  if (ehPaginaInterna) {
    adicionarLinkPularConteudo();
    montarMenu();
    montarCabecalho();
    montarBreadcrumb();
    montarRodape();
  }

  UI.mostrarToastPendente();
});

function tituloDaPagina() {
  const item = MENU.find(m => m.id === paginaAtual);
  return document.documentElement.dataset.titulo || (item ? item.titulo : 'ÓleoCerto');
}

function montarMenu() {
  const oficina = Dados.getOficina() || {};
  const aside = document.getElementById('menuLateral');

  const itens = MENU.map(item => `
    <li class="nav-item">
      <a class="nav-link ${item.id === menuAtivo ? 'active' : ''}" href="${item.link}"
         ${item.id === menuAtivo ? 'aria-current="page"' : ''}>
        <i class="bi ${item.icone}" aria-hidden="true"></i> ${item.titulo}
      </a>
    </li>`).join('');

  aside.className = 'sidebar';
  aside.setAttribute('aria-label', 'Menu principal');
  aside.innerHTML = `
    <div class="offcanvas-lg offcanvas-start sidebar-offcanvas" id="menuOffcanvas"
         tabindex="-1" aria-labelledby="menuTitulo" data-bs-theme="dark">
      <div class="offcanvas-header">
        <span class="h5 mb-0" id="menuTitulo">Menu</span>
        <button type="button" class="btn-close" data-bs-dismiss="offcanvas"
                data-bs-target="#menuOffcanvas" aria-label="Fechar menu"></button>
      </div>
      <div class="offcanvas-body">
        <a class="sidebar-marca" href="dashboard.html">
          <img src="assets/img/logo-icone.png" class="logo-icone" alt="Logo ÓleoCerto" width="44" height="44">
          <span>Óleo<strong>Certo</strong></span>
        </a>

        <div class="sidebar-oficina">
          <div class="fw-semibold">${oficina.nomeFantasia || 'Oficina não cadastrada'}</div>
          <div class="cnpj">CNPJ ${UI.formatarCNPJ(oficina.cnpj) || '—'}</div>
        </div>

        <nav>
          <ul class="nav flex-column gap-1 sidebar-nav">${itens}</ul>
        </nav>
      </div>
    </div>`;
}

function montarCabecalho() {
  const tambor = Dados.getNivelTambor();
  const header = document.getElementById('cabecalho');

  const alertas = [];
  if (tambor.emAlerta) {
    alertas.push(`
      <li>
        <a class="dropdown-item py-2" href="coleta-form.html">
          <div class="fw-semibold text-danger"><i class="bi bi-exclamation-triangle-fill me-1" aria-hidden="true"></i>
            Tambor em ${tambor.percentual}%</div>
          <small class="text-body-secondary">${UI.formatarLitros(tambor.litros)} de ${UI.formatarLitros(tambor.capacidade)} · Solicitar coleta</small>
        </a>
      </li>`);
  }

  const contador = alertas.length
    ? `<span class="badge rounded-pill text-bg-danger">${alertas.length}
         <span class="visually-hidden">alertas</span></span>`
    : '';

  const listaAlertas = alertas.length
    ? alertas.join('')
    : '<li><span class="dropdown-item-text text-body-secondary">Nenhum alerta no momento.</span></li>';

  header.className = 'topbar';
  header.innerHTML = `
    <button class="btn btn-outline-secondary d-lg-none" type="button"
            data-bs-toggle="offcanvas" data-bs-target="#menuOffcanvas"
            aria-controls="menuOffcanvas" aria-label="Abrir menu">
      <i class="bi bi-list" aria-hidden="true"></i>
    </button>

    <h1>${tituloDaPagina()}</h1>

    <div class="dropdown">
      <button class="btn btn-outline-secondary btn-alertas" type="button"
              data-bs-toggle="dropdown" aria-expanded="false"
              aria-label="Alertas (${alertas.length})">
        <i class="bi bi-bell" aria-hidden="true"></i>${contador}
      </button>
      <ul class="dropdown-menu dropdown-menu-end shadow menu-alertas">
        <li><h2 class="dropdown-header">Alertas</h2></li>
        ${listaAlertas}
      </ul>
    </div>

    <button class="btn btn-outline-danger" type="button" id="btnSair" aria-label="Sair do sistema">
      <i class="bi bi-box-arrow-right" aria-hidden="true"></i>
      <span class="d-none d-sm-inline ms-1">Sair</span>
    </button>`;

  document.getElementById('btnSair').addEventListener('click', sair);
}

function montarBreadcrumb() {
  const nav = document.getElementById('breadcrumb');
  if (!nav) return;

  const titulo = tituloDaPagina();

  const pai = menuAtivo !== paginaAtual ? MENU.find(m => m.id === menuAtivo) : null;
  const itemPai = pai
    ? `<li class="breadcrumb-item"><a href="${pai.link}">${pai.titulo}</a></li>`
    : '';

  nav.setAttribute('aria-label', 'Você está em');
  nav.innerHTML = `
    <ol class="breadcrumb">
      <li class="breadcrumb-item"><a href="dashboard.html"><i class="bi bi-house-door" aria-hidden="true"></i> Início</a></li>
      ${itemPai}
      <li class="breadcrumb-item active" aria-current="page">${titulo}</li>
    </ol>`;
}

function adicionarLinkPularConteudo() {
  const conteudo = document.getElementById('conteudo');
  if (!conteudo) return;
  conteudo.setAttribute('tabindex', '-1');
  document.body.insertAdjacentHTML('afterbegin',
    '<a href="#conteudo" class="visually-hidden-focusable pular-conteudo">Pular para o conteúdo</a>');
}

function montarRodape() {
  const footer = document.getElementById('rodape');
  footer.className = 'rodape';
  footer.textContent = '© 2026 ÓleoCerto · Projeto SENAI';
}

function sair() {
  Dados.encerrarSessao();
  UI.toastDepois('Sessão encerrada.', 'info');
  window.location.href = 'login.html';
}
