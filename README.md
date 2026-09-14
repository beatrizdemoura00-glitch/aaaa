# Gestão Financeira da Loja

Sistema de controle de dívidas, despesas, receitas e adiantamentos para loja, em duas
ferramentas que compartilham a mesma estrutura de dados:

1. **Planilha do Google Sheets** montada automaticamente por um script, com integração ao
   Google Agenda e aviso diário por e-mail.
2. **Aplicativo web** que funciona no computador e no celular, com os dados salvos na nuvem.

## O que tem dentro

```
google-sheets/
  Codigo.gs          script que monta e opera a planilha inteira
  Formulario.html    formulário lateral de lançamento rápido
  appsscript.json    configuração sugerida do projeto Apps Script
web/
  index.html         aplicativo web (celular e computador)
docs/
  INSTALACAO-PLANILHA.md   passo a passo para montar a planilha
  MANUAL.md                manual de uso completo das duas ferramentas
```

## A planilha, em resumo

Sete abas criadas automaticamente:

| Aba | Para que serve |
|---|---|
| **Lançamentos** | data, tipo, forma de pagamento, categoria, descrição, valor, data de pagamento, situação, status automático, fornecedor, observações e **saldo acumulado**; painel de indicadores no topo e **linha de totais no final**, que desce sozinha |
| **Agenda** | tudo em aberto em ordem de vencimento, mais os vales a descontar — 100% automática |
| **Relatório Mensal** | escolhe mês, ano e base de cálculo e gera resumo, comparativo com o mês anterior, quebra por categoria e por forma de pagamento, maiores saídas, contas em aberto e adiantamentos |
| **Adiantamentos** | vales dos colaboradores, com saldo devedor, situação automática e resumo por pessoa |
| **Cadastros** | categorias, formas de pagamento e colaboradores que alimentam as listas suspensas |
| **Configurações** | nome da loja, e-mail, saldo inicial, dias de antecedência, agenda e envio de e-mail |
| **Manual** | instruções dentro da própria planilha |

Recursos automáticos:

- numeração, status colorido e saldo acumulado calculados a cada digitação;
- linha de TOTAIS reposicionada sozinha no final da tabela;
- lembrete no Google Agenda para cada conta em aberto — criado, atualizado e **apagado
  quando a conta é quitada**;
- e-mail diário com o que venceu, o que vence hoje e o que vence nos próximos dias;
- formulário lateral de lançamento rápido;
- adiantamentos que viram saída de caixa com um clique, sem risco de lançar duas vezes.

## O aplicativo web, em resumo

Cinco abas — Resumo, Lançamentos, Agenda, Vales e Mais — pensadas para o celular
(barra inferior) e para o computador (trilha lateral). Tem busca, filtros, quitação em um
toque, saldo por colaborador e exportação no formato exato das colunas da planilha.

## Instalação

- Planilha: siga [`docs/INSTALACAO-PLANILHA.md`](docs/INSTALACAO-PLANILHA.md).
- Aplicativo web: é publicado como artefato; basta abrir o endereço e, no celular,
  usar *Adicionar à tela de início*.

## Como usar

Manual completo em [`docs/MANUAL.md`](docs/MANUAL.md).

## Pendente

A aba **Relatório Mensal** está numa versão provisória, funcional e completa, mas genérica.
Ela será refeita no formato exato do modelo de relatório que a Bia vai enviar.
