# Postar no TikTok (agendar pelo Studio)

Recriado em 21/11/2026. Agenda um vídeo de `entregas/` no TikTok Studio pelo Brave com perfil próprio, com Playwright conectado por CDP.

1. `ferramentas/postar-tiktok/abrir-navegador.sh` abre o Brave (perfil `~/.config/brave-tiktok`, porta 9222). O login no TikTok é feito pelo usuário.
2. Ensaio, que preenche tudo, confere e descarta sem agendar:
   `node ferramentas/postar-tiktok/postar.mjs entregas/AAAA-MM-DD_chapa_slug.md 2026-11-24T09:00`
3. Para valer, acrescente `--confirmar`.

Regras do script:
- Envia o arquivo uma vez só e nunca tenta de novo sozinho. Se um passo falhar, ele para.
- Antes de enviar, confere no Studio se já existe um post com a mesma primeira linha de legenda.
- Grava cada agendamento em `postados.json` e nunca manda o mesmo mp4 duas vezes.
- A legenda vem do bloco "## Legenda TikTok" do `.md`.
- Não liga "Conteúdo gerado por IA" (decisão do usuário em 01/12/2026; ver docs/18). Com `--ia`, liga o rótulo, para vídeo com cena ou pessoa realista.
- O horário é de Brasília, com minutos múltiplos de 5.
- Não espera as verificações do TikTok (pedido do usuário em 30/11/2026). Desliga as que ainda estiverem rodando e aperta Agendar uma vez só. Se aparecer "Continuar publicando?", para sem clicar em nada, porque a única saída desse aviso é "Publicar agora". Com `--esperar`, volta a esperar todas as verificações terminarem antes de agendar.

Outras contas: `PORTA_CDP_TIKTOK` e `REGISTRO_TIKTOK` trocam a porta do Brave e o arquivo de registro. O Pingo usa porta 9224, perfil `~/.config/brave-tiktok-pingo` e o próprio registro, por meio de `/home/caio/Documentos/dev/pingo/postagem-tiktok/postar-pingo.mjs`.
