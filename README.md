# Frequência — chat por sala

Chat simples por sala, hospedado pelo Google Apps Script e usando uma planilha
Google como armazenamento. É pensado para grupos pequenos e baixo volume; as
mensagens são atualizadas por consulta periódica, não em tempo real.

## Configuração

1. Crie uma planilha Google e copie o ID da URL (o trecho entre `/d/` e `/edit`).
2. Na planilha, abra **Extensões > Apps Script**.
3. Substitua o conteúdo de `Code.gs` pelo arquivo [`Code.gs`](Code.gs) deste
   repositório. No início do arquivo, substitua `COLE_O_ID_DA_PLANILHA` pelo ID
   da planilha.
4. No Apps Script, crie um arquivo HTML chamado `index` e copie para ele o
   conteúdo de [`index.html`](index.html).
5. No editor do Apps Script, escolha **Implantar > Nova implantação > App da
   Web**. Configure **Executar como: eu** e **Quem pode acessar: qualquer
   pessoa**. Autorize o acesso à planilha e implante.
6. Abra o URL do app da Web gerado. Não abra o `index.html` diretamente nem a
   página de código do GitHub.

## Importante

Com acesso “qualquer pessoa”, qualquer pessoa que obtenha o URL pode ler e
enviar mensagens; a planilha é acessada usando a conta de quem implantou o app.
Não use este chat para informações privadas. A chave opcional da interface só
ofusca o texto e não é criptografia segura. O Apps Script e o Sheets também têm
limites de uso, portanto esta configuração não é indicada para tráfego elevado.
