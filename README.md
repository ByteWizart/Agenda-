# AutoPost Drive para TikTok

Posta 1 vídeo por horário (09:00, 11:00, 15:00 e 19:00 por padrão) da pasta do Google Drive,
com legenda e hashtags geradas pelo Groq, e move o arquivo para a pasta de postados.

## Como rodar

1. Instale o Node.js 18 ou mais novo.
2. Na pasta do projeto: `node server.js` (ou `npm start`).
3. Abra http://localhost:3000, preencha as chaves em **Configurações**, clique em **Testar conexões** e depois em **Iniciar agendador**.

A aba precisa ficar aberta nos horários dos posts (a página pede ao navegador para manter a tela ativa).
O servidor existe só para repassar as chamadas ao TikTok, que bloqueia chamadas diretas do navegador.
Para abrir de outro aparelho da rede: `HOST=0.0.0.0 node server.js`. No app Android o servidor não é necessário.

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

**Google Drive:** conta de serviço (sem refresh token, a página renova o acesso sozinha).
1. No Google Cloud Console, crie um projeto e ative a Google Drive API.
2. Em IAM e administrador, Contas de serviço, crie uma conta e gere uma chave no formato JSON.
3. Cole o conteúdo inteiro do arquivo JSON em Configurações. A página mostra o e-mail da conta.
4. No Drive, compartilhe a pasta de origem e a de destino (e a de erros, se usar) com esse e-mail, como Editor.

**Groq:** chave em https://console.groq.com/keys

**TikTok:** o Access Token vale 24 h. Para obter (e renovar) pelo próprio AutoPost:
1. Em https://developers.tiktok.com, crie o app, adicione os produtos **Login Kit** e **Content Posting API** (com Direct Post ligado) e peça os escopos `user.info.basic` e `video.publish`.
2. Na plataforma, escolha **Web** (não Android) e cadastre o Redirect URI `https://bytewizart.github.io/Agenda-/` (página em `docs/`, publicada pelo GitHub Pages).
3. No AutoPost, Configurações, TikTok, **Obter o Access Token**: preencha Client Key e Client Secret, toque em **1. Abrir login do TikTok**, entre, copie o código mostrado, cole no campo e toque em **2. Trocar código pelo token**.
A página avisa quando o token passar de 23 horas. Enquanto o app não for auditado pelo TikTok, os posts só podem ser privados ("Só eu").

## Gerar o APK (GitHub Actions)

O workflow `.github/workflows/main.yml` compila o app Android (pasta `android/`, uma WebView que carrega o `index.html`).
1. Faça push na `main`, ou abra a aba Actions, escolha **Gerar APK** e clique em Run workflow.
2. Quando terminar, baixe `AutoPost.apk` na página de Releases do repositório (ou em Artifacts, na execução).
3. No celular, abra o arquivo e permita "instalar apps desconhecidos". O APK é de debug, assinado com a chave de debug.

No app, ao iniciar o agendador ele cria uma notificação fixa e pede para ignorar a otimização de bateria. Aceite, senão o Android pode encerrá-lo.
O botão voltar só minimiza o app. Exportações de backup e CSV vão para a pasta Downloads.

## Observações

- Se a aba abrir até 15 minutos depois de um horário, o post daquele horário ainda é feito. Depois disso o horário é pulado.
- A transcrição por Whisper só roda em vídeos de até 25 MB. Nos maiores, o Groq usa apenas o nome do arquivo.
- Formatos aceitos: MP4, MOV e WebM. Vídeos grandes são baixados para a memória do navegador, por isso o limite padrão de 500 MB.
