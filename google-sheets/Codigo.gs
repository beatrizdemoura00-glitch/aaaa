/**
 * ============================================================================
 *  GESTÃO FINANCEIRA DA LOJA
 *  Planilha de controle de dívidas, despesas, receitas e adiantamentos
 *  com integração automática ao Google Agenda (Google Calendar).
 * ----------------------------------------------------------------------------
 *  COMO INSTALAR (passo a passo detalhado no arquivo MANUAL.md):
 *    1. Crie uma planilha nova no Google Sheets.
 *    2. Menu  Extensões ▸ Apps Script.
 *    3. Apague o conteúdo do arquivo "Código.gs" e cole TODO este arquivo.
 *    4. Crie um arquivo HTML chamado "Formulario" e cole o Formulario.html.
 *    5. Salve (ícone do disquete) e execute a função  instalar().
 *    6. Autorize o acesso quando o Google pedir.
 *    7. Volte para a planilha: o menu "🏪 Gestão da Loja" estará disponível.
 * ============================================================================
 */

/* ===========================================================================
 * 1. CONFIGURAÇÕES GERAIS DO SISTEMA
 * =========================================================================*/

var ABA = {
  CONFIG    : 'Configurações',
  CADASTROS : 'Cadastros',
  LANC      : 'Lançamentos',
  ADIANT    : 'Adiantamentos',
  AGENDA    : 'Agenda',
  REL       : 'Relatório Mensal',
  MANUAL    : 'Manual'
};

/** Linha do cabeçalho e primeira linha de dados das tabelas principais. */
var LIN_CAB   = 5;
var LIN_DADOS = 6;

/** Colunas da aba Lançamentos. */
var L = {
  NUM: 1, DATA: 2, TIPO: 3, PGTO: 4, CATEG: 5, DESC: 6, VALOR: 7,
  DTPAG: 8, SITUACAO: 9, STATUS: 10, PESSOA: 11, OBS: 12, ACUM: 13,
  LEMBRETE: 14, EVENTO: 15
};
var L_TOTAL_COLS = 15;

/** Colunas da aba Adiantamentos. */
var A = {
  NUM: 1, DATA: 2, COLAB: 3, VALOR: 4, PGTO: 5, MOTIVO: 6, DTDESC: 7,
  DESCONTADO: 8, SALDO: 9, SITUACAO: 10, OBS: 11, LANCAR: 12, NLANC: 13,
  LEMBRETE: 14, EVENTO: 15
};
var A_TOTAL_COLS = 15;

/** Paleta de cores usada na planilha inteira. */
var COR = {
  ESCURA   : '#0B3C49',
  PRIMARIA : '#116A7B',
  CLARA    : '#E3F0F3',
  CABECALHO: '#0B3C49',
  TEXTO_CAB: '#FFFFFF',
  FORMULA  : '#F4F6F7',
  VERDE    : '#1E8E3E',
  VERDE_BG : '#E6F4EA',
  VERMELHO : '#C5221F',
  VERM_BG  : '#FCE8E6',
  AMARELO  : '#B06000',
  AMAR_BG  : '#FEF7E0',
  LARANJA  : '#E8710A',
  LARA_BG  : '#FFF0E1',
  AZUL     : '#1967D2',
  AZUL_BG  : '#E8F0FE',
  CINZA    : '#5F6368',
  BORDA    : '#C7D3D6'
};

var FMT_MOEDA = 'R$ #,##0.00';
var FMT_DATA  = 'dd/mm/yyyy';

var MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho',
             'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

/* ===========================================================================
 * 2. MENU DA PLANILHA
 * =========================================================================*/

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🏪 Gestão da Loja')
      .addItem('➕ Novo lançamento / adiantamento', 'abrirFormulario')
      .addSeparator()
      .addItem('🔄 Atualizar totais e fórmulas', 'atualizarTudo')
      .addItem('📊 Atualizar relatório do mês', 'irParaRelatorio')
      .addSeparator()
      .addItem('📅 Sincronizar com o Google Agenda', 'sincronizarAgenda')
      .addItem('🗓️ Criar agenda exclusiva da loja', 'criarAgendaDedicada')
      .addItem('✉️ Enviar resumo por e-mail agora', 'enviarResumoEmail')
      .addSeparator()
      .addItem('💸 Lançar adiantamentos marcados como saída', 'lancarAdiantamentosMarcados')
      .addSeparator()
      .addItem('⚙️ Instalar / reconstruir estrutura', 'instalar')
      .addItem('❓ Como usar (Manual)', 'irParaManual')
    .addToUi();
}

function irParaRelatorio() {
  var ss = SpreadsheetApp.getActive();
  ss.setActiveSheet(ss.getSheetByName(ABA.REL));
  SpreadsheetApp.flush();
  aviso_('Relatório atualizado', 'Escolha o mês e o ano nas células no topo da aba "' +
         ABA.REL + '". Todos os números são recalculados sozinhos.');
}

function irParaManual() {
  var ss = SpreadsheetApp.getActive();
  ss.setActiveSheet(ss.getSheetByName(ABA.MANUAL));
}

function abrirFormulario() {
  var html = HtmlService.createTemplateFromFile('Formulario')
    .evaluate()
    .setTitle('Novo registro')
    .setWidth(360);
  SpreadsheetApp.getUi().showSidebar(html);
}

function aviso_(titulo, msg) {
  SpreadsheetApp.getActive().toast(msg, titulo, 8);
}

/* ===========================================================================
 * 3. INSTALAÇÃO / CONSTRUÇÃO DA ESTRUTURA
 * =========================================================================*/

function instalar() {
  var ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetTimeZone('America/Sao_Paulo');

  criarAbaConfig_(ss);
  criarAbaCadastros_(ss);
  criarAbaLancamentos_(ss);
  criarAbaAdiantamentos_(ss);
  criarAbaAgenda_(ss);
  criarAbaRelatorio_(ss);
  criarAbaManual_(ss);

  // Remove a aba padrão "Página1" / "Sheet1" se ela ficou vazia.
  ['Página1', 'Sheet1', 'Planilha1'].forEach(function (nome) {
    var s = ss.getSheetByName(nome);
    if (s && ss.getSheets().length > 1) { ss.deleteSheet(s); }
  });

  ordenarAbas_(ss);
  criarGatilhos_();
  atualizarTudo();

  ss.setActiveSheet(ss.getSheetByName(ABA.LANC));
  SpreadsheetApp.getUi().alert(
    '✅ Tudo pronto!',
    'A estrutura foi criada com sucesso.\n\n' +
    'Comece pela aba "Configurações" (nome da loja, e-mail, saldo inicial).\n' +
    'Depois confira a aba "Cadastros" e comece a usar "Lançamentos".\n\n' +
    'O menu "🏪 Gestão da Loja" fica no topo da planilha.',
    SpreadsheetApp.getUi().ButtonSet.OK);
}

function ordenarAbas_(ss) {
  var ordem = [ABA.LANC, ABA.AGENDA, ABA.REL, ABA.ADIANT, ABA.CADASTROS, ABA.CONFIG, ABA.MANUAL];
  ordem.forEach(function (nome, i) {
    var sh = ss.getSheetByName(nome);
    if (sh) { ss.setActiveSheet(sh); ss.moveActiveSheet(i + 1); }
  });
}

/** Cria a aba se não existir; se existir, apenas devolve. */
function aba_(ss, nome, cor) {
  var sh = ss.getSheetByName(nome);
  if (!sh) { sh = ss.insertSheet(nome); }
  if (cor) { sh.setTabColor(cor); }
  return sh;
}

/** Faixa de título padrão no topo de uma aba. */
function titulo_(sh, texto, subtitulo, colunas) {
  sh.getRange(1, 1, 1, colunas).merge()
    .setValue(texto)
    .setBackground(COR.ESCURA)
    .setFontColor('#FFFFFF')
    .setFontSize(14)
    .setFontWeight('bold')
    .setVerticalAlignment('middle')
    .setHorizontalAlignment('left');
  sh.setRowHeight(1, 40);
  if (subtitulo) {
    sh.getRange(4, 1, 1, colunas).merge()
      .setValue(subtitulo)
      .setBackground(COR.CLARA)
      .setFontColor(COR.ESCURA)
      .setFontSize(9)
      .setFontStyle('italic')
      .setVerticalAlignment('middle');
    sh.setRowHeight(4, 22);
  }
}

/** Formata a linha de cabeçalho de uma tabela. */
function cabecalho_(sh, linha, textos) {
  var rg = sh.getRange(linha, 1, 1, textos.length);
  rg.setValues([textos])
    .setBackground(COR.CABECALHO)
    .setFontColor(COR.TEXTO_CAB)
    .setFontWeight('bold')
    .setFontSize(10)
    .setVerticalAlignment('middle')
    .setHorizontalAlignment('center')
    .setWrap(true);
  sh.setRowHeight(linha, 34);
}

/* ---------------------------------------------------------------------------
 * 3.1  ABA CONFIGURAÇÕES
 * -------------------------------------------------------------------------*/

function criarAbaConfig_(ss) {
  var sh = aba_(ss, ABA.CONFIG, COR.CINZA);
  var anterior = sh.getRange(4, 2, 8, 1).getValues();
  sh.clear();
  sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).breakApart();
  sh.clearConditionalFormatRules();

  titulo_(sh, '⚙️  CONFIGURAÇÕES GERAIS', null, 4);

  var itens = [
    ['Nome da loja',                          'Minha Loja',            'Aparece no topo dos relatórios e nos e-mails.'],
    ['E-mail para receber os avisos',          Session.getEffectiveUser().getEmail(), 'Para onde vai o resumo diário das contas.'],
    ['Saldo inicial de caixa (R$)',            0,                      'Quanto havia em caixa ANTES do primeiro lançamento.'],
    ['Avisar quantos dias antes do vencimento', 3,                     'Usado nos lembretes do Google Agenda e no e-mail.'],
    ['Hora do resumo diário (0 a 23)',         8,                      'Horário em que o e-mail com as contas é enviado.'],
    ['ID do Google Agenda',                    'primary',              'Deixe "primary" para usar sua agenda principal, ou use o menu "Criar agenda exclusiva da loja".'],
    ['Criar lembretes automaticamente?',       'Sim',                  'Se "Sim", todo lançamento em aberto com data de pagamento vira evento na agenda.'],
    ['Enviar resumo diário por e-mail?',       'Sim',                  'Se "Sim", você recebe todos os dias um e-mail com o que vence.']
  ];

  sh.getRange(3, 1, 1, 3).setValues([['Configuração', 'Valor', 'Para que serve']]);
  sh.getRange(3, 1, 1, 3)
    .setBackground(COR.CABECALHO).setFontColor(COR.TEXTO_CAB)
    .setFontWeight('bold').setVerticalAlignment('middle');
  sh.setRowHeight(3, 30);

  for (var i = 0; i < itens.length; i++) {
    var lin = 4 + i;
    // Preserva o que já estava configurado numa reinstalação.
    var atual = anterior[i] ? anterior[i][0] : '';
    sh.getRange(lin, 1).setValue(itens[i][0]).setFontWeight('bold');
    sh.getRange(lin, 2).setValue(atual === '' || atual === null ? itens[i][1] : atual);
    sh.getRange(lin, 3).setValue(itens[i][2]).setFontColor(COR.CINZA).setFontSize(9).setWrap(true);
    sh.setRowHeight(lin, 26);
  }

  // Formatos e validações dos campos de configuração.
  sh.getRange(6, 2).setNumberFormat(FMT_MOEDA);            // saldo inicial
  sh.getRange(7, 2).setNumberFormat('0');                  // dias de antecedência
  sh.getRange(8, 2).setNumberFormat('0');                  // hora do resumo
  listaSimNao_(sh.getRange(10, 2));
  listaSimNao_(sh.getRange(11, 2));

  sh.getRange(4, 2, itens.length, 1)
    .setBackground('#FFFFFF')
    .setBorder(true, true, true, true, true, true, COR.BORDA, SpreadsheetApp.BorderStyle.SOLID);

  sh.getRange(13, 1, 1, 3).merge()
    .setValue('💡 Depois de mudar a "Hora do resumo diário", use o menu ⚙️ Instalar / reconstruir estrutura ' +
              'para o novo horário passar a valer.')
    .setBackground(COR.AMAR_BG).setFontColor(COR.AMARELO).setWrap(true).setFontSize(9);
  sh.setRowHeight(13, 34);

  sh.setColumnWidth(1, 300);
  sh.setColumnWidth(2, 240);
  sh.setColumnWidth(3, 420);
  sh.setHiddenGridlines(true);
  sh.setFrozenRows(3);
}

function listaSimNao_(rg) {
  rg.setDataValidation(SpreadsheetApp.newDataValidation()
      .requireValueInList(['Sim', 'Não'], true).setAllowInvalid(false).build());
}

/** Lê um parâmetro da aba Configurações pelo número da linha. */
function cfg_(linha) {
  var sh = SpreadsheetApp.getActive().getSheetByName(ABA.CONFIG);
  if (!sh) { return ''; }
  return sh.getRange(linha, 2).getValue();
}

function cfgNomeLoja_()   { return cfg_(4)  || 'Minha Loja'; }
function cfgEmail_()      { return cfg_(5)  || Session.getEffectiveUser().getEmail(); }
function cfgSaldoIni_()   { return Number(cfg_(6)) || 0; }
function cfgDiasAviso_()  { return Number(cfg_(7)) || 3; }
function cfgHoraResumo_() { var h = Number(cfg_(8)); return (h >= 0 && h <= 23) ? h : 8; }
function cfgAgendaId_()   { return cfg_(9)  || 'primary'; }
function cfgAutoLembrete_(){ return String(cfg_(10)).toLowerCase() !== 'não'; }
function cfgEnviarEmail_(){ return String(cfg_(11)).toLowerCase() !== 'não'; }

/* ---------------------------------------------------------------------------
 * 3.2  ABA CADASTROS  (categorias, formas de pagamento, colaboradores)
 * -------------------------------------------------------------------------*/

var CATEGORIAS_PADRAO = [
  ['Vendas na Loja',                'Entrada'],
  ['Vendas Online / Delivery',      'Entrada'],
  ['Recebimento de Clientes',       'Entrada'],
  ['Aporte dos Sócios',             'Entrada'],
  ['Devolução de Fornecedor',       'Entrada'],
  ['Outras Entradas',               'Entrada'],
  ['Fornecedores / Mercadoria',     'Saída'],
  ['Aluguel',                       'Saída'],
  ['Condomínio / IPTU',             'Saída'],
  ['Energia Elétrica',              'Saída'],
  ['Água',                          'Saída'],
  ['Internet / Telefone',           'Saída'],
  ['Salários',                      'Saída'],
  ['Adiantamento a Colaborador',    'Saída'],
  ['Encargos e Impostos',           'Saída'],
  ['Taxas de Cartão / Banco',       'Saída'],
  ['Frete / Entrega',               'Saída'],
  ['Embalagens e Material',         'Saída'],
  ['Manutenção e Reparos',          'Saída'],
  ['Marketing e Publicidade',       'Saída'],
  ['Empréstimo / Financiamento',    'Saída'],
  ['Contador / Serviços',           'Saída'],
  ['Limpeza e Copa',                'Saída'],
  ['Retirada dos Sócios (Pró-labore)', 'Saída'],
  ['Outras Saídas',                 'Saída']
];

var PAGAMENTOS_PADRAO = [
  'Espécie (Dinheiro)', 'Pix', 'Cartão de Débito', 'Cartão de Crédito',
  'Boleto', 'Transferência / TED', 'Cheque', 'Crediário / Carnê', 'A combinar'
];

function criarAbaCadastros_(ss) {
  var sh = aba_(ss, ABA.CADASTROS, COR.PRIMARIA);
  var primeiraVez = sh.getRange(LIN_DADOS, 1).getValue() === '';

  sh.clearConditionalFormatRules();
  sh.getRange(1, 1, 4, 12).breakApart();
  sh.getRange(1, 1, 4, 12).clear();

  titulo_(sh, '🗂️  CADASTROS — categorias, formas de pagamento e colaboradores', null, 12);
  sh.getRange(4, 1, 1, 12).merge()
    .setValue('Tudo que você cadastrar aqui aparece automaticamente nas listas suspensas das outras abas. ' +
              'Para desativar algo sem apagar o histórico, marque "Ativo?" como "Não".')
    .setBackground(COR.CLARA).setFontSize(9).setFontStyle('italic').setWrap(true);
  sh.setRowHeight(4, 24);

  // --- Bloco 1: Categorias (A:C)
  cabecalho_(sh, LIN_CAB, ['CATEGORIA', 'TIPO', 'ATIVO?',
  // --- Bloco 2: Formas de pagamento (E:F)
                           '', 'FORMA DE PAGAMENTO', 'ATIVO?',
  // --- Bloco 3: Colaboradores (H:L)
                           '', 'COLABORADOR', 'CARGO / FUNÇÃO', 'ADMISSÃO', 'ATIVO?', '']);
  sh.getRange(LIN_CAB, 4).setBackground('#FFFFFF');
  sh.getRange(LIN_CAB, 7).setBackground('#FFFFFF');
  sh.getRange(LIN_CAB, 12).setBackground('#FFFFFF');

  if (primeiraVez) {
    var cats = CATEGORIAS_PADRAO.map(function (c) { return [c[0], c[1], 'Sim']; });
    sh.getRange(LIN_DADOS, 1, cats.length, 3).setValues(cats);

    var pags = PAGAMENTOS_PADRAO.map(function (p) { return [p, 'Sim']; });
    sh.getRange(LIN_DADOS, 5, pags.length, 2).setValues(pags);

    // A lista de colaboradores começa vazia — cadastre os nomes da sua equipe aqui.
  }

  // Validações
  var vTipo = SpreadsheetApp.newDataValidation()
      .requireValueInList(['Entrada', 'Saída', 'Ambos'], true).setAllowInvalid(false).build();
  sh.getRange(LIN_DADOS, 2, 400, 1).setDataValidation(vTipo);

  var vSimNao = SpreadsheetApp.newDataValidation()
      .requireValueInList(['Sim', 'Não'], true).setAllowInvalid(false).build();
  sh.getRange(LIN_DADOS, 3, 400, 1).setDataValidation(vSimNao);
  sh.getRange(LIN_DADOS, 6, 400, 1).setDataValidation(vSimNao);
  sh.getRange(LIN_DADOS, 11, 400, 1).setDataValidation(vSimNao);

  sh.getRange(LIN_DADOS, 10, 400, 1).setNumberFormat(FMT_DATA);

  // Cores de apoio
  sh.setColumnWidth(1, 240); sh.setColumnWidth(2, 90);  sh.setColumnWidth(3, 70);
  sh.setColumnWidth(4, 24);
  sh.setColumnWidth(5, 190); sh.setColumnWidth(6, 70);
  sh.setColumnWidth(7, 24);
  sh.setColumnWidth(8, 220); sh.setColumnWidth(9, 170); sh.setColumnWidth(10, 100);
  sh.setColumnWidth(11, 70);

  var regras = [];
  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('Entrada').setBackground(COR.VERDE_BG).setFontColor(COR.VERDE)
    .setRanges([sh.getRange(LIN_DADOS, 2, 400, 1)]).build());
  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('Saída').setBackground(COR.VERM_BG).setFontColor(COR.VERMELHO)
    .setRanges([sh.getRange(LIN_DADOS, 2, 400, 1)]).build());
  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('Não').setBackground('#EFEFEF').setFontColor(COR.CINZA)
    .setRanges([sh.getRange(LIN_DADOS, 3, 400, 1),
                sh.getRange(LIN_DADOS, 6, 400, 1),
                sh.getRange(LIN_DADOS, 11, 400, 1)]).build());
  sh.setConditionalFormatRules(regras);

  sh.setFrozenRows(LIN_CAB);
  sh.setHiddenGridlines(true);
  moldura_(sh, LIN_DADOS, 1, 400, 3);
  moldura_(sh, LIN_DADOS, 5, 400, 2);
  moldura_(sh, LIN_DADOS, 8, 400, 4);
}

function moldura_(sh, lin, col, nLin, nCol) {
  sh.getRange(lin, col, nLin, nCol)
    .setBorder(true, true, true, true, true, true, COR.BORDA, SpreadsheetApp.BorderStyle.SOLID);
}

/* Referências usadas dentro das fórmulas da planilha. */
var REF_SALDO_INICIAL = "Configurações!$B$6";
var REF_DIAS_AVISO    = "Configurações!$B$7";

/* Regras de formatação condicional não aceitam referência direta a outra aba;
   é preciso usar INDIRECT. */
var REF_DIAS_AVISO_CF = 'INDIRECT("Configurações!$B$7")';

/* ---------------------------------------------------------------------------
 * 3.3  ABA LANÇAMENTOS  (o coração do sistema)
 * -------------------------------------------------------------------------*/

function criarAbaLancamentos_(ss) {
  var sh = aba_(ss, ABA.LANC, COR.ESCURA);
  sh.clearConditionalFormatRules();
  sh.getRange(1, 1, LIN_CAB, L_TOTAL_COLS).breakApart();
  sh.getRange(1, 1, LIN_CAB, L_TOTAL_COLS).clear();

  titulo_(sh, '💰  LANÇAMENTOS — entradas, saídas e contas a pagar', null, L_TOTAL_COLS);

  // ---- Painel de indicadores (linhas 2 e 3) -------------------------------
  var cards = [
    [1,  '💚  TOTAL DE ENTRADAS', '=SUMIF($C$' + LIN_DADOS + ':$C,"Entrada",$G$' + LIN_DADOS + ':$G)', COR.VERDE,   COR.VERDE_BG],
    [3,  '❤️  TOTAL DE SAÍDAS',   '=SUMIF($C$' + LIN_DADOS + ':$C,"Saída",$G$' + LIN_DADOS + ':$G)',   COR.VERMELHO, COR.VERM_BG],
    [5,  '🏦  SALDO EM CAIXA',    '=' + REF_SALDO_INICIAL + '+$A$3-$C$3',                              COR.AZUL,     COR.AZUL_BG],
    [7,  '🟠  AINDA EM ABERTO',   '=SUMIF($I$' + LIN_DADOS + ':$I,"Em aberto",$G$' + LIN_DADOS + ':$G)', COR.LARANJA, COR.LARA_BG],
    [9,  '🔴  VENCIDO',           '=SUMIFS($G$' + LIN_DADOS + ':$G,$I$' + LIN_DADOS + ':$I,"Em aberto",$H$' + LIN_DADOS + ':$H,"<"&TODAY(),$H$' + LIN_DADOS + ':$H,"<>")', COR.VERMELHO, COR.VERM_BG],
    [11, '📌  Nº DE LANÇAMENTOS', '=COUNTA($B$' + LIN_DADOS + ':$B)',                                  COR.CINZA,    '#F1F3F4']
  ];

  cards.forEach(function (c) {
    var col = c[0];
    sh.getRange(2, col, 1, 2).merge()
      .setValue(c[1]).setBackground(c[4]).setFontColor(c[3])
      .setFontWeight('bold').setFontSize(9)
      .setHorizontalAlignment('center').setVerticalAlignment('middle');
    var v = sh.getRange(3, col, 1, 2).merge()
      .setFormula(c[2]).setBackground(c[4]).setFontColor(c[3])
      .setFontWeight('bold').setFontSize(13)
      .setHorizontalAlignment('center').setVerticalAlignment('middle')
      .setBorder(true, true, true, true, false, false, COR.BORDA, SpreadsheetApp.BorderStyle.SOLID);
    v.setNumberFormat(col === 11 ? '0' : FMT_MOEDA);
  });
  sh.setRowHeight(2, 22);
  sh.setRowHeight(3, 34);

  sh.getRange(4, 1, 1, L_TOTAL_COLS).merge()
    .setValue('👉 Preencha apenas as colunas BRANCAS. As colunas CINZAS (Nº, Situação automática e Saldo Acumulado) ' +
              'se preenchem sozinhas. Marque "Lembrete" para a conta virar evento no Google Agenda.')
    .setBackground(COR.CLARA).setFontSize(9).setFontStyle('italic').setWrap(true);
  sh.setRowHeight(4, 24);

  // ---- Cabeçalho da tabela ------------------------------------------------
  cabecalho_(sh, LIN_CAB, [
    'Nº', 'DATA DO\nLANÇAMENTO', 'TIPO', 'FORMA DE\nPAGAMENTO', 'CATEGORIA', 'DESCRIÇÃO',
    'VALOR (R$)', 'DATA DE\nPAGAMENTO', 'SITUAÇÃO', 'STATUS\n(automático)',
    'FORNECEDOR /\nCLIENTE', 'OBSERVAÇÕES', 'SALDO\nACUMULADO', 'LEMBRETE\nNA AGENDA', 'ID do evento'
  ]);

  // ---- Larguras -----------------------------------------------------------
  var larguras = [45, 100, 90, 140, 200, 300, 110, 105, 100, 135, 170, 220, 120, 80, 10];
  larguras.forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  sh.hideColumns(L.EVENTO);

  // ---- Formatos das colunas de dados --------------------------------------
  var nLin = Math.max(sh.getMaxRows() - LIN_CAB, 1000);
  if (sh.getMaxRows() < LIN_DADOS + 999) {
    sh.insertRowsAfter(sh.getMaxRows(), LIN_DADOS + 999 - sh.getMaxRows());
  }
  nLin = sh.getMaxRows() - LIN_CAB;

  sh.getRange(LIN_DADOS, L.DATA,  nLin, 1).setNumberFormat(FMT_DATA).setHorizontalAlignment('center');
  sh.getRange(LIN_DADOS, L.DTPAG, nLin, 1).setNumberFormat(FMT_DATA).setHorizontalAlignment('center');
  sh.getRange(LIN_DADOS, L.VALOR, nLin, 1).setNumberFormat(FMT_MOEDA);
  sh.getRange(LIN_DADOS, L.ACUM,  nLin, 1).setNumberFormat(FMT_MOEDA);
  sh.getRange(LIN_DADOS, L.NUM,   nLin, 1).setHorizontalAlignment('center');
  sh.getRange(LIN_DADOS, L.DESC,  nLin, 1).setWrap(false);

  // Colunas calculadas ficam cinza para o usuário saber que não deve digitar.
  sh.getRange(LIN_DADOS, L.NUM,    nLin, 1).setBackground(COR.FORMULA);
  sh.getRange(LIN_DADOS, L.STATUS, nLin, 1).setBackground(COR.FORMULA);
  sh.getRange(LIN_DADOS, L.ACUM,   nLin, 1).setBackground(COR.FORMULA).setFontWeight('bold');

  // ---- Validações ---------------------------------------------------------
  sh.getRange(LIN_DADOS, L.TIPO, nLin, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(['Entrada', 'Saída'], true)
      .setAllowInvalid(false).build());

  sh.getRange(LIN_DADOS, L.SITUACAO, nLin, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(['Pago', 'Em aberto'], true)
      .setAllowInvalid(false).build());

  var cad = ss.getSheetByName(ABA.CADASTROS);
  sh.getRange(LIN_DADOS, L.PGTO, nLin, 1).setDataValidation(
    SpreadsheetApp.newDataValidation()
      .requireValueInRange(cad.getRange(LIN_DADOS, 5, 400, 1), true)
      .setAllowInvalid(true).build());

  sh.getRange(LIN_DADOS, L.CATEG, nLin, 1).setDataValidation(
    SpreadsheetApp.newDataValidation()
      .requireValueInRange(cad.getRange(LIN_DADOS, 1, 400, 1), true)
      .setAllowInvalid(true).build());

  sh.getRange(LIN_DADOS, L.LEMBRETE, nLin, 1).insertCheckboxes();
  sh.getRange(LIN_DADOS, L.LEMBRETE, nLin, 1).setHorizontalAlignment('center');

  // ---- Formatação condicional --------------------------------------------
  var tudo  = sh.getRange(LIN_DADOS, 1, nLin, L_TOTAL_COLS);
  var colV  = sh.getRange(LIN_DADOS, L.VALOR, nLin, 1);
  var regras = [];

  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($B' + LIN_DADOS + '<>"",$I' + LIN_DADOS + '="Em aberto",$H' + LIN_DADOS + '<>"",$H' + LIN_DADOS + '<TODAY())')
    .setBackground(COR.VERM_BG).setRanges([tudo]).build());

  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($B' + LIN_DADOS + '<>"",$I' + LIN_DADOS + '="Em aberto",$H' + LIN_DADOS + '=TODAY())')
    .setBackground(COR.AMAR_BG).setRanges([tudo]).build());

  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($B' + LIN_DADOS + '<>"",$I' + LIN_DADOS + '="Em aberto",$H' + LIN_DADOS + '>TODAY(),$H' + LIN_DADOS + '<=TODAY()+' + REF_DIAS_AVISO_CF + ')')
    .setBackground(COR.LARA_BG).setRanges([tudo]).build());

  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($B' + LIN_DADOS + '<>"",$I' + LIN_DADOS + '="Pago")')
    .setBackground(COR.VERDE_BG).setRanges([tudo]).build());

  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=$C' + LIN_DADOS + '="Saída"')
    .setFontColor(COR.VERMELHO).setBold(true).setRanges([colV]).build());

  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=$C' + LIN_DADOS + '="Entrada"')
    .setFontColor(COR.VERDE).setBold(true).setRanges([colV]).build());

  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($B' + LIN_DADOS + '<>"",$M' + LIN_DADOS + '<0)')
    .setFontColor(COR.VERMELHO).setRanges([sh.getRange(LIN_DADOS, L.ACUM, nLin, 1)]).build());

  sh.setConditionalFormatRules(regras);

  sh.setFrozenRows(LIN_CAB);
  sh.setFrozenColumns(2);
  sh.setHiddenGridlines(true);
}

/** Fórmulas automáticas (Nº, Status e Saldo Acumulado) de N linhas. */
function aplicarFormulasLanc_(sh, linIni, nLin) {
  if (nLin <= 0) { return; }
  var d = LIN_DADOS;

  var fNum = [], fStatus = [], fAcum = [];
  for (var i = 0; i < nLin; i++) {
    var r = linIni + i;
    fNum.push(['=IF($B' + r + '="","",COUNTA($B$' + d + ':$B' + r + '))']);
    fStatus.push(['=IF($B' + r + '="","",' +
        'IF($I' + r + '="Pago","✅ Pago",' +
        'IF($H' + r + '="","⚪ Sem data",' +
        'IF($H' + r + '<TODAY(),"🔴 Vencido",' +
        'IF($H' + r + '=TODAY(),"🟡 Vence hoje",' +
        'IF($H' + r + '<=TODAY()+' + REF_DIAS_AVISO + ',"🟠 A vencer","🔵 Programado"))))))']);
    fAcum.push(['=IF($B' + r + '="","",' + REF_SALDO_INICIAL +
        '+SUMIFS($G$' + d + ':$G' + r + ',$C$' + d + ':$C' + r + ',"Entrada")' +
        '-SUMIFS($G$' + d + ':$G' + r + ',$C$' + d + ':$C' + r + ',"Saída"))']);
  }
  sh.getRange(linIni, L.NUM,    nLin, 1).setFormulas(fNum);
  sh.getRange(linIni, L.STATUS, nLin, 1).setFormulas(fStatus);
  sh.getRange(linIni, L.ACUM,   nLin, 1).setFormulas(fAcum);
}

/* ---------------------------------------------------------------------------
 * 3.4  LINHA DE TOTAIS NO FINAL DA TABELA
 * -------------------------------------------------------------------------*/

/** Última linha realmente preenchida de uma coluna (ignora fórmulas vazias). */
function ultimaLinhaDados_(sh, coluna) {
  var max = sh.getMaxRows();
  if (max < LIN_DADOS) { return LIN_DADOS - 1; }
  var vals = sh.getRange(LIN_DADOS, coluna, max - LIN_DADOS + 1, 1).getValues();
  for (var i = vals.length - 1; i >= 0; i--) {
    if (vals[i][0] !== '' && vals[i][0] !== null) { return LIN_DADOS + i; }
  }
  return LIN_DADOS - 1;
}

/** Procura a linha marcada com "TOTAL" na coluna A. Devolve 0 se não existir. */
function localizarLinhaTotal_(sh) {
  var max = sh.getMaxRows();
  var vals = sh.getRange(LIN_DADOS, 1, max - LIN_DADOS + 1, 1).getValues();
  for (var i = 0; i < vals.length; i++) {
    if (String(vals[i][0]).trim() === 'TOTAL') { return LIN_DADOS + i; }
  }
  return 0;
}

/** Colunas que a linha de totais realmente ocupa em cada aba. */
function colunasDoTotal_(nomeAba) {
  return (nomeAba === ABA.LANC)
    ? [L.NUM, L.DESC, L.VALOR, L.SITUACAO, L.STATUS, L.OBS, L.ACUM]
    : [A.NUM, A.VALOR, A.MOTIVO, A.DESCONTADO, A.SALDO, A.SITUACAO];
}

/**
 * Apaga a linha de totais e devolve a linha ao estado normal.
 * `preservar` é a lista de colunas que o usuário acabou de digitar — elas não são apagadas,
 * o que permite começar um lançamento novo digitando em cima da própria linha de totais.
 */
function limparLinhaTotal_(sh, nCols, preservar) {
  var lin = localizarLinhaTotal_(sh);
  if (!lin) { return 0; }
  var rg = sh.getRange(lin, 1, 1, nCols);
  rg.breakApart();
  colunasDoTotal_(sh.getName()).forEach(function (c) {
    if (preservar && preservar.indexOf(c) >= 0) { return; }
    sh.getRange(lin, c).clearContent();
  });
  rg.setBackground(null).setFontColor(null).setFontWeight('normal')
    .setFontSize(10).setHorizontalAlignment('normal')
    .setBorder(false, false, false, false, false, false);
  sh.setRowHeight(lin, 21);
  return lin;
}

/** Recria a linha de totais logo abaixo do último lançamento. */
function atualizarLinhaTotalLanc_(ss) {
  var sh = ss.getSheetByName(ABA.LANC);
  if (!sh) { return; }

  limparLinhaTotal_(sh, L_TOTAL_COLS);

  var ult = ultimaLinhaDados_(sh, L.DATA);
  var lin = (ult < LIN_DADOS) ? LIN_DADOS : ult + 1;

  if (sh.getMaxRows() < lin + 30) {
    sh.insertRowsAfter(sh.getMaxRows(), 60);
    aplicarFormulasLanc_(sh, sh.getMaxRows() - 59, 60);
    formatarNovasLinhasLanc_(sh, sh.getMaxRows() - 59, 60);
  }

  var d = LIN_DADOS;
  sh.getRange(lin, L.NUM).setValue('TOTAL');

  if (ult < LIN_DADOS) {
    sh.getRange(lin, L.DESC).setValue('Nenhum lançamento registrado ainda — comece a preencher na linha ' + LIN_DADOS + '.');
  } else {
    var f = ult; // última linha com dados
    var somaEnt = 'SUMIF($C$' + d + ':$C' + f + ',"Entrada",$G$' + d + ':$G' + f + ')';
    var somaSai = 'SUMIF($C$' + d + ':$C' + f + ',"Saída",$G$' + d + ':$G' + f + ')';
    var somaAbe = 'SUMIF($I$' + d + ':$I' + f + ',"Em aberto",$G$' + d + ':$G' + f + ')';
    var somaVen = 'SUMIFS($G$' + d + ':$G' + f + ',$I$' + d + ':$I' + f + ',"Em aberto",$H$' + d +
                  ':$H' + f + ',"<"&TODAY(),$H$' + d + ':$H' + f + ',"<>")';

    sh.getRange(lin, L.DESC).setFormula(
      '="TOTAIS  ➜   Entradas: "&TEXT(' + somaEnt + ',"R$ #,##0.00")&' +
      '"     Saídas: "&TEXT(' + somaSai + ',"R$ #,##0.00")&' +
      '"     Lançamentos: "&COUNTA($B$' + d + ':$B' + f + ')');

    sh.getRange(lin, L.VALOR).setFormula('=' + somaEnt + '-' + somaSai)
      .setNumberFormat(FMT_MOEDA);

    sh.getRange(lin, L.SITUACAO).setFormula('="Em aberto ➜ "&TEXT(' + somaAbe + ',"R$ #,##0.00")');
    sh.getRange(lin, L.STATUS).setFormula('="Vencido ➜ "&TEXT(' + somaVen + ',"R$ #,##0.00")');
    sh.getRange(lin, L.ACUM).setFormula('=' + REF_SALDO_INICIAL + '+' + somaEnt + '-' + somaSai)
      .setNumberFormat(FMT_MOEDA);
    sh.getRange(lin, L.OBS).setFormula('="Saldo final em caixa ➜"');
  }

  sh.getRange(lin, 1, 1, L_TOTAL_COLS)
    .setBackground(COR.ESCURA).setFontColor('#FFFFFF')
    .setFontWeight('bold').setFontSize(11).setVerticalAlignment('middle')
    .setBorder(true, true, true, true, false, false, COR.ESCURA, SpreadsheetApp.BorderStyle.SOLID_THICK);
  sh.getRange(lin, L.NUM).setHorizontalAlignment('center');
  sh.getRange(lin, L.OBS).setHorizontalAlignment('right');
  sh.setRowHeight(lin, 30);
}

/** Aplica formatos/validações às linhas recém-criadas na aba Lançamentos. */
function formatarNovasLinhasLanc_(sh, linIni, nLin) {
  var ss  = SpreadsheetApp.getActive();
  var cad = ss.getSheetByName(ABA.CADASTROS);
  sh.getRange(linIni, L.DATA,  nLin, 1).setNumberFormat(FMT_DATA).setHorizontalAlignment('center');
  sh.getRange(linIni, L.DTPAG, nLin, 1).setNumberFormat(FMT_DATA).setHorizontalAlignment('center');
  sh.getRange(linIni, L.VALOR, nLin, 1).setNumberFormat(FMT_MOEDA);
  sh.getRange(linIni, L.ACUM,  nLin, 1).setNumberFormat(FMT_MOEDA).setBackground(COR.FORMULA).setFontWeight('bold');
  sh.getRange(linIni, L.NUM,   nLin, 1).setBackground(COR.FORMULA).setHorizontalAlignment('center');
  sh.getRange(linIni, L.STATUS, nLin, 1).setBackground(COR.FORMULA);
  sh.getRange(linIni, L.TIPO, nLin, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(['Entrada', 'Saída'], true).setAllowInvalid(false).build());
  sh.getRange(linIni, L.SITUACAO, nLin, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(['Pago', 'Em aberto'], true).setAllowInvalid(false).build());
  sh.getRange(linIni, L.PGTO, nLin, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInRange(cad.getRange(LIN_DADOS, 5, 400, 1), true).setAllowInvalid(true).build());
  sh.getRange(linIni, L.CATEG, nLin, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInRange(cad.getRange(LIN_DADOS, 1, 400, 1), true).setAllowInvalid(true).build());
  sh.getRange(linIni, L.LEMBRETE, nLin, 1).insertCheckboxes();
  sh.getRange(linIni, L.LEMBRETE, nLin, 1).setHorizontalAlignment('center');
}

/* ---------------------------------------------------------------------------
 * 3.5  ABA ADIANTAMENTOS (vales dos colaboradores)
 * -------------------------------------------------------------------------*/

function criarAbaAdiantamentos_(ss) {
  var sh = aba_(ss, ABA.ADIANT, COR.LARANJA);
  sh.clearConditionalFormatRules();
  sh.getRange(1, 1, LIN_CAB, 20).breakApart();
  sh.getRange(1, 1, LIN_CAB, 20).clear();

  titulo_(sh, '🤝  ADIANTAMENTOS / VALES DOS COLABORADORES', null, A_TOTAL_COLS);

  var d = LIN_DADOS;
  var cards = [
    [1, '💸  TOTAL ADIANTADO',   '=SUM($D$' + d + ':$D)', COR.LARANJA,  COR.LARA_BG],
    [3, '✅  JÁ DESCONTADO',     '=SUM($H$' + d + ':$H)', COR.VERDE,    COR.VERDE_BG],
    [5, '🔴  SALDO A DESCONTAR', '=$A$3-$C$3',            COR.VERMELHO, COR.VERM_BG],
    [7, '👥  COLABORADORES COM SALDO',
        '=COUNTIF($T$' + d + ':$T,">0")',                 COR.CINZA,    '#F1F3F4']
  ];
  cards.forEach(function (c) {
    var col = c[0];
    sh.getRange(2, col, 1, 2).merge().setValue(c[1])
      .setBackground(c[4]).setFontColor(c[3]).setFontWeight('bold').setFontSize(9)
      .setHorizontalAlignment('center').setVerticalAlignment('middle');
    sh.getRange(3, col, 1, 2).merge().setFormula(c[2])
      .setBackground(c[4]).setFontColor(c[3]).setFontWeight('bold').setFontSize(13)
      .setHorizontalAlignment('center').setVerticalAlignment('middle')
      .setNumberFormat(col === 7 ? '0' : FMT_MOEDA)
      .setBorder(true, true, true, true, false, false, COR.BORDA, SpreadsheetApp.BorderStyle.SOLID);
  });
  sh.setRowHeight(2, 22);
  sh.setRowHeight(3, 34);

  sh.getRange(4, 1, 1, A_TOTAL_COLS).merge()
    .setValue('👉 Registre aqui todo vale/adiantamento. Quando descontar em folha, escreva o valor descontado na coluna H — ' +
              'o saldo devedor e a situação se atualizam sozinhos. Marque "Lançar como saída" para jogar o vale ' +
              'automaticamente na aba Lançamentos pelo menu 🏪 Gestão da Loja.')
    .setBackground(COR.CLARA).setFontSize(9).setFontStyle('italic').setWrap(true);
  sh.setRowHeight(4, 30);

  cabecalho_(sh, LIN_CAB, [
    'Nº', 'DATA DO\nADIANTAMENTO', 'COLABORADOR', 'VALOR (R$)', 'FORMA DE\nPAGAMENTO',
    'MOTIVO', 'DESCONTAR\nEM', 'JÁ DESCONTADO\n(R$)', 'SALDO DEVEDOR\n(R$)',
    'SITUAÇÃO\n(automático)', 'OBSERVAÇÕES', 'LANÇAR COMO\nSAÍDA?', 'Nº DO\nLANÇAMENTO',
    'LEMBRETE\nNA AGENDA', 'ID do evento'
  ]);

  var larguras = [45, 110, 200, 110, 140, 240, 105, 120, 125, 130, 220, 95, 95, 85, 10];
  larguras.forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  sh.hideColumns(A.EVENTO);

  if (sh.getMaxRows() < LIN_DADOS + 499) {
    sh.insertRowsAfter(sh.getMaxRows(), LIN_DADOS + 499 - sh.getMaxRows());
  }
  var nLin = sh.getMaxRows() - LIN_CAB;

  sh.getRange(LIN_DADOS, A.DATA,   nLin, 1).setNumberFormat(FMT_DATA).setHorizontalAlignment('center');
  sh.getRange(LIN_DADOS, A.DTDESC, nLin, 1).setNumberFormat(FMT_DATA).setHorizontalAlignment('center');
  sh.getRange(LIN_DADOS, A.VALOR,      nLin, 1).setNumberFormat(FMT_MOEDA);
  sh.getRange(LIN_DADOS, A.DESCONTADO, nLin, 1).setNumberFormat(FMT_MOEDA);
  sh.getRange(LIN_DADOS, A.SALDO,      nLin, 1).setNumberFormat(FMT_MOEDA).setFontWeight('bold');
  sh.getRange(LIN_DADOS, A.NUM,      nLin, 1).setBackground(COR.FORMULA).setHorizontalAlignment('center');
  sh.getRange(LIN_DADOS, A.SALDO,    nLin, 1).setBackground(COR.FORMULA);
  sh.getRange(LIN_DADOS, A.SITUACAO, nLin, 1).setBackground(COR.FORMULA);
  sh.getRange(LIN_DADOS, A.NLANC,    nLin, 1).setBackground(COR.FORMULA).setHorizontalAlignment('center');

  var cad = ss.getSheetByName(ABA.CADASTROS);
  sh.getRange(LIN_DADOS, A.COLAB, nLin, 1).setDataValidation(
    SpreadsheetApp.newDataValidation()
      .requireValueInRange(cad.getRange(LIN_DADOS, 8, 400, 1), true).setAllowInvalid(true).build());
  sh.getRange(LIN_DADOS, A.PGTO, nLin, 1).setDataValidation(
    SpreadsheetApp.newDataValidation()
      .requireValueInRange(cad.getRange(LIN_DADOS, 5, 400, 1), true).setAllowInvalid(true).build());
  sh.getRange(LIN_DADOS, A.LANCAR,   nLin, 1).insertCheckboxes().setHorizontalAlignment('center');
  sh.getRange(LIN_DADOS, A.LEMBRETE, nLin, 1).insertCheckboxes().setHorizontalAlignment('center');

  // ---- Resumo por colaborador (colunas Q a T) -----------------------------
  sh.getRange(LIN_CAB, 17, 1, 4).setValues([['COLABORADOR', 'ADIANTADO', 'DESCONTADO', 'SALDO DEVEDOR']])
    .setBackground(COR.CABECALHO).setFontColor(COR.TEXTO_CAB).setFontWeight('bold')
    .setFontSize(10).setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
  sh.getRange(3, 17, 1, 4).merge().setValue('📊  RESUMO POR COLABORADOR')
    .setBackground(COR.ESCURA).setFontColor('#FFFFFF').setFontWeight('bold')
    .setHorizontalAlignment('center').setVerticalAlignment('middle');

  sh.getRange(LIN_DADOS, 17).setFormula(
    '=IFERROR(SORT(FILTER(Cadastros!$H$' + d + ':$H$405,Cadastros!$H$' + d + ':$H$405<>"",' +
    'Cadastros!$K$' + d + ':$K$405<>"Não"),1,TRUE),"")');
  sh.getRange(LIN_DADOS, 18).setFormula(
    '=ARRAYFORMULA(IF($Q$' + d + ':$Q$205="","",SUMIF($C$' + d + ':$C,$Q$' + d + ':$Q$205,$D$' + d + ':$D)))');
  sh.getRange(LIN_DADOS, 19).setFormula(
    '=ARRAYFORMULA(IF($Q$' + d + ':$Q$205="","",SUMIF($C$' + d + ':$C,$Q$' + d + ':$Q$205,$H$' + d + ':$H)))');
  sh.getRange(LIN_DADOS, 20).setFormula(
    '=ARRAYFORMULA(IF($Q$' + d + ':$Q$205="","",$R$' + d + ':$R$205-$S$' + d + ':$S$205))');

  sh.getRange(LIN_DADOS, 18, 200, 3).setNumberFormat(FMT_MOEDA).setBackground(COR.FORMULA);
  sh.getRange(LIN_DADOS, 17, 200, 1).setBackground(COR.FORMULA);
  sh.setColumnWidth(16, 24);
  sh.setColumnWidth(17, 200); sh.setColumnWidth(18, 110);
  sh.setColumnWidth(19, 110); sh.setColumnWidth(20, 125);
  moldura_(sh, LIN_DADOS, 17, 200, 4);

  // ---- Formatação condicional --------------------------------------------
  var tudo = sh.getRange(LIN_DADOS, 1, nLin, A_TOTAL_COLS);
  var regras = [];
  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($B' + d + '<>"",$I' + d + '<=0)')
    .setBackground(COR.VERDE_BG).setRanges([tudo]).build());
  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($B' + d + '<>"",$I' + d + '>0,N($H' + d + ')>0)')
    .setBackground(COR.AMAR_BG).setRanges([tudo]).build());
  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($B' + d + '<>"",$I' + d + '>0,N($H' + d + ')=0)')
    .setBackground(COR.LARA_BG).setRanges([tudo]).build());
  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenNumberGreaterThan(0).setFontColor(COR.VERMELHO).setBold(true)
    .setRanges([sh.getRange(LIN_DADOS, 20, 200, 1)]).build());
  sh.setConditionalFormatRules(regras);

  sh.setFrozenRows(LIN_CAB);
  sh.setFrozenColumns(3);
  sh.setHiddenGridlines(true);
}

/** Fórmulas automáticas da aba Adiantamentos. */
function aplicarFormulasAdiant_(sh, linIni, nLin) {
  if (nLin <= 0) { return; }
  var d = LIN_DADOS;
  var fNum = [], fSaldo = [], fSit = [];
  for (var i = 0; i < nLin; i++) {
    var r = linIni + i;
    fNum.push(['=IF($B' + r + '="","",COUNTA($B$' + d + ':$B' + r + '))']);
    fSaldo.push(['=IF($B' + r + '="","",N($D' + r + ')-N($H' + r + '))']);
    fSit.push(['=IF($B' + r + '="","",' +
      'IF(N($H' + r + ')>=N($D' + r + '),"✅ Quitado",' +
      'IF(N($H' + r + ')>0,"🟠 Descontado em parte","🔴 Em aberto")))']);
  }
  sh.getRange(linIni, A.NUM,      nLin, 1).setFormulas(fNum);
  sh.getRange(linIni, A.SALDO,    nLin, 1).setFormulas(fSaldo);
  sh.getRange(linIni, A.SITUACAO, nLin, 1).setFormulas(fSit);
}

/** Linha de totais da aba Adiantamentos. */
function atualizarLinhaTotalAdiant_(ss) {
  var sh = ss.getSheetByName(ABA.ADIANT);
  if (!sh) { return; }

  limparLinhaTotal_(sh, A_TOTAL_COLS);

  var ult = ultimaLinhaDados_(sh, A.DATA);
  var lin = (ult < LIN_DADOS) ? LIN_DADOS : ult + 1;

  if (sh.getMaxRows() < lin + 20) {
    sh.insertRowsAfter(sh.getMaxRows(), 40);
  }

  var d = LIN_DADOS;
  sh.getRange(lin, A.NUM).setValue('TOTAL');

  if (ult < LIN_DADOS) {
    sh.getRange(lin, A.MOTIVO).setValue('Nenhum adiantamento registrado ainda.');
  } else {
    sh.getRange(lin, A.MOTIVO).setFormula(
      '="TOTAIS  ➜   "&COUNTA($B$' + d + ':$B' + ult + ')&" adiantamento(s) de "&' +
      'COUNTA(UNIQUE(FILTER($C$' + d + ':$C' + ult + ',$C$' + d + ':$C' + ult + '<>"")))&" colaborador(es)"');
    sh.getRange(lin, A.VALOR).setFormula('=SUM($D$' + d + ':$D' + ult + ')').setNumberFormat(FMT_MOEDA);
    sh.getRange(lin, A.DESCONTADO).setFormula('=SUM($H$' + d + ':$H' + ult + ')').setNumberFormat(FMT_MOEDA);
    sh.getRange(lin, A.SALDO).setFormula('=SUM($D$' + d + ':$D' + ult + ')-SUM($H$' + d + ':$H' + ult + ')')
      .setNumberFormat(FMT_MOEDA);
    sh.getRange(lin, A.SITUACAO).setFormula('="Saldo devedor total"');
  }

  sh.getRange(lin, 1, 1, A_TOTAL_COLS)
    .setBackground(COR.ESCURA).setFontColor('#FFFFFF').setFontWeight('bold')
    .setFontSize(11).setVerticalAlignment('middle')
    .setBorder(true, true, true, true, false, false, COR.ESCURA, SpreadsheetApp.BorderStyle.SOLID_THICK);
  sh.getRange(lin, A.NUM).setHorizontalAlignment('center');
  sh.setRowHeight(lin, 30);
}

/* ---------------------------------------------------------------------------
 * 3.6  ABA AGENDA (contas a pagar/receber em aberto, em ordem de vencimento)
 * -------------------------------------------------------------------------*/

function criarAbaAgenda_(ss) {
  var sh = aba_(ss, ABA.AGENDA, COR.AZUL);
  sh.clear();
  sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).breakApart();
  sh.clearConditionalFormatRules();

  var d = LIN_DADOS;
  titulo_(sh, '📅  AGENDA — o que está em aberto, do mais urgente para o menos urgente', null, 12);

  sh.getRange(2, 1, 1, 7).merge()
    .setValue('💳  CONTAS E LANÇAMENTOS EM ABERTO')
    .setBackground(COR.PRIMARIA).setFontColor('#FFFFFF').setFontWeight('bold')
    .setHorizontalAlignment('center').setVerticalAlignment('middle');
  sh.getRange(2, 9, 1, 4).merge()
    .setValue('🤝  ADIANTAMENTOS A DESCONTAR')
    .setBackground(COR.LARANJA).setFontColor('#FFFFFF').setFontWeight('bold')
    .setHorizontalAlignment('center').setVerticalAlignment('middle');
  sh.setRowHeight(2, 26);

  sh.getRange(4, 1, 1, 12).merge()
    .setValue('Esta aba é 100% automática — não digite nada aqui. Ela lê a aba Lançamentos e a aba Adiantamentos. ' +
              'Use o menu 🏪 Gestão da Loja ▸ 📅 Sincronizar com o Google Agenda para jogar tudo isto na sua agenda.')
    .setBackground(COR.CLARA).setFontSize(9).setFontStyle('italic').setWrap(true);
  sh.setRowHeight(4, 26);

  cabecalho_(sh, LIN_CAB, ['VENCIMENTO', 'TIPO', 'CATEGORIA', 'DESCRIÇÃO', 'VALOR (R$)',
                           'FORNECEDOR / CLIENTE', 'ALERTA', '',
                           'COLABORADOR', 'DATA DO VALE', 'SALDO DEVEDOR', 'DESCONTAR EM']);
  sh.getRange(LIN_CAB, 8).setBackground('#FFFFFF');

  sh.getRange(d, 1).setFormula(
    '=IFERROR(QUERY(Lançamentos!$B$' + d + ':$N$5000,' +
    '"select H, C, E, F, G, K where B is not null and H is not null and lower(I) = \'em aberto\' order by H asc",0),' +
    '"✅ Nada em aberto no momento. Tudo em dia!")');

  sh.getRange(d, 7).setFormula(
    '=ARRAYFORMULA(IFERROR(IF($A$' + d + ':$A$500="","",' +
    'IF(NOT(ISNUMBER($A$' + d + ':$A$500)),"",' +
    'IF($A$' + d + ':$A$500<TODAY(),"🔴 VENCIDO há "&(TODAY()-$A$' + d + ':$A$500)&" dia(s)",' +
    'IF($A$' + d + ':$A$500=TODAY(),"🟡 VENCE HOJE",' +
    'IF($A$' + d + ':$A$500<=TODAY()+' + REF_DIAS_AVISO + ',"🟠 faltam "&($A$' + d + ':$A$500-TODAY())&" dia(s)",' +
    '"🔵 faltam "&($A$' + d + ':$A$500-TODAY())&" dia(s)"))))),""))');

  sh.getRange(d, 9).setFormula(
    '=IFERROR(QUERY(Adiantamentos!$B$' + d + ':$J$5000,' +
    '"select C, B, I, G where B is not null and I > 0 order by G asc",0),' +
    '"✅ Nenhum adiantamento em aberto.")');

  var nLin = 500;
  sh.getRange(d, 1,  nLin, 1).setNumberFormat(FMT_DATA).setHorizontalAlignment('center');
  sh.getRange(d, 5,  nLin, 1).setNumberFormat(FMT_MOEDA);
  sh.getRange(d, 10, nLin, 1).setNumberFormat(FMT_DATA).setHorizontalAlignment('center');
  sh.getRange(d, 11, nLin, 1).setNumberFormat(FMT_MOEDA);
  sh.getRange(d, 12, nLin, 1).setNumberFormat(FMT_DATA).setHorizontalAlignment('center');

  var larguras = [110, 90, 190, 300, 110, 170, 175, 24, 190, 110, 120, 110];
  larguras.forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });

  var regras = [];
  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($A' + d + '<>"",ISNUMBER($A' + d + '),$A' + d + '<TODAY())')
    .setBackground(COR.VERM_BG).setFontColor(COR.VERMELHO)
    .setRanges([sh.getRange(d, 1, nLin, 7)]).build());
  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($A' + d + '<>"",ISNUMBER($A' + d + '),$A' + d + '=TODAY())')
    .setBackground(COR.AMAR_BG).setFontColor(COR.AMARELO)
    .setRanges([sh.getRange(d, 1, nLin, 7)]).build());
  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($A' + d + '<>"",ISNUMBER($A' + d + '),$A' + d + '>TODAY(),$A' + d + '<=TODAY()+' + REF_DIAS_AVISO_CF + ')')
    .setBackground(COR.LARA_BG).setFontColor(COR.LARANJA)
    .setRanges([sh.getRange(d, 1, nLin, 7)]).build());
  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($L' + d + '<>"",ISNUMBER($L' + d + '),$L' + d + '<=TODAY())')
    .setBackground(COR.VERM_BG).setFontColor(COR.VERMELHO)
    .setRanges([sh.getRange(d, 9, nLin, 4)]).build());
  sh.setConditionalFormatRules(regras);

  sh.setFrozenRows(LIN_CAB);
  sh.setHiddenGridlines(true);
}

/* ---------------------------------------------------------------------------
 * 3.7  ABA RELATÓRIO MENSAL
 *      Versão base: puxa tudo automaticamente da aba Lançamentos e
 *      Adiantamentos a partir do mês/ano escolhidos no topo.
 * -------------------------------------------------------------------------*/

/** Monta um SUMIFS que respeita o período e a base de data escolhidos. */
function somaPeriodo_(criterios, ini, fim) {
  ini = ini || '$B$3';
  fim = fim || '$D$3';
  function base(col) {
    var s = 'SUMIFS(Lançamentos!$G$6:$G,Lançamentos!$' + col + '$6:$' + col + ',">="&' + ini +
            ',Lançamentos!$' + col + '$6:$' + col + ',"<="&' + fim;
    (criterios || []).forEach(function (c) {
      s += ',Lançamentos!$' + c[0] + '$6:$' + c[0] + ',' + c[1];
    });
    return s + ')';
  }
  return 'IF($F$2="Data de Pagamento",' + base('H') + ',' + base('B') + ')';
}

/** Monta um COUNTIFS que respeita o período e a base de data escolhidos. */
function contaPeriodo_(criterios, ini, fim) {
  ini = ini || '$B$3';
  fim = fim || '$D$3';
  function base(col) {
    var s = 'COUNTIFS(Lançamentos!$' + col + '$6:$' + col + ',">="&' + ini +
            ',Lançamentos!$' + col + '$6:$' + col + ',"<="&' + fim;
    (criterios || []).forEach(function (c) {
      s += ',Lançamentos!$' + c[0] + '$6:$' + c[0] + ',' + c[1];
    });
    return s + ')';
  }
  return 'IF($F$2="Data de Pagamento",' + base('H') + ',' + base('B') + ')';
}

/** Cabeçalho de seção do relatório. */
function secao_(sh, linha, col, nCols, texto, cor) {
  sh.getRange(linha, col, 1, nCols).merge()
    .setValue(texto)
    .setBackground(cor || COR.ESCURA).setFontColor('#FFFFFF')
    .setFontWeight('bold').setFontSize(11)
    .setVerticalAlignment('middle').setHorizontalAlignment('left');
  sh.setRowHeight(linha, 28);
}

function subCabecalho_(sh, linha, col, textos) {
  sh.getRange(linha, col, 1, textos.length).setValues([textos])
    .setBackground(COR.CLARA).setFontColor(COR.ESCURA)
    .setFontWeight('bold').setFontSize(9)
    .setHorizontalAlignment('center').setVerticalAlignment('middle')
    .setBorder(true, true, true, true, true, true, COR.BORDA, SpreadsheetApp.BorderStyle.SOLID);
  sh.setRowHeight(linha, 24);
}

function criarAbaRelatorio_(ss) {
  var sh = aba_(ss, ABA.REL, COR.VERDE);
  sh.clear();
  sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).breakApart();
  sh.clearConditionalFormatRules();
  if (sh.getMaxRows() < 130) { sh.insertRowsAfter(sh.getMaxRows(), 130 - sh.getMaxRows()); }
  if (sh.getMaxColumns() < 10) { sh.insertColumnsAfter(sh.getMaxColumns(), 10 - sh.getMaxColumns()); }

  // ---- Título e controles -------------------------------------------------
  sh.getRange(1, 1, 1, 9).merge()
    .setFormula('="📊  RELATÓRIO MENSAL  —  "&Configurações!$B$4&"   |   "&$B$2&" / "&$D$2')
    .setBackground(COR.ESCURA).setFontColor('#FFFFFF').setFontSize(15).setFontWeight('bold')
    .setVerticalAlignment('middle');
  sh.setRowHeight(1, 44);

  var hoje = new Date();
  sh.getRange(2, 1).setValue('MÊS').setFontWeight('bold').setFontSize(9).setHorizontalAlignment('right');
  sh.getRange(2, 2).setValue(MESES[hoje.getMonth()]);
  sh.getRange(2, 3).setValue('ANO').setFontWeight('bold').setFontSize(9).setHorizontalAlignment('right');
  sh.getRange(2, 4).setValue(hoje.getFullYear()).setNumberFormat('0');
  sh.getRange(2, 5).setValue('BASE').setFontWeight('bold').setFontSize(9).setHorizontalAlignment('right');
  sh.getRange(2, 6).setValue('Data de Pagamento');

  sh.getRange(2, 2).setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(MESES, true).setAllowInvalid(false).build());
  sh.getRange(2, 6).setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(['Data de Pagamento', 'Data do Lançamento'], true).setAllowInvalid(false).build());

  sh.getRange(2, 2, 1, 1).setBackground('#FFFFFF');
  sh.getRange(2, 1, 1, 6)
    .setBorder(true, true, true, true, true, true, COR.BORDA, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(2, 2).setFontWeight('bold').setHorizontalAlignment('center');
  sh.getRange(2, 4).setFontWeight('bold').setHorizontalAlignment('center');
  sh.getRange(2, 6).setFontWeight('bold').setHorizontalAlignment('center');
  sh.setRowHeight(2, 30);

  var listaMeses = '{"' + MESES.join('";"') + '"}';
  sh.getRange(3, 1).setValue('Período:').setFontSize(9).setFontColor(COR.CINZA).setHorizontalAlignment('right');
  sh.getRange(3, 2).setFormula('=DATE($D$2,MATCH($B$2,' + listaMeses + ',0),1)').setNumberFormat(FMT_DATA);
  sh.getRange(3, 3).setValue('até').setFontSize(9).setFontColor(COR.CINZA).setHorizontalAlignment('center');
  sh.getRange(3, 4).setFormula('=EOMONTH($B$3,0)').setNumberFormat(FMT_DATA);
  sh.getRange(3, 6).setValue('Mês anterior:').setFontSize(9).setFontColor(COR.CINZA).setHorizontalAlignment('right');
  sh.getRange(3, 7).setFormula('=EDATE($B$3,-1)').setNumberFormat(FMT_DATA);
  sh.getRange(3, 8).setValue('até').setFontSize(9).setFontColor(COR.CINZA).setHorizontalAlignment('center');
  sh.getRange(3, 9).setFormula('=EOMONTH($G$3,0)').setNumberFormat(FMT_DATA);
  sh.getRange(3, 1, 1, 9).setFontSize(9).setFontColor(COR.CINZA);
  sh.setRowHeight(3, 20);

  // ---- Bloco 1: Resumo do mês --------------------------------------------
  secao_(sh, 5, 1, 4, '📊  RESUMO DO MÊS');

  var linhas = [
    ['💚  Total de ENTRADAS',                 '=' + somaPeriodo_([['C', '"Entrada"']]),                                   FMT_MOEDA, COR.VERDE],
    ['❤️  Total de SAÍDAS',                   '=' + somaPeriodo_([['C', '"Saída"']]),                                     FMT_MOEDA, COR.VERMELHO],
    ['🏁  RESULTADO DO MÊS (entradas − saídas)', '=$C$6-$C$7',                                                            FMT_MOEDA, COR.ESCURA],
    ['✅  Total já PAGO / recebido',           '=' + somaPeriodo_([['I', '"Pago"']]),                                      FMT_MOEDA, COR.VERDE],
    ['🟠  Total ainda EM ABERTO',              '=' + somaPeriodo_([['I', '"Em aberto"']]),                                 FMT_MOEDA, COR.LARANJA],
    ['🔴  Total VENCIDO e não pago',           '=' + somaPeriodo_([['I', '"Em aberto"'], ['H', '"<"&TODAY()'], ['H', '"<>"']]), FMT_MOEDA, COR.VERMELHO],
    ['🤝  Adiantamentos concedidos no mês',    '=SUMIFS(Adiantamentos!$D$6:$D,Adiantamentos!$B$6:$B,">="&$B$3,Adiantamentos!$B$6:$B,"<="&$D$3)', FMT_MOEDA, COR.LARANJA],
    ['📌  Quantidade de lançamentos',          '=' + contaPeriodo_([]),                                                    '0',       COR.CINZA],
    ['📉  Valor médio das saídas',             '=IFERROR($C$7/' + contaPeriodo_([['C', '"Saída"']]) + ',0)',               FMT_MOEDA, COR.CINZA]
  ];

  linhas.forEach(function (item, i) {
    var lin = 6 + i;
    sh.getRange(lin, 1, 1, 2).merge().setValue(item[0])
      .setFontSize(10).setVerticalAlignment('middle');
    sh.getRange(lin, 3, 1, 2).merge().setFormula(item[1])
      .setNumberFormat(item[2]).setFontWeight('bold').setFontSize(11)
      .setFontColor(item[3]).setHorizontalAlignment('right').setVerticalAlignment('middle');
    sh.setRowHeight(lin, 25);
  });
  sh.getRange(8, 1, 1, 4).setBackground(COR.CLARA);
  sh.getRange(6, 1, 9, 4)
    .setBorder(true, true, true, true, true, true, COR.BORDA, SpreadsheetApp.BorderStyle.SOLID);

  // ---- Bloco 2: Comparativo com o mês anterior ----------------------------
  secao_(sh, 5, 6, 4, '📈  COMPARATIVO COM O MÊS ANTERIOR', COR.PRIMARIA);
  subCabecalho_(sh, 6, 6, ['Indicador', 'Mês anterior', 'Mês atual', 'Variação']);

  var comp = [
    ['Entradas',  somaPeriodo_([['C', '"Entrada"']], '$G$3', '$I$3'), '$C$6'],
    ['Saídas',    somaPeriodo_([['C', '"Saída"']],   '$G$3', '$I$3'), '$C$7'],
    ['Resultado', null,                                               '$C$8'],
    ['Em aberto', somaPeriodo_([['I', '"Em aberto"']], '$G$3', '$I$3'), '$C$10']
  ];
  comp.forEach(function (c, i) {
    var lin = 7 + i;
    sh.getRange(lin, 6).setValue(c[0]).setFontSize(10);
    if (c[1]) { sh.getRange(lin, 7).setFormula('=' + c[1]); }
    else      { sh.getRange(lin, 7).setFormula('=$G$7-$G$8'); }
    sh.getRange(lin, 8).setFormula('=' + c[2]);
    sh.getRange(lin, 9).setFormula('=IF(N($G' + lin + ')=0,"—",($H' + lin + '-$G' + lin + ')/ABS($G' + lin + '))');
    sh.getRange(lin, 7, 1, 2).setNumberFormat(FMT_MOEDA).setHorizontalAlignment('right');
    sh.getRange(lin, 9).setNumberFormat('+0.0%;-0.0%;0.0%').setHorizontalAlignment('center').setFontWeight('bold');
    sh.setRowHeight(lin, 25);
  });
  sh.getRange(7, 6, 4, 4)
    .setBorder(true, true, true, true, true, true, COR.BORDA, SpreadsheetApp.BorderStyle.SOLID);

  sh.getRange(12, 6, 3, 4).merge()
    .setValue('ℹ️  "BASE = Data de Pagamento" mostra o dinheiro que realmente entrou/saiu no mês (regime de caixa). ' +
              '"Data do Lançamento" mostra tudo o que foi registrado no mês, pago ou não (regime de competência).')
    .setBackground(COR.AMAR_BG).setFontColor(COR.AMARELO).setFontSize(9).setWrap(true)
    .setVerticalAlignment('middle');

  // ---- Fórmulas auxiliares reutilizadas nos blocos seguintes -------------
  var BASE = 'IF($F$2="Data de Pagamento",Lançamentos!$H$6:$H,Lançamentos!$B$6:$B)';
  var NO_PERIODO = BASE + '>=$B$3,' + BASE + '<=$D$3';

  function agrupar(colAgrup, tipo) {
    return '=IFERROR(QUERY(FILTER({Lançamentos!$' + colAgrup + '$6:$' + colAgrup + ',Lançamentos!$G$6:$G},' +
           'Lançamentos!$C$6:$C="' + tipo + '",Lançamentos!$' + colAgrup + '$6:$' + colAgrup + '<>"",' + NO_PERIODO + '),' +
           '"select Col1, sum(Col2), count(Col2) group by Col1 order by sum(Col2) desc ' +
           'label Col1 \'\', sum(Col2) \'\', count(Col2) \'\'",0),"— sem movimento neste mês —")';
  }

  // ---- Bloco 3: Saídas e entradas por categoria ---------------------------
  secao_(sh, 16, 1, 4, '❤️  SAÍDAS POR CATEGORIA', COR.VERMELHO);
  subCabecalho_(sh, 17, 1, ['Categoria', 'Valor (R$)', 'Qtd', '% do total']);
  sh.getRange(18, 1).setFormula(agrupar('E', 'Saída'));
  sh.getRange(18, 4).setFormula('=ARRAYFORMULA(IF($B$18:$B$52="","",IF($C$7=0,0,$B$18:$B$52/$C$7)))');

  secao_(sh, 16, 6, 4, '💚  ENTRADAS POR CATEGORIA', COR.VERDE);
  subCabecalho_(sh, 17, 6, ['Categoria', 'Valor (R$)', 'Qtd', '% do total']);
  sh.getRange(18, 6).setFormula(agrupar('E', 'Entrada'));
  sh.getRange(18, 9).setFormula('=ARRAYFORMULA(IF($G$18:$G$52="","",IF($C$6=0,0,$G$18:$G$52/$C$6)))');

  // ---- Bloco 4: Formas de pagamento e maiores saídas ---------------------
  secao_(sh, 54, 1, 4, '💳  SAÍDAS POR FORMA DE PAGAMENTO', COR.PRIMARIA);
  subCabecalho_(sh, 55, 1, ['Forma de pagamento', 'Valor (R$)', 'Qtd', '% do total']);
  sh.getRange(56, 1).setFormula(agrupar('D', 'Saída'));
  sh.getRange(56, 4).setFormula('=ARRAYFORMULA(IF($B$56:$B$70="","",IF($C$7=0,0,$B$56:$B$70/$C$7)))');

  secao_(sh, 54, 6, 4, '🏆  10 MAIORES SAÍDAS DO MÊS', COR.LARANJA);
  subCabecalho_(sh, 55, 6, ['Descrição', 'Categoria', 'Valor (R$)', 'Data']);
  sh.getRange(56, 6).setFormula(
    '=IFERROR(SORTN(FILTER({Lançamentos!$F$6:$F,Lançamentos!$E$6:$E,Lançamentos!$G$6:$G,' + BASE + '},' +
    'Lançamentos!$C$6:$C="Saída",' + NO_PERIODO + '),10,0,3,FALSE),"— sem saídas neste mês —")');

  // ---- Bloco 5: Contas em aberto e adiantamentos do mês ------------------
  secao_(sh, 73, 1, 4, '📋  CONTAS DESTE MÊS AINDA EM ABERTO', COR.VERMELHO);
  subCabecalho_(sh, 74, 1, ['Descrição', 'Categoria', 'Vencimento', 'Valor (R$)']);
  sh.getRange(75, 1).setFormula(
    '=IFERROR(SORT(FILTER({Lançamentos!$F$6:$F,Lançamentos!$E$6:$E,Lançamentos!$H$6:$H,Lançamentos!$G$6:$G},' +
    'Lançamentos!$I$6:$I="Em aberto",Lançamentos!$H$6:$H>=$B$3,Lançamentos!$H$6:$H<=$D$3),3,TRUE),' +
    '"✅ Nenhuma conta deste mês está em aberto.")');

  secao_(sh, 73, 6, 4, '🤝  ADIANTAMENTOS DO MÊS', COR.LARANJA);
  subCabecalho_(sh, 74, 6, ['Colaborador', 'Data', 'Valor (R$)', 'Saldo devedor']);
  sh.getRange(75, 6).setFormula(
    '=IFERROR(SORT(FILTER({Adiantamentos!$C$6:$C,Adiantamentos!$B$6:$B,Adiantamentos!$D$6:$D,Adiantamentos!$I$6:$I},' +
    'Adiantamentos!$B$6:$B>=$B$3,Adiantamentos!$B$6:$B<=$D$3),2,TRUE),' +
    '"— nenhum adiantamento neste mês —")');

  // ---- Formatos das áreas dinâmicas --------------------------------------
  sh.getRange(18, 2, 35, 1).setNumberFormat(FMT_MOEDA);
  sh.getRange(18, 3, 35, 1).setNumberFormat('0').setHorizontalAlignment('center');
  sh.getRange(18, 4, 35, 1).setNumberFormat('0.0%').setHorizontalAlignment('center');
  sh.getRange(18, 7, 35, 1).setNumberFormat(FMT_MOEDA);
  sh.getRange(18, 8, 35, 1).setNumberFormat('0').setHorizontalAlignment('center');
  sh.getRange(18, 9, 35, 1).setNumberFormat('0.0%').setHorizontalAlignment('center');

  sh.getRange(56, 2, 15, 1).setNumberFormat(FMT_MOEDA);
  sh.getRange(56, 3, 15, 1).setNumberFormat('0').setHorizontalAlignment('center');
  sh.getRange(56, 4, 15, 1).setNumberFormat('0.0%').setHorizontalAlignment('center');
  sh.getRange(56, 8, 15, 1).setNumberFormat(FMT_MOEDA);
  sh.getRange(56, 9, 15, 1).setNumberFormat(FMT_DATA).setHorizontalAlignment('center');

  sh.getRange(75, 3, 30, 1).setNumberFormat(FMT_DATA).setHorizontalAlignment('center');
  sh.getRange(75, 4, 30, 1).setNumberFormat(FMT_MOEDA);
  sh.getRange(75, 7, 30, 1).setNumberFormat(FMT_DATA).setHorizontalAlignment('center');
  sh.getRange(75, 8, 30, 2).setNumberFormat(FMT_MOEDA);

  // ---- Rodapé -------------------------------------------------------------
  sh.getRange(107, 1, 2, 9).merge()
    .setValue('Relatório gerado automaticamente a partir das abas "Lançamentos" e "Adiantamentos". ' +
              'Para imprimir ou enviar em PDF: Arquivo ▸ Fazer download ▸ Documento PDF, marcando a opção "Planilha atual".')
    .setBackground(COR.CLARA).setFontSize(9).setFontStyle('italic')
    .setWrap(true).setVerticalAlignment('middle');

  // ---- Larguras e acabamento ---------------------------------------------
  var larg = [240, 115, 95, 95, 22, 240, 115, 115, 95];
  larg.forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  sh.setHiddenGridlines(true);
  sh.setFrozenRows(3);

  var regras = [];
  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenNumberLessThan(0).setFontColor(COR.VERMELHO)
    .setRanges([sh.getRange(6, 3, 9, 2), sh.getRange(7, 9, 4, 1)]).build());
  regras.push(SpreadsheetApp.newConditionalFormatRule()
    .whenNumberGreaterThan(0).setFontColor(COR.VERDE)
    .setRanges([sh.getRange(7, 9, 4, 1)]).build());
  sh.setConditionalFormatRules(regras);
}

/* ---------------------------------------------------------------------------
 * 3.8  ABA MANUAL
 * -------------------------------------------------------------------------*/

function criarAbaManual_(ss) {
  var sh = aba_(ss, ABA.MANUAL, COR.CINZA);
  sh.clear();
  sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).breakApart();
  sh.getRange(1, 1, 1, 2).merge().setValue('❓  COMO USAR ESTA PLANILHA')
    .setBackground(COR.ESCURA).setFontColor('#FFFFFF').setFontSize(15).setFontWeight('bold')
    .setVerticalAlignment('middle');
  sh.setRowHeight(1, 44);

  var texto = [
    ['1. POR ONDE COMEÇAR', ''],
    ['Aba Configurações', 'Preencha o nome da loja, seu e-mail, o saldo que existe hoje no caixa e de quantos dias de antecedência você quer ser avisada. É a primeira coisa a fazer.'],
    ['Aba Cadastros', 'Já vem com categorias e formas de pagamento prontas. Acrescente ou apague o que quiser e cadastre o nome dos seus colaboradores na terceira tabela.'],
    ['', ''],
    ['2. LANÇAR O DIA A DIA (aba Lançamentos)', ''],
    ['Preencha só as colunas brancas', 'DATA DO LANÇAMENTO • TIPO (Entrada ou Saída) • FORMA DE PAGAMENTO • CATEGORIA • DESCRIÇÃO • VALOR • DATA DE PAGAMENTO • SITUAÇÃO (Pago ou Em aberto) • FORNECEDOR/CLIENTE • OBSERVAÇÕES.'],
    ['As colunas cinzas são automáticas', 'Nº, STATUS e SALDO ACUMULADO se calculam sozinhos assim que você digita a data.'],
    ['Linha preta no final', 'É a linha de TOTAIS. Ela desce sozinha conforme você adiciona lançamentos e mostra entradas, saídas, quanto está em aberto, quanto está vencido e o saldo final.'],
    ['Cores das linhas', '🔴 vermelho = vencido e não pago | 🟡 amarelo = vence hoje | 🟠 laranja = vence nos próximos dias | 🟢 verde = já pago.'],
    ['Atalho', 'Menu 🏪 Gestão da Loja ▸ ➕ Novo lançamento abre um formulário lateral, mais rápido e sem risco de errar coluna.'],
    ['', ''],
    ['3. ADIANTAMENTOS (aba Adiantamentos)', ''],
    ['Registrar o vale', 'Data, colaborador, valor, forma de pagamento, motivo e em que data pretende descontar.'],
    ['Quando descontar', 'Escreva o valor descontado na coluna JÁ DESCONTADO. O SALDO DEVEDOR e a SITUAÇÃO mudam sozinhos.'],
    ['Resumo por colaborador', 'À direita (colunas Q a T) você vê, por pessoa, quanto foi adiantado, quanto já voltou e quanto ainda falta.'],
    ['Jogar o vale nas despesas', 'Marque a caixinha LANÇAR COMO SAÍDA e use o menu 🏪 Gestão da Loja ▸ 💸 Lançar adiantamentos marcados como saída.'],
    ['', ''],
    ['4. AGENDA E GOOGLE CALENDÁRIO', ''],
    ['Aba Agenda', 'Mostra sozinha tudo que está em aberto, do mais urgente para o menos urgente, e os vales a descontar. Não digite nada nela.'],
    ['Lembrete no celular', 'Na aba Lançamentos, marque a caixinha LEMBRETE NA AGENDA da conta. Depois use o menu 🏪 Gestão da Loja ▸ 📅 Sincronizar com o Google Agenda.'],
    ['Agenda separada', 'Menu 🏪 Gestão da Loja ▸ 🗓️ Criar agenda exclusiva da loja cria um calendário só para as contas, que você pode ligar e desligar no celular.'],
    ['E-mail automático', 'Todo dia, no horário que você escolheu em Configurações, chega um e-mail com o que venceu, o que vence hoje e o que vence nos próximos dias.'],
    ['', ''],
    ['5. RELATÓRIO (aba Relatório Mensal)', ''],
    ['Escolha o mês e o ano', 'No topo da aba. Todo o resto se recalcula sozinho.'],
    ['Base de cálculo', 'Data de Pagamento = dinheiro que realmente entrou/saiu no mês. Data do Lançamento = tudo que foi registrado no mês, pago ou não.'],
    ['Salvar em PDF', 'Arquivo ▸ Fazer download ▸ Documento PDF, escolhendo "Planilha atual".'],
    ['', ''],
    ['6. NO CELULAR', ''],
    ['Aplicativo Google Sheets', 'Funciona normalmente para consultar e digitar, mas o menu 🏪 Gestão da Loja só aparece no computador.'],
    ['Sistema web', 'Para usar com conforto no celular, use o aplicativo web que acompanha este projeto — ele tem as mesmas telas em formato de celular.'],
    ['', ''],
    ['7. SE ALGO PARECER ERRADO', ''],
    ['Menu 🔄 Atualizar totais e fórmulas', 'Recalcula tudo, recoloca as fórmulas e reposiciona a linha de totais. Pode usar sempre que quiser, não apaga nada.']
  ];

  var lin = 3;
  texto.forEach(function (t) {
    if (t[0] && !t[1]) {
      sh.getRange(lin, 1, 1, 2).merge().setValue(t[0])
        .setBackground(COR.PRIMARIA).setFontColor('#FFFFFF').setFontWeight('bold').setFontSize(11)
        .setVerticalAlignment('middle');
      sh.setRowHeight(lin, 28);
    } else if (t[0]) {
      sh.getRange(lin, 1).setValue(t[0]).setFontWeight('bold').setVerticalAlignment('top').setWrap(true);
      sh.getRange(lin, 2).setValue(t[1]).setWrap(true).setVerticalAlignment('top');
      sh.setRowHeight(lin, 38);
    }
    lin++;
  });

  sh.setColumnWidth(1, 300);
  sh.setColumnWidth(2, 760);
  sh.setHiddenGridlines(true);
  sh.setFrozenRows(1);
}

/* ===========================================================================
 * 4. ATUALIZAÇÃO AUTOMÁTICA (fórmulas, totais e gatilhos)
 * =========================================================================*/

function atualizarTudo() {
  var ss = SpreadsheetApp.getActive();

  var shL = ss.getSheetByName(ABA.LANC);
  if (shL) {
    limparLinhaTotal_(shL, L_TOTAL_COLS);
    var ultL = ultimaLinhaDados_(shL, L.DATA);
    var fimL = Math.max(ultL, LIN_DADOS) + 50;
    if (shL.getMaxRows() < fimL) { shL.insertRowsAfter(shL.getMaxRows(), fimL - shL.getMaxRows()); }
    aplicarFormulasLanc_(shL, LIN_DADOS, fimL - LIN_DADOS + 1);
  }

  var shA = ss.getSheetByName(ABA.ADIANT);
  if (shA) {
    limparLinhaTotal_(shA, A_TOTAL_COLS);
    var ultA = ultimaLinhaDados_(shA, A.DATA);
    var fimA = Math.max(ultA, LIN_DADOS) + 50;
    if (shA.getMaxRows() < fimA) { shA.insertRowsAfter(shA.getMaxRows(), fimA - shA.getMaxRows()); }
    aplicarFormulasAdiant_(shA, LIN_DADOS, fimA - LIN_DADOS + 1);
  }

  atualizarLinhaTotalLanc_(ss);
  atualizarLinhaTotalAdiant_(ss);
  SpreadsheetApp.flush();
  aviso_('✅ Atualizado', 'Fórmulas, totais e linha de TOTAL recalculados.');
}

/** Gatilho instalável de edição — mantém tudo em dia enquanto você digita. */
function aoEditar(e) {
  try {
    if (!e || !e.range) { return; }
    var sh   = e.range.getSheet();
    var nome = sh.getName();
    var ss   = SpreadsheetApp.getActive();
    var linIni = e.range.getRow();
    var nLin   = e.range.getNumRows();
    var col    = e.range.getColumn();
    if (linIni < LIN_DADOS) { return; }

    if (nome === ABA.LANC) {
      // Se a digitação caiu em cima da linha de totais, tira os resíduos dela antes de tudo,
      // preservando o que a pessoa acabou de escrever.
      var editadas = [];
      for (var c = col; c <= col + e.range.getNumColumns() - 1; c++) { editadas.push(c); }
      limparLinhaTotal_(sh, L_TOTAL_COLS, editadas);
      aplicarFormulasLanc_(sh, linIni, nLin);

      // Marca lembrete automaticamente quando vira conta a pagar/receber.
      var colFim = col + e.range.getNumColumns() - 1;
      if (cfgAutoLembrete_() && col <= L.SITUACAO && colFim >= L.DTPAG) {
        for (var i = 0; i < nLin; i++) {
          var r = linIni + i;
          var sit = sh.getRange(r, L.SITUACAO).getValue();
          var dtp = sh.getRange(r, L.DTPAG).getValue();
          if (sit === 'Em aberto' && dtp instanceof Date && sh.getRange(r, L.LEMBRETE).getValue() !== true) {
            sh.getRange(r, L.LEMBRETE).setValue(true);
          }
        }
      }

      atualizarLinhaTotalLanc_(ss);

      // Sincroniza a agenda apenas das linhas mexidas.
      try {
        var cal = getAgenda_();
        for (var j = 0; j < nLin; j++) { sincronizarLinhaLanc_(sh, linIni + j, cal); }
      } catch (err) { /* sem permissão de agenda ainda — ignora silenciosamente */ }

    } else if (nome === ABA.ADIANT) {
      var editadasA = [];
      for (var ca = col; ca <= col + e.range.getNumColumns() - 1; ca++) { editadasA.push(ca); }
      limparLinhaTotal_(sh, A_TOTAL_COLS, editadasA);
      aplicarFormulasAdiant_(sh, linIni, nLin);
      atualizarLinhaTotalAdiant_(ss);
      try {
        var cal2 = getAgenda_();
        for (var k = 0; k < nLin; k++) { sincronizarLinhaAdiant_(sh, linIni + k, cal2); }
      } catch (err2) { /* idem */ }
    }
  } catch (erro) {
    console.error('aoEditar: ' + erro);
  }
}

/** (Re)cria os gatilhos automáticos do projeto. */
function criarGatilhos_() {
  var ss = SpreadsheetApp.getActive();
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });

  ScriptApp.newTrigger('aoEditar').forSpreadsheet(ss).onEdit().create();

  ScriptApp.newTrigger('rotinaDiaria')
    .timeBased().atHour(cfgHoraResumo_()).everyDays(1).create();
}

/* ===========================================================================
 * 5. INTEGRAÇÃO COM O GOOGLE AGENDA (GOOGLE CALENDAR)
 * =========================================================================*/

function getAgenda_() {
  var id = String(cfgAgendaId_() || '').trim();
  if (!id || id.toLowerCase() === 'primary') { return CalendarApp.getDefaultCalendar(); }
  var c = CalendarApp.getCalendarById(id);
  return c ? c : CalendarApp.getDefaultCalendar();
}

function criarAgendaDedicada() {
  var ui = SpreadsheetApp.getUi();
  var nome = 'Financeiro — ' + cfgNomeLoja_();
  var existentes = CalendarApp.getCalendarsByName(nome);
  var cal;
  if (existentes && existentes.length) {
    cal = existentes[0];
  } else {
    cal = CalendarApp.createCalendar(nome, {
      summary: 'Contas, vencimentos e adiantamentos da loja',
      color: CalendarApp.Color.TEAL,
      timeZone: 'America/Sao_Paulo'
    });
  }
  SpreadsheetApp.getActive().getSheetByName(ABA.CONFIG).getRange(9, 2).setValue(cal.getId());
  ui.alert('🗓️ Agenda criada',
    'A agenda "' + nome + '" está pronta e já foi ligada à planilha.\n\n' +
    'No celular, abra o app Google Agenda ▸ menu ▸ Configurações e ligue essa agenda para ver os vencimentos.\n\n' +
    'Agora use o menu 🏪 Gestão da Loja ▸ 📅 Sincronizar com o Google Agenda.',
    ui.ButtonSet.OK);
}

function lembretesPadrao_(evento) {
  var dias = cfgDiasAviso_();
  var mins = [];
  var antes = dias * 1440 - 540;              // N dias antes, às 09h00
  if (antes > 0) { mins.push(antes); }
  if (mins.indexOf(900) === -1) { mins.push(900); }   // véspera, às 09h00
  evento.removeAllReminders();
  mins.forEach(function (m) {
    if (m > 0 && m < 40320) { evento.addPopupReminder(m); }
  });
  if (antes > 0 && antes < 40320) { evento.addEmailReminder(antes); }
}

function apenasData_(v) {
  if (!(v instanceof Date)) { return null; }
  return new Date(v.getFullYear(), v.getMonth(), v.getDate());
}

/** Cria, atualiza ou apaga o evento de UMA linha da aba Lançamentos. */
function sincronizarLinhaLanc_(sh, linha, cal) {
  if (linha < LIN_DADOS) { return 0; }
  var v = sh.getRange(linha, 1, 1, L_TOTAL_COLS).getValues()[0];
  if (String(v[L.NUM - 1]).trim() === 'TOTAL') { return 0; }

  var data     = apenasData_(v[L.DATA - 1]);
  var tipo     = v[L.TIPO - 1];
  var categ    = v[L.CATEG - 1];
  var desc     = v[L.DESC - 1];
  var valor    = Number(v[L.VALOR - 1]) || 0;
  var dtPag    = apenasData_(v[L.DTPAG - 1]);
  var situacao = v[L.SITUACAO - 1];
  var pessoa   = v[L.PESSOA - 1];
  var pgto     = v[L.PGTO - 1];
  var quer     = v[L.LEMBRETE - 1] === true;
  var evId     = String(v[L.EVENTO - 1] || '').trim();

  var deveExistir = quer && data && dtPag && situacao === 'Em aberto';

  if (!deveExistir) {
    if (evId) {
      try { var ev = cal.getEventById(evId); if (ev) { ev.deleteEvent(); } } catch (e) {}
      sh.getRange(linha, L.EVENTO).clearContent();
      return -1;
    }
    return 0;
  }

  var titulo = (tipo === 'Entrada' ? '💰 Receber: ' : '💸 Pagar: ') +
               (desc || categ || 'lançamento') +
               ' — ' + Utilities.formatString('R$ %s', formatarBRL_(valor));

  var corpo = [
    '🏪 ' + cfgNomeLoja_(),
    '',
    'Categoria: ' + (categ || '—'),
    'Forma de pagamento: ' + (pgto || '—'),
    'Fornecedor / cliente: ' + (pessoa || '—'),
    'Valor: R$ ' + formatarBRL_(valor),
    'Lançado em: ' + Utilities.formatDate(data, 'America/Sao_Paulo', 'dd/MM/yyyy'),
    '',
    'Linha ' + linha + ' da aba "' + ABA.LANC + '".',
    SpreadsheetApp.getActive().getUrl()
  ].join('\n');

  var evento = null;
  if (evId) { try { evento = cal.getEventById(evId); } catch (e) { evento = null; } }

  if (evento) {
    evento.setTitle(titulo);
    evento.setDescription(corpo);
    var ini = evento.getAllDayStartDate();
    if (!ini || ini.getTime() !== dtPag.getTime()) { evento.setAllDayDate(dtPag); }
    lembretesPadrao_(evento);
    return 1;
  }

  evento = cal.createAllDayEvent(titulo, dtPag, { description: corpo });
  lembretesPadrao_(evento);
  sh.getRange(linha, L.EVENTO).setValue(evento.getId());
  return 1;
}

/** Cria, atualiza ou apaga o evento de UMA linha da aba Adiantamentos. */
function sincronizarLinhaAdiant_(sh, linha, cal) {
  if (linha < LIN_DADOS) { return 0; }
  var v = sh.getRange(linha, 1, 1, A_TOTAL_COLS).getValues()[0];
  if (String(v[A.NUM - 1]).trim() === 'TOTAL') { return 0; }

  var data   = apenasData_(v[A.DATA - 1]);
  var colab  = v[A.COLAB - 1];
  var valor  = Number(v[A.VALOR - 1]) || 0;
  var dtDesc = apenasData_(v[A.DTDESC - 1]);
  var saldo  = Number(v[A.SALDO - 1]) || 0;
  var motivo = v[A.MOTIVO - 1];
  var quer   = v[A.LEMBRETE - 1] === true;
  var evId   = String(v[A.EVENTO - 1] || '').trim();

  var deveExistir = quer && data && dtDesc && saldo > 0;

  if (!deveExistir) {
    if (evId) {
      try { var ev = cal.getEventById(evId); if (ev) { ev.deleteEvent(); } } catch (e) {}
      sh.getRange(linha, A.EVENTO).clearContent();
      return -1;
    }
    return 0;
  }

  var titulo = '🤝 Descontar vale de ' + (colab || 'colaborador') + ' — R$ ' + formatarBRL_(saldo);
  var corpo = [
    '🏪 ' + cfgNomeLoja_(),
    '',
    'Colaborador: ' + (colab || '—'),
    'Valor do adiantamento: R$ ' + formatarBRL_(valor),
    'Saldo a descontar: R$ ' + formatarBRL_(saldo),
    'Motivo: ' + (motivo || '—'),
    'Adiantado em: ' + Utilities.formatDate(data, 'America/Sao_Paulo', 'dd/MM/yyyy'),
    '',
    'Linha ' + linha + ' da aba "' + ABA.ADIANT + '".',
    SpreadsheetApp.getActive().getUrl()
  ].join('\n');

  var evento = null;
  if (evId) { try { evento = cal.getEventById(evId); } catch (e) { evento = null; } }

  if (evento) {
    evento.setTitle(titulo);
    evento.setDescription(corpo);
    var ini = evento.getAllDayStartDate();
    if (!ini || ini.getTime() !== dtDesc.getTime()) { evento.setAllDayDate(dtDesc); }
    lembretesPadrao_(evento);
    return 1;
  }

  evento = cal.createAllDayEvent(titulo, dtDesc, { description: corpo });
  lembretesPadrao_(evento);
  sh.getRange(linha, A.EVENTO).setValue(evento.getId());
  return 1;
}

/** Sincroniza a planilha inteira com o Google Agenda (sem mostrar janelas). */
function sincronizarAgendaCore_() {
  var ss  = SpreadsheetApp.getActive();
  var cal = getAgenda_();
  var criados = 0, removidos = 0;

  var shL = ss.getSheetByName(ABA.LANC);
  var ultL = ultimaLinhaDados_(shL, L.DATA);
  for (var i = LIN_DADOS; i <= ultL; i++) {
    var r1 = sincronizarLinhaLanc_(shL, i, cal);
    if (r1 > 0) { criados++; } else if (r1 < 0) { removidos++; }
  }

  var shA = ss.getSheetByName(ABA.ADIANT);
  var ultA = ultimaLinhaDados_(shA, A.DATA);
  for (var j = LIN_DADOS; j <= ultA; j++) {
    var r2 = sincronizarLinhaAdiant_(shA, j, cal);
    if (r2 > 0) { criados++; } else if (r2 < 0) { removidos++; }
  }

  return { criados: criados, removidos: removidos, agenda: cal.getName() };
}

/** Item de menu: sincroniza e avisa o resultado. */
function sincronizarAgenda() {
  var r = sincronizarAgendaCore_();
  SpreadsheetApp.getUi().alert('📅 Agenda sincronizada',
    r.criados + ' compromisso(s) criado(s)/atualizado(s) e ' + r.removidos + ' removido(s) em "' +
    r.agenda + '".\n\n' +
    'Abra o Google Agenda no celular para conferir. Contas quitadas somem da agenda automaticamente.',
    SpreadsheetApp.getUi().ButtonSet.OK);
}

function formatarBRL_(n) {
  n = Number(n) || 0;
  var s = Math.abs(n).toFixed(2).split('.');
  s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (n < 0 ? '-' : '') + s[0] + ',' + s[1];
}

/* ===========================================================================
 * 6. AVISO DIÁRIO POR E-MAIL
 * =========================================================================*/

/** Junta tudo que está em aberto, separado por urgência. */
function levantarPendencias_() {
  var ss  = SpreadsheetApp.getActive();
  var hoje = apenasData_(new Date());
  var dias = cfgDiasAviso_();
  var limite = new Date(hoje.getTime() + dias * 86400000);

  var res = { vencidos: [], hoje: [], proximos: [], vales: [], totalAberto: 0 };

  var shL = ss.getSheetByName(ABA.LANC);
  var ultL = ultimaLinhaDados_(shL, L.DATA);
  if (ultL >= LIN_DADOS) {
    var dados = shL.getRange(LIN_DADOS, 1, ultL - LIN_DADOS + 1, L_TOTAL_COLS).getValues();
    dados.forEach(function (v) {
      if (String(v[L.NUM - 1]).trim() === 'TOTAL') { return; }
      if (v[L.SITUACAO - 1] !== 'Em aberto') { return; }
      var dt = apenasData_(v[L.DTPAG - 1]);
      if (!dt) { return; }
      var item = {
        data: dt,
        tipo: v[L.TIPO - 1],
        categoria: v[L.CATEG - 1],
        descricao: v[L.DESC - 1],
        valor: Number(v[L.VALOR - 1]) || 0,
        pessoa: v[L.PESSOA - 1],
        pgto: v[L.PGTO - 1]
      };
      res.totalAberto += item.valor;
      if (dt < hoje)            { res.vencidos.push(item); }
      else if (dt.getTime() === hoje.getTime()) { res.hoje.push(item); }
      else if (dt <= limite)    { res.proximos.push(item); }
    });
  }

  var shA = ss.getSheetByName(ABA.ADIANT);
  var ultA = ultimaLinhaDados_(shA, A.DATA);
  if (ultA >= LIN_DADOS) {
    var dadosA = shA.getRange(LIN_DADOS, 1, ultA - LIN_DADOS + 1, A_TOTAL_COLS).getValues();
    dadosA.forEach(function (v) {
      if (String(v[A.NUM - 1]).trim() === 'TOTAL') { return; }
      var saldo = Number(v[A.SALDO - 1]) || 0;
      if (saldo <= 0) { return; }
      var dt = apenasData_(v[A.DTDESC - 1]);
      if (dt && dt > limite) { return; }
      res.vales.push({
        data: dt, colaborador: v[A.COLAB - 1], valor: saldo, motivo: v[A.MOTIVO - 1]
      });
    });
  }

  ['vencidos', 'hoje', 'proximos'].forEach(function (k) {
    res[k].sort(function (a, b) { return a.data - b.data; });
  });
  return res;
}

function tabelaHtml_(titulo, itens, cor, mostrarDias) {
  if (!itens.length) { return ''; }
  var hoje = apenasData_(new Date());
  var total = 0;
  var linhas = itens.map(function (it) {
    total += it.valor;
    var d = Utilities.formatDate(it.data, 'America/Sao_Paulo', 'dd/MM');
    var extra = '';
    if (mostrarDias) {
      var dif = Math.round((it.data - hoje) / 86400000);
      extra = dif < 0 ? ('há ' + (-dif) + 'd') : (dif === 0 ? 'hoje' : 'em ' + dif + 'd');
    }
    return '<tr>' +
      '<td style="padding:7px 10px;border-bottom:1px solid #eee;white-space:nowrap">' + d +
        (extra ? ' <span style="color:#888;font-size:11px">(' + extra + ')</span>' : '') + '</td>' +
      '<td style="padding:7px 10px;border-bottom:1px solid #eee">' + (it.descricao || it.categoria || '—') +
        '<div style="color:#888;font-size:11px">' + (it.categoria || '') +
        (it.pessoa ? ' • ' + it.pessoa : '') + (it.pgto ? ' • ' + it.pgto : '') + '</div></td>' +
      '<td style="padding:7px 10px;border-bottom:1px solid #eee;text-align:right;white-space:nowrap;font-weight:bold">R$ ' +
        formatarBRL_(it.valor) + '</td></tr>';
  }).join('');

  return '<div style="margin:18px 0">' +
    '<div style="background:' + cor + ';color:#fff;padding:9px 12px;border-radius:6px 6px 0 0;font-weight:bold">' +
      titulo + ' — R$ ' + formatarBRL_(total) + '</div>' +
    '<table style="width:100%;border-collapse:collapse;background:#fff;font-size:13px;' +
      'border:1px solid #e0e0e0;border-top:none;border-radius:0 0 6px 6px">' + linhas + '</table></div>';
}

function enviarResumoEmail() {
  var p = levantarPendencias_();
  var email = cfgEmail_();
  if (!email) { return; }

  var hojeTxt = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy');
  var loja = cfgNomeLoja_();

  var valesHtml = '';
  if (p.vales.length) {
    var totalVales = 0;
    var linhas = p.vales.map(function (v) {
      totalVales += v.valor;
      return '<tr><td style="padding:7px 10px;border-bottom:1px solid #eee">' + (v.colaborador || '—') +
        '<div style="color:#888;font-size:11px">' + (v.motivo || '') + '</div></td>' +
        '<td style="padding:7px 10px;border-bottom:1px solid #eee;text-align:right;white-space:nowrap;font-weight:bold">R$ ' +
        formatarBRL_(v.valor) + '</td></tr>';
    }).join('');
    valesHtml = '<div style="margin:18px 0">' +
      '<div style="background:#E8710A;color:#fff;padding:9px 12px;border-radius:6px 6px 0 0;font-weight:bold">' +
      '🤝 Adiantamentos a descontar — R$ ' + formatarBRL_(totalVales) + '</div>' +
      '<table style="width:100%;border-collapse:collapse;background:#fff;font-size:13px;' +
      'border:1px solid #e0e0e0;border-top:none;border-radius:0 0 6px 6px">' + linhas + '</table></div>';
  }

  var corpo = p.vencidos.length + p.hoje.length + p.proximos.length + p.vales.length === 0
    ? '<div style="background:#E6F4EA;color:#1E8E3E;padding:22px;border-radius:8px;text-align:center;font-size:15px">' +
      '✅ Nenhuma conta vencida ou a vencer nos próximos ' + cfgDiasAviso_() + ' dias. Está tudo em dia!</div>'
    : tabelaHtml_('🔴 VENCIDAS', p.vencidos, '#C5221F', true) +
      tabelaHtml_('🟡 VENCEM HOJE', p.hoje, '#B06000', false) +
      tabelaHtml_('🟠 PRÓXIMOS ' + cfgDiasAviso_() + ' DIAS', p.proximos, '#E8710A', true) +
      valesHtml;

  var html =
    '<div style="font-family:Arial,Helvetica,sans-serif;background:#f5f7f8;padding:18px">' +
    '<div style="max-width:640px;margin:0 auto">' +
    '<div style="background:#0B3C49;color:#fff;padding:18px 20px;border-radius:8px">' +
      '<div style="font-size:18px;font-weight:bold">🏪 ' + loja + '</div>' +
      '<div style="opacity:.85;font-size:13px">Resumo financeiro de ' + hojeTxt + '</div></div>' +
    '<div style="background:#fff;margin-top:12px;padding:14px 18px;border-radius:8px;font-size:13px">' +
      'Total em aberto na planilha: <b>R$ ' + formatarBRL_(p.totalAberto) + '</b></div>' +
    corpo +
    '<div style="text-align:center;margin-top:18px">' +
      '<a href="' + SpreadsheetApp.getActive().getUrl() + '" ' +
      'style="background:#116A7B;color:#fff;text-decoration:none;padding:11px 22px;border-radius:6px;' +
      'font-size:14px;display:inline-block">Abrir a planilha</a></div>' +
    '<div style="color:#999;font-size:11px;text-align:center;margin-top:16px">' +
      'Enviado automaticamente pela sua planilha de gestão. Para parar, mude "Enviar resumo diário por e-mail?" ' +
      'para "Não" na aba Configurações.</div>' +
    '</div></div>';

  var assunto = '🏪 ' + loja + ' — ' +
    (p.vencidos.length ? '🔴 ' + p.vencidos.length + ' vencida(s)' :
     p.hoje.length ? '🟡 ' + p.hoje.length + ' vence(m) hoje' : '✅ contas em dia') +
    ' (' + hojeTxt + ')';

  MailApp.sendEmail({ to: email, subject: assunto, htmlBody: html });
}

/** Executada automaticamente todo dia pelo gatilho de horário. */
function rotinaDiaria() {
  try { sincronizarAgendaCore_(); } catch (e) { console.error('sincronizar: ' + e); }
  try { if (cfgEnviarEmail_()) { enviarResumoEmail(); } } catch (e2) { console.error('email: ' + e2); }
}

/* ===========================================================================
 * 7. FORMULÁRIO LATERAL E ROTINAS DE APOIO
 * =========================================================================*/

function parseData_(txt) {
  if (!txt) { return null; }
  if (txt instanceof Date) { return apenasData_(txt); }
  var m = String(txt).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) { return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])); }
  var br = String(txt).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (br) { return new Date(Number(br[3]), Number(br[2]) - 1, Number(br[1])); }
  var d = new Date(txt);
  return isNaN(d.getTime()) ? null : apenasData_(d);
}

/** Lê uma coluna de cadastros ignorando os itens marcados como inativos. */
function listaCadastro_(colItem, colAtivo) {
  var sh = SpreadsheetApp.getActive().getSheetByName(ABA.CADASTROS);
  var n = 400;
  var itens = sh.getRange(LIN_DADOS, colItem, n, 1).getValues();
  var ativos = sh.getRange(LIN_DADOS, colAtivo, n, 1).getValues();
  var out = [];
  for (var i = 0; i < n; i++) {
    var v = String(itens[i][0] || '').trim();
    if (!v) { continue; }
    if (String(ativos[i][0]).toLowerCase() === 'não') { continue; }
    out.push(v);
  }
  return out;
}

/** Dados que alimentam as listas do formulário lateral. */
function dadosFormulario() {
  var sh = SpreadsheetApp.getActive().getSheetByName(ABA.CADASTROS);
  var cats = sh.getRange(LIN_DADOS, 1, 400, 3).getValues();
  var entrada = [], saida = [];
  cats.forEach(function (c) {
    var nome = String(c[0] || '').trim();
    if (!nome || String(c[2]).toLowerCase() === 'não') { return; }
    var tipo = String(c[1] || '').trim();
    if (tipo === 'Entrada' || tipo === 'Ambos' || tipo === '') { entrada.push(nome); }
    if (tipo === 'Saída'   || tipo === 'Ambos' || tipo === '') { saida.push(nome); }
  });
  return {
    categoriasEntrada: entrada,
    categoriasSaida: saida,
    pagamentos: listaCadastro_(5, 6),
    colaboradores: listaCadastro_(8, 11),
    hoje: Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd')
  };
}

/** Insere um lançamento e devolve o número dele. */
function inserirLancamento_(obj) {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName(ABA.LANC);

  limparLinhaTotal_(sh, L_TOTAL_COLS);
  var ult = ultimaLinhaDados_(sh, L.DATA);
  var lin = Math.max(ult + 1, LIN_DADOS);

  if (sh.getMaxRows() < lin + 5) { sh.insertRowsAfter(sh.getMaxRows(), 60); }
  formatarNovasLinhasLanc_(sh, lin, 1);

  sh.getRange(lin, L.DATA).setValue(parseData_(obj.data) || new Date());
  sh.getRange(lin, L.TIPO).setValue(obj.tipo || 'Saída');
  sh.getRange(lin, L.PGTO).setValue(obj.pagamento || '');
  sh.getRange(lin, L.CATEG).setValue(obj.categoria || '');
  sh.getRange(lin, L.DESC).setValue(obj.descricao || '');
  sh.getRange(lin, L.VALOR).setValue(Number(obj.valor) || 0);
  var dtp = parseData_(obj.dataPagamento);
  if (dtp) { sh.getRange(lin, L.DTPAG).setValue(dtp); }
  sh.getRange(lin, L.SITUACAO).setValue(obj.situacao || 'Em aberto');
  sh.getRange(lin, L.PESSOA).setValue(obj.pessoa || '');
  sh.getRange(lin, L.OBS).setValue(obj.observacoes || '');
  sh.getRange(lin, L.LEMBRETE).setValue(obj.lembrete === true || obj.lembrete === 'true');

  aplicarFormulasLanc_(sh, lin, 1);
  atualizarLinhaTotalLanc_(ss);
  SpreadsheetApp.flush();

  try { sincronizarLinhaLanc_(sh, lin, getAgenda_()); } catch (e) { /* agenda opcional */ }
  return sh.getRange(lin, L.NUM).getDisplayValue();
}

/** Chamado pelo formulário lateral. */
function salvarLancamento(obj) {
  if (!obj || !obj.descricao) { throw new Error('Escreva uma descrição para o lançamento.'); }
  if (!Number(obj.valor))     { throw new Error('Informe um valor maior que zero.'); }
  var n = inserirLancamento_(obj);
  return 'Lançamento nº ' + n + ' registrado com sucesso.';
}

/** Chamado pelo formulário lateral. */
function salvarAdiantamento(obj) {
  if (!obj || !obj.colaborador) { throw new Error('Escolha o colaborador.'); }
  if (!Number(obj.valor))       { throw new Error('Informe um valor maior que zero.'); }

  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName(ABA.ADIANT);

  limparLinhaTotal_(sh, A_TOTAL_COLS);
  var ult = ultimaLinhaDados_(sh, A.DATA);
  var lin = Math.max(ult + 1, LIN_DADOS);
  if (sh.getMaxRows() < lin + 5) { sh.insertRowsAfter(sh.getMaxRows(), 40); }

  sh.getRange(lin, A.DATA).setValue(parseData_(obj.data) || new Date());
  sh.getRange(lin, A.COLAB).setValue(obj.colaborador);
  sh.getRange(lin, A.VALOR).setValue(Number(obj.valor) || 0);
  sh.getRange(lin, A.PGTO).setValue(obj.pagamento || '');
  sh.getRange(lin, A.MOTIVO).setValue(obj.motivo || '');
  var dtd = parseData_(obj.dataDesconto);
  if (dtd) { sh.getRange(lin, A.DTDESC).setValue(dtd); }
  sh.getRange(lin, A.DESCONTADO).setValue(0);
  sh.getRange(lin, A.LEMBRETE).setValue(obj.lembrete === true || obj.lembrete === 'true');

  aplicarFormulasAdiant_(sh, lin, 1);
  atualizarLinhaTotalAdiant_(ss);
  SpreadsheetApp.flush();

  try { sincronizarLinhaAdiant_(sh, lin, getAgenda_()); } catch (e) { /* agenda opcional */ }

  if (obj.lancarComoSaida === true || obj.lancarComoSaida === 'true') {
    var n = inserirLancamento_({
      data: obj.data,
      tipo: 'Saída',
      pagamento: obj.pagamento,
      categoria: 'Adiantamento a Colaborador',
      descricao: 'Adiantamento — ' + obj.colaborador + (obj.motivo ? ' (' + obj.motivo + ')' : ''),
      valor: obj.valor,
      dataPagamento: obj.data,
      situacao: 'Pago',
      pessoa: obj.colaborador,
      observacoes: 'Gerado pela aba ' + ABA.ADIANT + ', linha ' + lin,
      lembrete: false
    });
    sh.getRange(lin, A.NLANC).setValue(n);
  }
  return 'Adiantamento de ' + obj.colaborador + ' registrado com sucesso.';
}

/** Menu: transforma em saída os adiantamentos marcados. */
function lancarAdiantamentosMarcados() {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName(ABA.ADIANT);
  var ui = SpreadsheetApp.getUi();
  var ult = ultimaLinhaDados_(sh, A.DATA);
  if (ult < LIN_DADOS) { ui.alert('Não há adiantamentos registrados.'); return; }

  var dados = sh.getRange(LIN_DADOS, 1, ult - LIN_DADOS + 1, A_TOTAL_COLS).getValues();
  var feitos = 0, jaFeitos = 0;

  for (var i = 0; i < dados.length; i++) {
    var v = dados[i];
    var lin = LIN_DADOS + i;
    if (String(v[A.NUM - 1]).trim() === 'TOTAL') { continue; }
    if (v[A.LANCAR - 1] !== true) { continue; }
    if (String(v[A.NLANC - 1] || '').trim() !== '') { jaFeitos++; sh.getRange(lin, A.LANCAR).setValue(false); continue; }

    var n = inserirLancamento_({
      data: v[A.DATA - 1],
      tipo: 'Saída',
      pagamento: v[A.PGTO - 1],
      categoria: 'Adiantamento a Colaborador',
      descricao: 'Adiantamento — ' + (v[A.COLAB - 1] || '') + (v[A.MOTIVO - 1] ? ' (' + v[A.MOTIVO - 1] + ')' : ''),
      valor: v[A.VALOR - 1],
      dataPagamento: v[A.DATA - 1],
      situacao: 'Pago',
      pessoa: v[A.COLAB - 1],
      observacoes: 'Gerado pela aba ' + ABA.ADIANT + ', linha ' + lin,
      lembrete: false
    });
    sh.getRange(lin, A.NLANC).setValue(n);
    sh.getRange(lin, A.LANCAR).setValue(false);
    feitos++;
  }

  ui.alert('💸 Adiantamentos lançados',
    feitos + ' adiantamento(s) viraram saída na aba "' + ABA.LANC + '".' +
    (jaFeitos ? '\n' + jaFeitos + ' já tinham sido lançados antes e foram ignorados.' : ''),
    ui.ButtonSet.OK);
}
