# ÓleoCerto

Sistema web de **gestão de óleo lubrificante usado (OLUC) para oficinas mecânicas**, desenvolvido como trabalho acadêmico do SENAI (Desenvolvimento de Sistemas).

A oficina registra cada troca de óleo, acompanha o nível do tambor, solicita a coleta a uma coletora autorizada pela ANP e guarda os certificados para comprovar a conformidade com a **Resolução CONAMA nº 362/2005**.

> É um protótipo para apresentação: não há servidor nem banco de dados. Os dados ficam no `localStorage` do navegador.

---

## Acesso de demonstração

| Usuário | E-mail | Senha |
|---|---|---|
| Demo (sempre aceito) | `demo@oleocerto.com` | `123456` |
| Oficina de exemplo (Auto Center Silva) | `contato@autocentersilva.com.br` | `silva123` |

Uma oficina cadastrada pela tela **Cadastrar oficina** também pode entrar com o e-mail e a senha que ela escolher.

---

## Como executar

Não há instalação nem etapa de build. Basta servir a pasta com um servidor estático e abrir o `login.html` (ou o `index.html`, que só encaminha para o login).

**Opção 1: VS Code**
Instale a extensão **Live Server**, clique com o botão direito em `login.html` e escolha **Open with Live Server**.

**Opção 2: Python**
```powershell
python -m http.server 5500
```
Depois acesse <http://localhost:5500>.

**Opção 3: GitHub Pages**
Todos os caminhos são relativos. O GitHub Pages abre o `index.html` na raiz do site, e ele apenas encaminha para o `login.html`. Basta publicar a pasta em um repositório e ativar o GitHub Pages (branch `main`, pasta raiz).

- Repositório: <https://github.com/PabloSifuentes/Oleo_Certo>
- Site publicado: <https://pablosifuentes.github.io/Oleo_Certo/>

> É preciso ter internet: Bootstrap, DataTables, Chart.js, fontes e as APIs vêm de CDNs ou serviços online.

---

## Funcionalidades (requisitos)

| RF | Funcionalidade | Onde |
|---|---|---|
| RF01 | Login com botão de mostrar/ocultar senha | `login.html` |
| RF02 | Cadastro da oficina por CNPJ (dígitos verificadores + BrasilAPI) | `cadastro.html` |
| RF03 | Endereço automático pelo CEP (ViaCEP) | cadastro da oficina e das coletoras |
| RF04 | Cadastro, edição e inativação de coletoras | `coletoras.html`, `coletora-form.html` |
| RF05 | Listagens com DataTables (busca, ordenação, paginação, Excel/PDF, pt-BR) | Trocas, Coletas, Coletoras |
| RF06 | Registro de troca + dados técnicos do veículo (API Ninjas) | `troca-form.html` |
| RF07 | Nível do tambor (litros, % e gauge) | `tambor.html`, dashboard |
| RF08 | Alerta de tambor cheio (a partir de 80%, configurável) | dashboard, tambor, ícone de alertas |
| RF09 | Solicitação de coleta com receita estimada e status Pendente → Agendada → Concluída | `coleta-form.html`, `coletas.html` |
| RF10 | Concluir coleta com volume real, valor e nº do certificado (modal) | `coletas.html` |
| RF11 | Dashboard com 4 indicadores, gauge e gráfico mensal (Chart.js) | `dashboard.html` |
| RF12 | Relatório de conformidade com filtro por período e impressão/PDF | `relatorio.html` |
| RF13 | Modo escuro persistente (somente em Configurações) | `configuracoes.html` |
| RF14 | Logout com mensagem "Sessão encerrada" | botão **Sair** |

### Regra do nível do tambor
O tambor funciona como um **saldo**: cada troca **soma** os litros retirados e cada coleta concluída **desconta o volume real** que a coletora levou. Se ela levou só uma parte (ex.: 160 L de 164 L), a sobra (4 L) continua no tambor.

### Feedback da interface (IHC)
- Salvar → aviso (toast) **verde** de sucesso.
- Excluir → **modal de confirmação** e depois aviso **vermelho**.
- Erro de validação → mensagem **vermelha** abaixo do campo (`is-invalid` do Bootstrap).
- Chamadas de API → **spinner** de carregamento e mensagem amigável se falhar.

---

## Roteiro rápido para a apresentação

1. Entre com `demo@oleocerto.com` / `123456`.
2. **Dashboard:** o tambor está em **82%**, então aparecem o alerta e o contador no sino.
3. **Trocas → Registrar troca:** use `Toyota` / `Corolla` e clique em **Buscar veículo**.
4. **Solicitar coleta:** escolha a EcoLub e veja a receita estimada.
5. **Coletas:** agende (📅) e depois conclua (✅) informando o certificado. O tambor desce.
6. **Relatórios:** filtre o período e clique em **Imprimir / PDF**.
7. **Configurações:** ligue o modo escuro e, ao final, clique em **Restaurar dados de demonstração**.

### Dados para testar as APIs

| Teste | Valor | Resultado esperado |
|---|---|---|
| CNPJ ativo | `00.000.000/0001-91` | Preenche os dados (Banco do Brasil) |
| CNPJ válido, mas inexistente | `82.736.491/0001-06` | Aviso amarelo: preencher manualmente |
| CNPJ inválido | `11.111.111/1111-11` | Erro vermelho no campo |
| CEP | `89010-000` | Rua 15 de Novembro, Centro, Blumenau/SC |
| Veículo encontrado | `Toyota` / `Corolla` | Card com cilindros, cilindrada etc. |
| Veículo não encontrado | `Scania` / `R450` | Mensagem amigável; a troca pode ser salva |

Os CNPJs dos dados de exemplo (oficina e coletoras) são **fictícios**: têm dígitos verificadores válidos, mas não existem na Receita Federal.

---

## APIs utilizadas

| API | Uso | Chave |
|---|---|---|
| [BrasilAPI](https://brasilapi.com.br) – `/api/cnpj/v1/{cnpj}` | Dados do CNPJ na Receita Federal | Não precisa |
| [ViaCEP](https://viacep.com.br) – `/ws/{cep}/json/` | Endereço pelo CEP | Não precisa |
| [API Ninjas](https://api-ninjas.com) – `/v1/cars` | Dados técnicos do veículo | Precisa (em `js/config.js`) |

> **Atenção à chave da API Ninjas:** em um site estático a chave fica visível para qualquer pessoa que abrir o código. Para o trabalho acadêmico isso é aceitável. Antes de publicar no GitHub Pages, considere usar uma chave só para a demonstração. Em produção, a chamada passaria por um servidor (backend).

---

## Tecnologias

- **HTML, CSS e JavaScript puro**, sem frameworks e sem build.
- **Bootstrap 5.3** (layout, componentes, modo escuro com `data-bs-theme`) e **Bootstrap Icons**.
- **CSS Grid** (estrutura das telas internas, cards de indicadores) e **Flexbox** (cabeçalho, barras, alinhamentos).
- **DataTables 2** + Buttons (jQuery, JSZip, pdfmake) para as listagens.
- **Chart.js 4** para o gráfico do dashboard.
- Fontes **Space Grotesk** (títulos) e **Inter** (texto) do Google Fonts.

### Identidade visual
- Âmbar `#F2A900`: óleo e botões principais.
- Verde `#2E9E5B`: sucesso e sustentabilidade. Em textos e badges sobre fundo verde é usado o tom `#23784A`, para atingir o contraste mínimo de acessibilidade (WCAG AA).
- Grafite `#2B2D31`: textos e menu.

### Acessibilidade
- Todos os campos têm `<label>`. Botões só com ícone têm `aria-label`.
- Foco visível (contorno âmbar) ao navegar com **Tab**, e link **"Pular para o conteúdo"**.
- Contraste revisado com a ferramenta **axe** (WCAG 2 AA) nos temas claro e escuro.
- Mensagens dinâmicas (toasts, alertas) anunciadas para leitores de tela (`aria-live`).
- Layout responsivo: no celular o menu vira um *offcanvas* e as tabelas rolam para os lados.

---

## Estrutura de pastas

Cada tela tem **três arquivos com o mesmo nome**: o HTML, o CSS e o JS. Assim fica fácil rastrear onde está cada parte:

| Tela | HTML | CSS | JS |
|---|---|---|---|
| W01 Login | `login.html` | `css/login.css` | `js/login.js` |
| W02 Cadastro da oficina | `cadastro.html` | `css/cadastro.css` | `js/cadastro.js` |
| W03 Dashboard | `dashboard.html` | `css/dashboard.css` | `js/dashboard.js` |
| W04 Registrar / editar troca | `troca-form.html` | `css/troca-form.css` | `js/troca-form.js` |
| W05 Histórico de trocas | `trocas.html` | `css/trocas.css` | `js/trocas.js` |
| W06 Nível do tambor | `tambor.html` | `css/tambor.css` | `js/tambor.js` |
| W07 Solicitar / editar coleta | `coleta-form.html` | `css/coleta-form.css` | `js/coleta-form.js` |
| W08 Coletas + W09 Concluir coleta | `coletas.html` | `css/coletas.css` | `js/coletas.js` |
| W10 Coletoras | `coletoras.html` | `css/coletoras.css` | `js/coletoras.js` |
| W11 Cadastro de coletora | `coletora-form.html` | `css/coletora-form.css` | `js/coletora-form.js` |
| W12 Relatório de conformidade | `relatorio.html` | `css/relatorio.css` | `js/relatorio.js` |
| W13 Configurações | `configuracoes.html` | `css/configuracoes.css` | `js/configuracoes.js` |

Arquivos **compartilhados** (usados por várias telas):

```
index.html          Entrada do site: só encaminha para o login.html
css/style.css       Estilos globais: cores, fontes, botões, layout (menu, cabeçalho,
                    rodapé), toasts e componentes usados em mais de uma tela
                    (indicadores, gauge do tambor, listas, impressão geral)
js/storage.js       Dados no localStorage, nível do tambor, receita e dados de demonstração
js/layout.js        Menu, cabeçalho, breadcrumb, rodapé, tema e proteção das páginas
js/ui.js            Toasts, modal de confirmação, spinner nos botões, validações, formatação e cards
js/apis.js          BrasilAPI, ViaCEP e API Ninjas
js/empresa.js       Regras de CNPJ e CEP (cadastro da oficina e das coletoras)
js/tabelas.js       Configuração padrão do DataTables
js/config.js        Chave da API Ninjas
assets/img/         Logo completa (login e cadastro) e ícone da gota (menu e aba)
```

Ordem em que cada página carrega os estilos: **Bootstrap → (DataTables) → `css/style.css` → `css/<pagina>.css`**. Assim a regra da página sempre pode ajustar a regra global.

---

## Observações

- Os dados ficam **apenas no navegador** em que foram criados. Para recomeçar, use **Configurações › Restaurar dados de demonstração**.
- As datas dos exemplos são calculadas a partir do dia de hoje, então a demonstração parece sempre atual.
- Senhas ficam em texto puro no `localStorage` só porque é uma demonstração. Um sistema real teria backend e senhas criptografadas.

---

© 2026 ÓleoCerto · Projeto SENAI
