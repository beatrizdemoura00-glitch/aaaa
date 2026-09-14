# Manual de uso

Duas ferramentas, os mesmos dados na cabeça, cada uma boa em uma coisa:

| | Planilha (Google Sheets) | Aplicativo web |
|---|---|---|
| Melhor para | fechar o mês, relatório, imprimir/PDF | lançar no dia a dia, consultar na loja |
| Computador | ✅ completo | ✅ completo |
| Celular | consulta e digitação (o menu 🏪 não aparece no app) | ✅ feito para o celular |
| Google Agenda | ✅ cria os lembretes | mostra a agenda na tela |
| E-mail diário | ✅ | — |

> As duas **não conversam sozinhas**. Escolha uma como oficial. Se usar as duas, o app tem
> **Mais ▸ Levar para a planilha**, que gera um arquivo pronto para colar no Sheets.

---

# PARTE 1 — A PLANILHA

## 1. Aba **Configurações** (comece por aqui)

| Campo | O que colocar |
|---|---|
| Nome da loja | aparece nos relatórios e nos e-mails |
| E-mail para avisos | onde você quer receber o resumo diário |
| Saldo inicial de caixa | quanto existe em caixa **hoje**, antes do primeiro lançamento |
| Avisar quantos dias antes | 3 é um bom começo |
| Hora do resumo diário | 8 = e-mail chega por volta das 8h |
| ID do Google Agenda | deixe `primary`, ou use o menu 🗓️ Criar agenda exclusiva da loja |
| Criar lembretes automaticamente? | `Sim` marca o lembrete sozinho em toda conta em aberto com data |
| Enviar resumo diário por e-mail? | `Sim` ou `Não` |

## 2. Aba **Cadastros**

Três tabelas lado a lado:

- **Categorias** (coluna A) — já vem com 22 prontas. Acrescente as suas, diga se é Entrada ou Saída.
- **Formas de pagamento** (coluna E) — Espécie, Pix, Cartão, Boleto…
- **Colaboradores** (coluna H) — nome, função, data de admissão.

Para tirar algo de circulação **sem perder o histórico**, escreva `Não` em "Ativo?" em vez de apagar.

Tudo o que estiver aqui vira lista suspensa nas outras abas automaticamente.

## 3. Aba **Lançamentos** — o coração do sistema

**Você preenche só as colunas brancas:**

| Coluna | O que é |
|---|---|
| B — Data do Lançamento | quando aconteceu / quando você registrou |
| C — Tipo | Entrada ou Saída |
| D — Forma de Pagamento | Espécie, Pix, Cartão… |
| E — Categoria | Aluguel, Fornecedores, Vendas na Loja… |
| F — Descrição | o que foi, com detalhe: "Nota 4821 — Distribuidora Aurora" |
| G — Valor (R$) | sempre positivo; quem decide o sinal é a coluna Tipo |
| H — Data de Pagamento | o vencimento (ou o dia em que pagou) |
| I — Situação | `Pago` ou `Em aberto` |
| K — Fornecedor / Cliente | opcional |
| L — Observações | opcional |
| N — Lembrete na Agenda | caixinha: marcada = vira compromisso no Google Agenda |

**As colunas cinzas se calculam sozinhas:**

- **A — Nº**: numeração automática.
- **J — Status**: ✅ Pago · 🔴 Vencido · 🟡 Vence hoje · 🟠 A vencer · 🔵 Programado · ⚪ Sem data.
- **M — Saldo Acumulado**: saldo inicial + todas as entradas − todas as saídas até aquela linha.
  É o "quanto eu tinha em caixa naquele momento".

**No topo (linhas 2 e 3)** há seis indicadores que acompanham tudo em tempo real:
entradas, saídas, saldo em caixa, em aberto, vencido e número de lançamentos.

**No final da tabela** há a **linha preta de TOTAIS**. Ela desce sozinha conforme você
adiciona lançamentos e mostra entradas, saídas, quanto está em aberto, quanto está vencido
e o saldo final de caixa.

**As cores das linhas** avisam sem você precisar ler:

| Cor | Significa |
|---|---|
| 🔴 vermelho claro | vencido e não pago |
| 🟡 amarelo | vence hoje |
| 🟠 laranja | vence dentro dos próximos dias |
| 🟢 verde | já pago |

### Jeito rápido de lançar

Menu **🏪 Gestão da Loja ▸ ➕ Novo lançamento / adiantamento** abre um formulário na lateral.
Ele coloca a linha no lugar certo, aplica as fórmulas, empurra a linha de totais e já cria o
lembrete na agenda. É o jeito mais seguro de não errar coluna.

## 4. Aba **Adiantamentos** (vales dos colaboradores)

| Coluna | O que é |
|---|---|
| B — Data | quando deu o vale |
| C — Colaborador | vem do Cadastros |
| D — Valor | quanto foi adiantado |
| E — Forma de Pagamento | como pagou |
| F — Motivo | adiantamento de salário, emergência… |
| G — Descontar em | data prevista para descontar |
| H — Já descontado | **você vai atualizando** conforme desconta |
| K — Observações | livre |
| L — Lançar como saída? | caixinha (veja abaixo) |
| N — Lembrete na Agenda | caixinha |

Calculadas sozinhas: **I — Saldo Devedor** (`Valor − Já descontado`) e
**J — Situação** (🔴 Em aberto · 🟠 Descontado em parte · ✅ Quitado).

**Do lado direito (colunas Q a T)** fica o resumo por pessoa: quanto cada colaborador
recebeu de vale, quanto já voltou e quanto ainda falta.

**Para o vale também sair do caixa:** marque a caixinha *Lançar como saída?* e use
**🏪 Gestão da Loja ▸ 💸 Lançar adiantamentos marcados como saída**. Ele cria a linha na aba
Lançamentos e anota o número dela na coluna M, para nunca lançar duas vezes.

## 5. Aba **Agenda**

Totalmente automática — **não digite nada nela**.

- **Esquerda**: tudo que está em aberto, do mais urgente para o menos urgente,
  com o alerta em texto ("🔴 VENCIDO há 3 dia(s)", "🟡 VENCE HOJE", "🟠 faltam 2 dia(s)").
- **Direita**: os vales que ainda faltam descontar.

## 6. Aba **Relatório Mensal**

No topo você escolhe três coisas:

- **Mês** e **Ano**;
- **Base de cálculo**:
  - `Data de Pagamento` → o dinheiro que realmente entrou e saiu no mês (**regime de caixa**);
  - `Data do Lançamento` → tudo que foi registrado no mês, pago ou não (**regime de competência**).

O resto se recalcula sozinho:

- **Resumo do mês** — entradas, saídas, resultado, já pago, em aberto, vencido,
  adiantamentos concedidos, quantidade de lançamentos e valor médio das saídas;
- **Comparativo com o mês anterior**, com a variação em %;
- **Saídas por categoria** e **Entradas por categoria**, ordenadas da maior para a menor, com %;
- **Saídas por forma de pagamento**;
- **As 10 maiores saídas do mês**;
- **Contas do mês ainda em aberto**;
- **Adiantamentos do mês**.

**Para gerar o PDF:** Arquivo ▸ Fazer download ▸ Documento PDF, marcando **Planilha atual**.

> ⚠️ Esta aba é uma **versão provisória**. Quando você me mandar o seu modelo de relatório,
> eu refaço ela exatamente no seu formato.

## 7. Google Agenda

Existem dois caminhos, e você pode usar os dois:

**a) Na sua agenda principal** — não faça nada, já funciona.

**b) Numa agenda só da loja** (recomendado) — menu **🏪 ▸ 🗓️ Criar agenda exclusiva da loja**.
Ele cria um calendário chamado "Financeiro — [sua loja]" e já liga na planilha.
No celular: app Google Agenda ▸ menu ▸ Configurações ▸ ligue essa agenda.
Assim você liga e desliga as contas sem bagunçar seus compromissos pessoais.

**Como o lembrete nasce:** marque a caixinha *Lembrete na Agenda* na linha. O compromisso
é criado no dia do vencimento, com alarme alguns dias antes (o que você configurou) e
na véspera às 9h.

**Como o lembrete morre:** quando você muda a Situação para `Pago`, o compromisso
é apagado da agenda sozinho. O mesmo vale se desmarcar a caixinha.

Para forçar uma atualização geral: **🏪 ▸ 📅 Sincronizar com o Google Agenda**.

## 8. E-mail diário

Todo dia, no horário escolhido em Configurações, chega um e-mail com:
o que está vencido, o que vence hoje, o que vence nos próximos dias e os vales a descontar —
cada bloco com o total somado e um botão para abrir a planilha.

Para testar agora: **🏪 ▸ ✉️ Enviar resumo por e-mail agora**.
Para desligar: Configurações ▸ *Enviar resumo diário por e-mail?* = `Não`.

## 9. O menu 🏪 Gestão da Loja, item por item

| Item | O que faz |
|---|---|
| ➕ Novo lançamento / adiantamento | abre o formulário lateral |
| 🔄 Atualizar totais e fórmulas | reaplica tudo e reposiciona a linha de TOTAIS (seguro, não apaga nada) |
| 📊 Atualizar relatório do mês | leva você para a aba do relatório |
| 📅 Sincronizar com o Google Agenda | cria, atualiza e remove os compromissos |
| 🗓️ Criar agenda exclusiva da loja | cria o calendário só das contas |
| ✉️ Enviar resumo por e-mail agora | dispara o e-mail na hora |
| 💸 Lançar adiantamentos marcados como saída | joga os vales marcados na aba Lançamentos |
| ⚙️ Instalar / reconstruir estrutura | conserta formatação e fórmulas |
| ❓ Como usar | abre o manual dentro da própria planilha |

---

# PARTE 2 — O APLICATIVO WEB

Funciona no computador e no celular, no mesmo endereço. Os dados ficam salvos na nuvem e
aparecem igual nos dois aparelhos, desde que você esteja logada na mesma conta.

## Instalar no celular

1. Abra o endereço no navegador do celular.
2. **Android (Chrome)**: menu ⋮ ▸ *Adicionar à tela inicial*.
   **iPhone (Safari)**: botão de compartilhar ▸ *Adicionar à Tela de Início*.
3. Fica com ícone próprio, igual a um aplicativo.

## As cinco abas

**Resumo** — o mês inteiro em números: resultado, entradas, saídas, em aberto, saldo em caixa,
o que precisa de atenção hoje, gastos por categoria em barras e o comparativo com o mês anterior.

**Lançamentos** — a lista do mês, agrupada por dia, com busca e filtros
(Tudo / Entradas / Saídas / Em aberto / Pagos). No rodapé, a faixa escura com os totais.
Toque em qualquer linha para editar ou excluir.

**Agenda** — o que está em aberto separado por urgência: 🔴 Vencidas, 🟡 Vencem hoje,
🟠 Próximos dias, 🔵 Programadas, ⚪ Sem data, e os vales a descontar.
O botão **Paguei / Recebi** quita a conta na hora.

**Vales** — adiantamentos: total adiantado, já descontado, saldo por colaborador e a lista completa.

**Mais** — dados da loja, cadastros (categorias, formas de pagamento, colaboradores),
exportação para a planilha e um resumo de como usar.

## Lançar algo

Botão **+** no canto. Escolha Entrada ou Saída, digite o valor, a descrição, a categoria,
a forma de pagamento e a data de pagamento. Se for conta a pagar, deixe em **Em aberto** —
ela passa a aparecer na Agenda e nos avisos.

Na aba **Vales**, o mesmo botão **+** abre o formulário de adiantamento, com a opção
*Lançar também como saída de caixa*, que já cria a despesa correspondente.

## Levar para a planilha

**Mais ▸ Levar para a planilha** gera um arquivo com as colunas na mesma ordem da aba
Lançamentos do Google Sheets. Você pode exportar só o mês, tudo, ou os adiantamentos.
Se o download não estiver disponível no seu navegador, o app mostra o texto para copiar e colar.

## Sobre os dados de exemplo

Na primeira vez você vê alguns lançamentos de demonstração com um aviso amarelo no topo.
Eles **não estão salvos**: somem no momento em que você registra o primeiro lançamento
de verdade, ou quando clica em **Começar do zero**.

---

# PARTE 3 — RITMO DE TRABALHO SUGERIDO

**Todo dia (2 minutos)** — lance o que entrou e o que saiu. Cheque o e-mail do resumo.

**Toda semana (10 minutos)** — abra a Agenda, confirme o que foi pago, ajuste datas que mudaram.

**Todo mês (20 minutos)**
1. Confira se não ficou nada sem lançar.
2. Atualize a coluna *Já descontado* dos adiantamentos.
3. Rode **🔄 Atualizar totais e fórmulas**.
4. Vá ao **Relatório Mensal**, escolha o mês e gere o PDF.
5. Compare com o mês anterior e olhe as três maiores categorias de saída.

---

# PARTE 4 — PERGUNTAS FREQUENTES

**Posso apagar uma linha da planilha?**
Pode. Selecione a linha inteira, botão direito, *Excluir linha*. Depois rode
🔄 Atualizar totais e fórmulas. Se a linha tinha lembrete, apague o compromisso na agenda.

**Lancei com o valor errado.**
Corrija direto na célula. Totais, status e saldo acumulado se ajustam sozinhos.

**Uma conta foi paga parcelada.**
Lance uma linha por parcela, cada uma com a sua data de pagamento. Assim cada parcela
tem o seu próprio lembrete.

**Um fornecedor mudou a data de vencimento.**
Mude a coluna H. Da próxima sincronização o compromisso na agenda muda junto.

**Como vejo quanto cada colaborador me deve?**
Aba Adiantamentos, colunas Q a T. No app, aba Vales.

**Quantos lançamentos a planilha aguenta?**
Milhares, tranquilamente. Ela já nasce com mil linhas prontas e cria mais sozinha.

**Perco algo se rodar `instalar` de novo?**
Não. Os lançamentos, adiantamentos, cadastros e configurações ficam intactos.
