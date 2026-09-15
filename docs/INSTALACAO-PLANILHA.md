# Como montar a planilha no Google Sheets

Leva cerca de 5 minutos e só precisa ser feito **uma vez**.
Você não precisa entender nada de programação — é copiar, colar e clicar em "Executar".

---

## Passo 1 — Criar a planilha

1. Abra <https://sheets.google.com>.
2. Clique em **Em branco** para criar uma planilha nova.
3. No canto superior esquerdo, onde está escrito "Planilha sem título", dê um nome.
   Sugestão: **Gestão Financeira — [nome da sua loja]**.

> ⚠️ **Antes de começar: desligue a tradução automática do navegador.**
> Se o Chrome traduzir a página do Apps Script, ele troca `<head>` por `<cabeçalho>`,
> `display: block` por `display: bloco` e o código para de funcionar.
> Clique no ícone 🌐 na barra de endereço ▸ **Mostrar original** ▸ ⚙️ ▸ **Nunca traduzir este site**.

## Passo 2 — Abrir o editor de script

1. No menu de cima da planilha, clique em **Extensões**.
2. Clique em **Apps Script**.
3. Vai abrir uma aba nova com um arquivo chamado `Código.gs` e umas 3 linhas escritas dentro.

## Passo 3 — Colar o primeiro arquivo

1. Clique dentro da área de código e selecione tudo (`Ctrl + A` no Windows, `Cmd + A` no Mac).
2. Apague (`Delete`).
3. Abra o arquivo **`google-sheets/Codigo.gs`** deste projeto, copie **tudo** e cole ali.

## Passo 4 — Criar o segundo arquivo

1. Do lado esquerdo, ao lado de **Arquivos**, clique no **+**.
2. Escolha **HTML**.
3. Quando pedir o nome, digite exatamente: **`Formulario`** (sem acento, sem `.html`).
4. Apague o conteúdo que veio pronto e cole **tudo** do arquivo **`google-sheets/Formulario.html`**.

## Passo 5 — Salvar e executar

1. Clique no ícone de **disquete** (Salvar projeto).
2. Na barra de cima, no seletor de funções, escolha **`instalar`**.
3. Clique em **▶ Executar**.

## Passo 6 — Autorizar

Na primeira execução o Google vai pedir permissão. Isso é normal:

1. Clique em **Revisar permissões**.
2. Escolha a sua conta Google.
3. Vai aparecer "O Google não verificou este app". Clique em **Avançado** →
   **Acessar [nome do projeto] (não seguro)**.
   *(Isso aparece porque o script é seu, feito sob medida, e não passou pela loja de apps do Google.
   Ele só acessa esta planilha, a sua agenda e o envio do seu próprio e-mail.)*
4. Clique em **Permitir**.

O script pede três permissões, e cada uma tem um motivo:

| Permissão | Para que serve |
|---|---|
| Planilhas | criar as abas, as fórmulas e os totais |
| Google Agenda | criar os lembretes de vencimento |
| Enviar e-mail como você | mandar o resumo diário das contas para o seu próprio e-mail |

## Passo 7 — Pronto

1. Volte para a aba da planilha e **recarregue a página** (F5).
2. Vai aparecer o menu **🏪 Gestão da Loja** no topo.
3. Comece pela aba **Configurações**.

---

## Se algo der errado

| O que aconteceu | O que fazer |
|---|---|
| O menu 🏪 não aparece | Recarregue a planilha (F5). Se continuar, rode `instalar` de novo. |
| "Exceção: Você não tem permissão" | Rode `instalar` de novo e conclua a autorização até o fim. |
| Os lembretes não vão para a agenda | Menu 🏪 ▸ 📅 Sincronizar com o Google Agenda. |
| Quero recomeçar do zero | Crie uma planilha nova e repita os passos. |
| Mudei o horário do resumo diário | Menu 🏪 ▸ ⚙️ Instalar / reconstruir estrutura. |
| O código aparece em português (`<cabeçalho>`, `display: bloco`) | O navegador traduziu a página. Desligue a tradução, apague tudo e cole os arquivos de novo. |

> Rodar **⚙️ Instalar / reconstruir estrutura** de novo é seguro: ele conserta a formatação e as
> fórmulas **sem apagar** os seus lançamentos nem as suas configurações.
