# AutoPost Drive para TikTok

Posta 1 vídeo por horário (09:00, 11:00, 15:00 e 19:00 por padrão) da pasta do Google Drive,
com legenda e hashtags geradas pelo Groq, e move o arquivo para a pasta de postados.

## Como rodar

1. Instale o Node.js 18 ou mais novo.
2. Na pasta do projeto: `node server.js` (ou `npm start`).
3. Abra http://localhost:3000, preencha as chaves em **Configurações**, clique em **Testar conexões** e depois em **Iniciar agendador**.

A aba precisa ficar aberta nos horários dos posts (a página pede ao navegador para manter a tela ativa).
O servidor existe só para repassar as chamadas ao TikTok, que bloqueia chamadas diretas do navegador.
Para abrir de outro aparelho da rede: `HOST=0.0.0.0 node server.js`.

## O que tem na página

- **Painel:** números do dia, estado de cada horário, barra de progresso e registro.
- **Fila:** lista os vídeos da pasta. Dá para escrever ou gerar a legenda antes, subir um vídeo para o topo, ignorar ou postar um específico agora.
- **Histórico:** tentativas com legenda, privacidade e publish_id. Baixa em CSV.
- **Configurações:** chaves, pastas, legenda, horários e dias da semana, privacidade, tentativas e backup.

Todas as chaves ficam no localStorage. O backup exporta e importa tudo em JSON; com senha, o arquivo
sai criptografado (AES-256-GCM). Não há como recuperar a senha.

## Proteções embutidas

- Se o post der certo e mover o arquivo falhar, o vídeo não é repostado: a próxima execução só move.
- Falha de chave ou conta (token vencido, limite de posts) não conta contra o vídeo.
- Depois de N falhas do próprio vídeo (3 por padrão), ele vai para a pasta de erros, ou é ignorado se não houver uma, e o próximo da fila é tentado.
- Se o Groq falhar, o post sai com o nome do arquivo (pode desligar).
- Só uma aba por vez roda o agendador.
- A privacidade escolhida é trocada pela permitida na conta, e vídeos acima do limite de duração da conta são recusados antes do envio.

## Credenciais

**Google Drive** (precisa de OAuth, chave de API simples não consegue mover arquivos)
- Em https://developers.google.com/oauthplayground, autorize o escopo `https://www.googleapis.com/auth/drive` e copie o Access Token (dura 1 h).

**Groq:** chave em https://console.groq.com/keys

**TikTok:** app em https://developers.tiktok.com com o produto Content Posting API e o escopo `video.publish`.
O Access Token dura 24 h; depois disso é preciso colar um novo.
Enquanto o app não for auditado pelo TikTok, os posts só podem ser privados ("Só eu").

## Observações

- Se a aba abrir até 15 minutos depois de um horário, o post daquele horário ainda é feito. Depois disso o horário é pulado.
- A transcrição por Whisper só roda em vídeos de até 25 MB. Nos maiores, o Groq usa apenas o nome do arquivo.
- Formatos aceitos: MP4, MOV e WebM. Vídeos grandes são baixados para a memória do navegador, por isso o limite padrão de 500 MB.

## Gerar o APK (GitHub Actions)

1. Crie um repositório no GitHub e envie todos estes arquivos (inclusive a pasta `.github`).
2. Abra a aba **Actions**. O workflow "Gerar APK" roda sozinho a cada push na `main`; também dá para rodar com **Run workflow**.
3. Quando terminar (uns 5 a 8 minutos), abra a execução e baixe o artefato **AutoPost-apk**. Dentro do zip está o `app-debug.apk`.
4. No celular, permita instalar apps de fonte desconhecida e instale o APK.

No app Android o `server.js` não é necessário: as chamadas ao TikTok saem pelo plugin nativo, em trechos de 10 MB.
Mantenha o app aberto e a tela ligada nos horários dos posts (o app já pede isso ao Android).
