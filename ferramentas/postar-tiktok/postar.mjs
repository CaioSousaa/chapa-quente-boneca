#!/usr/bin/env node
// Schedules (or publishes) ONE video in TikTok Studio through the logged-in Brave opened by
// abrir-navegador.sh (Playwright over CDP, profile ~/.config/brave-tiktok, port 9222).
//
//   node ferramentas/postar-tiktok/postar.mjs <entrega.md> <AAAA-MM-DDTHH:MM> [--confirmar]
//
// The .md is a delivery post from entregas/ (the mp4 with the same name sits next to it); the
// caption is the first code block under "## Legenda TikTok". The time is Brasília (GMT-3) and the
// minutes must be a multiple of 5 (the Studio picker only offers those).
//
// Safety rules (21/11/2026, after duplicated uploads):
// - The file is attached exactly ONCE per run. No retry loop anywhere. Any failed step stops the
//   run and leaves the tab open for a look.
// - Before uploading, the Studio list is checked: if a post with the same first caption line
//   already exists (published or scheduled), the run stops.
// - Every scheduled post is recorded in postados.json; the same mp4 is never sent twice.
// - Without --confirmar it fills everything, prints what it read back and stops before "Agendar".
// Exit codes: 0 ok | 2 bad arguments or duplicate | 3 browser or login | 5 step failed.

import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
// Other accounts (e.g. Pingo, port 9224) pass their own registry so the logs never mix.
const REGISTRO = process.env.REGISTRO_TIKTOK || path.join(AQUI, 'postados.json');
const TRAVA = path.join(AQUI, '.trava');
const CDP = `http://127.0.0.1:${process.env.PORTA_CDP_TIKTOK || 9222}`;
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MESES_LONGOS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

function sair(codigo, msg) {
  console.error(msg);
  // only remove the lock this run wrote, never one held by another run
  try { if (fs.readFileSync(TRAVA, 'utf8') === String(process.pid)) fs.unlinkSync(TRAVA); } catch {}
  process.exit(codigo);
}

// ---------- arguments ----------
const args = process.argv.slice(2);
const confirmar = args.includes('--confirmar');
const [mdArg, quandoArg] = args.filter(a => !a.startsWith('--'));
if (!mdArg || !quandoArg) sair(2, 'uso: postar.mjs <entrega.md> <AAAA-MM-DDTHH:MM> [--confirmar]');
const md = path.resolve(mdArg);
const mp4 = md.replace(/\.md$/, '.mp4');
if (!fs.existsSync(md) || !fs.existsSync(mp4)) sair(2, `não achei ${md} e o mp4 do mesmo nome`);
const m = quandoArg.match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)$/);
if (!m) sair(2, 'horário no formato AAAA-MM-DDTHH:MM');
const [ano, mes, dia, hora, minuto] = m.slice(1).map(Number);
if (minuto % 5) sair(2, 'os minutos precisam ser múltiplo de 5');
const alvo = new Date(`${quandoArg}:00-03:00`);
const agora = new Date();
if (alvo - agora < 20 * 60 * 1000) sair(2, 'o Studio só agenda com pelo menos ~15 min de antecedência');
if (alvo - agora > 10 * 24 * 3600 * 1000) sair(2, 'o Studio só agenda até 10 dias à frente');

const texto = fs.readFileSync(md, 'utf8');
const bloco = texto.split(/^## Legenda TikTok.*$/m)[1]?.match(/```\n([\s\S]*?)\n```/);
if (!bloco) sair(2, 'não achei o bloco de código em "## Legenda TikTok"');
const legenda = bloco[1].trim();
if (legenda.length > 2200) sair(2, `legenda com ${legenda.length} caracteres (máx. 2200)`);
const primeiraLinha = legenda.split('\n')[0].trim();

const registro = fs.existsSync(REGISTRO) ? JSON.parse(fs.readFileSync(REGISTRO, 'utf8')) : [];
if (registro.some(r => r.arquivo === path.basename(mp4))) sair(2, `${path.basename(mp4)} já está em postados.json`);
if (fs.existsSync(TRAVA)) sair(2, `outra postagem está rodando (${TRAVA}); apague o arquivo se não estiver`);
fs.writeFileSync(TRAVA, String(process.pid));

const norm = s => s.replace(/\s+/g, ' ').trim();

// ---------- browser ----------
let browser, page;
try {
  browser = await chromium.connectOverCDP(CDP);
} catch {
  sair(3, `navegador não está aberto em ${CDP}: rode ferramentas/postar-tiktok/abrir-navegador.sh`);
}
const ctx = browser.contexts()[0];

// 21/11/2026: the user found the clicks too fast. A few seconds between steps, slower typing.
const pausa = (min = 2000, max = 4500) => page.waitForTimeout(min + Math.random() * (max - min));

async function passo(nome, fn) {
  try {
    await pausa();
    const r = await fn();
    console.log(`ok  ${nome}`);
    return r;
  } catch (e) {
    const shot = path.join(AQUI, `erro-${Date.now()}.png`);
    await page?.screenshot({ path: shot }).catch(() => {});
    // 27/11/2026: closing the CDP browser shut the whole Brave down, so the tab never "stayed open".
    sair(5, `FALHOU ${nome}: ${String(e.message || e).split('\n')[0]}\nprint: ${shot}\nA aba ficou aberta. Nada foi publicado.`);
  }
}

page = await ctx.newPage();
page.on('dialog', d => d.dismiss().catch(() => {}));

// 1. Duplicate check in the Studio list (published and scheduled posts).
await passo('conferir se já existe no Studio', async () => {
  await page.goto('https://www.tiktok.com/tiktokstudio/content', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(6000);
  if (page.url().includes('/login')) throw new Error('caiu no login: entre na conta no Brave do script');
  const corpo = norm(await page.innerText('body'));
  if (!corpo.includes('Publicações')) throw new Error('lista de publicações não carregou');
  if (corpo.includes(norm(primeiraLinha))) {
    sair(2, `já existe no Studio um post que começa com "${primeiraLinha}". Nada enviado.`);
  }
});

// 2. Upload page; drop an unsaved local draft prompt if it shows up.
await passo('abrir página de envio', async () => {
  await page.goto('https://www.tiktok.com/tiktokstudio/upload', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('input[type=file]', { state: 'attached', timeout: 30000 });
  await page.waitForTimeout(2500);
  const banner = page.getByText('Um vídeo que você estava editando não foi salvo');
  if (await banner.isVisible().catch(() => false)) {
    await page.locator('button:has-text("Descartar")').first().click();
    await page.waitForTimeout(1200);
  }
  // "Descartar esta publicação?" (a leftover local draft): confirm, it is not a real post.
  const modal = page.getByText('Descartar esta publicação?');
  if (await modal.isVisible().catch(() => false)) {
    await page.locator('button:has-text("Descartar")').last().click();
    await page.waitForTimeout(1200);
  }
  if (await modal.isVisible().catch(() => false)) throw new Error('janela "Descartar esta publicação?" não fechou');
});

// 3. Attach the file ONCE and wait for "Enviado".
await passo(`enviar ${path.basename(mp4)} (uma vez)`, async () => {
  // 27/11/2026: a 35 MB file blew the default 30 s here although the upload went through.
  await page.setInputFiles('input[type=file]', mp4, { timeout: 180000 });
  await page.waitForFunction(nome => {
    // The file name can contain "erro" (e.g. 3erros-...), so it is removed before the check.
    const t = (document.querySelector('[data-e2e=upload_status_container]')?.innerText || '').split(nome).join(' ');
    if (/\b(falha|falhou|erro no envio|tente novamente)\b/i.test(t)) throw new Error('o Studio marcou falha no envio: ' + t);
    return /Enviado/.test(t);
  }, path.basename(mp4), { timeout: 15 * 60 * 1000, polling: 2000 });
});

// 4. Caption: clear the editor (it starts with the file name) and type line by line.
await passo('escrever legenda', async () => {
  // 26/11/2026: a fresh profile shows a react-joyride tour ("Novos recursos de edição
  // adicionados") whose overlay blocks every click. Acknowledge it; the profile remembers.
  for (let i = 0; i < 3; i++) {
    const tour = page.locator('.react-joyride__tooltip button:has-text("Entendi"), .react-joyride__tooltip button:has-text("Got it")');
    if (!(await tour.first().isVisible().catch(() => false))) break;
    await tour.first().click();
    await page.waitForTimeout(800);
  }
  const ed = page.locator('[data-e2e=caption_container] [contenteditable=true]');
  // The editor sometimes swaps a typed letter; the caption is retyped (up to 5 tries) before giving up.
  let lido = '';
  for (let tentativa = 1; tentativa <= 5; tentativa++) {
    await ed.click();
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Delete');
    await page.waitForTimeout(300);
    const linhas = legenda.split('\n');
    for (let i = 0; i < linhas.length; i++) {
      if (linhas[i]) await page.keyboard.type(linhas[i], { delay: 40 + Math.random() * 80 });
      await page.keyboard.press('Escape'); // closes the hashtag / mention suggestion list
      if (i < linhas.length - 1) await page.keyboard.press('Shift+Enter');
    }
    await page.waitForTimeout(800);
    lido = norm(await ed.innerText());
    if (lido === norm(legenda)) break;
    console.log(`    legenda saiu diferente (tentativa ${tentativa}), digitando de novo`);
  }
  if (lido !== norm(legenda)) throw new Error(`a legenda lida não bate.\nesperado: ${norm(legenda)}\nlido:     ${lido}`);
});

// 5. Schedule: radio, date, time.
await passo('marcar Programar', async () => {
  await page.locator('[data-e2e=schedule_container] input[type=radio][value=schedule]').check({ force: true });
  await page.waitForTimeout(1200);
  const ok = page.locator('[role=dialog] button:has-text("Permitir"), [role=dialog] button:has-text("Continuar")');
  if (await ok.first().isVisible().catch(() => false)) await ok.first().click();
});

const sc = page.locator('[data-e2e=schedule_container]');
await passo(`escolher data ${dia}/${mes}/${ano}`, async () => {
  await sc.locator('[aria-label="Select date"]').click();
  await page.waitForTimeout(600);
  for (let i = 0; i < 3; i++) {
    const titulo = norm(await page.locator('[class*=DatePicker]').filter({ hasText: String(ano) }).first().innerText()).toLowerCase();
    if (titulo.includes(MESES_LONGOS[mes - 1])) break;
    await page.locator('[class*=DatePicker] [class*=next], [class*=DatePicker] button[aria-label*=ext]').first().click();
    await page.waitForTimeout(400);
  }
  const dias = page.locator('button.DatePicker__day:not([disabled])', { hasText: new RegExp(`^${dia}$`) });
  const n = await dias.count();
  let clicado = false;
  for (let i = 0; i < n && !clicado; i++) {
    const cls = (await dias.nth(i).getAttribute('class')) + ' ' + (await dias.nth(i).evaluate(e => e.parentElement.className));
    if (/outside|other|disabled/i.test(cls)) continue;
    await dias.nth(i).click();
    clicado = true;
  }
  if (!clicado) throw new Error('dia não disponível no calendário');
  await page.waitForTimeout(500);
  const v = norm(await sc.locator('[aria-label="Select date"] .Picker__value').innerText());
  if (v !== `${dia} de ${MESES[mes - 1]} de ${ano}`) throw new Error(`data ficou "${v}"`);
});

const hh = String(hora).padStart(2, '0'), mm = String(minuto).padStart(2, '0');
await passo(`escolher hora ${hh}:${mm}`, async () => {
  await sc.locator('[aria-label="Select time"]').click();
  await page.waitForTimeout(600);
  const cols = page.locator('.TimePicker__panel .TimePicker__column');
  await cols.nth(0).getByText(hh, { exact: true }).click();
  await page.waitForTimeout(400);
  await cols.nth(1).getByText(mm, { exact: true }).click();
  await page.waitForTimeout(400);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  const v = norm(await sc.locator('[aria-label="Select time"] .Picker__value').innerText());
  if (v !== `${hh}:${mm}`) throw new Error(`hora ficou "${v}"`);
  const fuso = (await sc.locator('input').evaluateAll(es => es.map(e => e.value))).join(' ') + ' ' + norm(await sc.innerText());
  if (!fuso.includes('GMT-3')) throw new Error(`fuso não é GMT-3: ${fuso}`);
});

// 6. "Conteúdo gerado por IA": since 01/12/2026 the user decided the script leaves it OFF. Every post
// labelled from 22/11 fell 4–10x (docs/18). The animation is code-made cartoon, with no realistic
// scene or person. `--ia` turns the label on for anything realistic.
if (args.includes('--ia')) await passo('ligar "Conteúdo gerado por IA"', async () => {
  const adv = page.locator('[data-e2e=advanced_settings_container]');
  if ((await adv.innerText()).includes('Exibir mais')) { await adv.click(); await page.waitForTimeout(800); }
  const sw = page.locator('[data-e2e=aigc_container] input[role=switch], [data-e2e=aigc_container] input[type=checkbox]').first();
  if (!(await sw.isChecked())) {
    await sw.click({ force: true });
    await page.waitForTimeout(800);
    const ok = page.locator('[role=dialog] button:has-text("Ativar"), [role=dialog] button:has-text("Ligar"), [role=dialog] button:has-text("Confirmar")');
    if (await ok.first().isVisible().catch(() => false)) { await ok.first().click(); await page.waitForTimeout(600); }
  }
  if (!(await sw.isChecked())) throw new Error('o interruptor de IA não ligou');
});

// 7. Read back, then schedule only with --confirmar.
const botao = page.locator('[data-e2e=post_video_button]');
const resumo = {
  arquivo: path.basename(mp4),
  data: norm(await sc.locator('[aria-label="Select date"] .Picker__value').innerText()),
  hora: norm(await sc.locator('[aria-label="Select time"] .Picker__value').innerText()),
  ia: await page.locator('[data-e2e=aigc_container] input').first().isChecked(),
  botao: norm(await botao.innerText()),
  legenda: primeiraLinha,
};
console.log('RESUMO', JSON.stringify(resumo));
if (resumo.botao !== 'Agendar') sair(5, `o botão final diz "${resumo.botao}", não "Agendar". Parei sem publicar.`);

if (!confirmar) {
  await page.screenshot({ path: path.join(AQUI, 'ensaio.png'), fullPage: true });
  // Throw the test away so it does not linger as an unsaved draft.
  await page.locator('[data-e2e=discard_post_button]').click().catch(() => {});
  await page.waitForTimeout(800);
  await page.locator('[role=dialog] button:has-text("Descartar"), .TUXModal button:has-text("Descartar")').last().click().catch(() => {});
  await page.waitForTimeout(1000);
  await page.close({ runBeforeUnload: false }).catch(() => {});
  sair(0, 'ENSAIO: tudo preenchido e conferido, parei antes de "Agendar" e descartei (print em ensaio.png).');
}

// 27/11/2026: the old loop (Agendar, Cancelar on "Continuar publicando?", wait, Agendar again) looked
// like a bot that never schedules and the user stopped it. Now: wait until every check that is on in
// "Verificações" reads "Nenhum problema encontrado", press Agendar ONCE, and stop on anything else.
// 30/11/2026: the user said not to wait for the checks ("they run in the background on TikTok's
// side"). Pressing Agendar while a check runs opens "Continuar publicando?", whose only way forward
// is "Publicar agora", and that may publish immediately. So, by default, switch OFF every check
// that is still running and then press Agendar once. `--esperar` restores the old wait.
if (!args.includes('--esperar')) await passo('desligar verificações ainda rodando', async () => {
  // Each switch's status line ("Nenhum problema encontrado" or "Verificação em andamento") lives in
  // the nearest ancestor that mentions either; a check with no status yet also counts as running.
  const card = page.locator('[data-e2e=copyright_container]').locator('xpath=ancestor::*[contains(@class,"card")][1]');
  if (!(await card.count())) throw new Error('não achei a seção "Verificações"');
  const sws = card.locator('input[role=switch]');
  const n = await sws.count();
  for (let k = 0; k < n; k++) {
    const sw = sws.nth(k);
    if (!(await sw.isChecked())) continue;
    const linha = await sw.locator('xpath=ancestor::*[contains(., "Nenhum problema") or contains(., "andamento") or contains(., "erificando")][1]').innerText().catch(() => '');
    if (/Nenhum problema/.test(norm(linha)) && !/andamento|erificando/.test(norm(linha))) continue;
    // 22/12/2026: after many uploads in a day TikTok says "Você atingiu o limite de verificações para
    // hoje" and the switch stays on but nothing runs, so there is nothing to wait for or turn off.
    if (/atingiu o limite/.test(norm(linha))) { console.log('    sem verificação hoje (limite diário do TikTok)'); continue; }
    console.log(`    desligando: ${norm(linha).slice(0, 120) || '(sem status ainda)'}`);
    await sw.click({ force: true });
    await page.waitForTimeout(1500);
    if (await sw.isChecked()) {
      const txt = norm(await page.locator('[role=dialog]').first().innerText().catch(() => ''));
      throw new Error(`o interruptor não desligou${txt ? ` (apareceu: "${txt.slice(0, 200)}")` : ''}. Não apertei Agendar.`);
    }
  }
});

if (args.includes('--esperar')) await passo('esperar as verificações do TikTok', async () => {
  const ler = () => page.evaluate(() => {
    // The checks card holds the music copyright check (data-e2e=copyright_container) and the
    // "verificação de conteúdo simples"; the "Verificações" heading sits outside it.
    const cr = document.querySelector('[data-e2e=copyright_container]');
    const el = cr?.closest('.card') || cr?.parentElement?.parentElement;
    if (!el) return null;
    const sw = [...el.querySelectorAll('input[role=switch], input[type=checkbox]')];
    return { texto: el.innerText.replace(/\s+/g, ' ').trim(), ligados: sw.filter(i => i.checked).length };
  });
  const limite = Date.now() + 12 * 60 * 1000;
  let ultimo = '';
  for (;;) {
    const v = await ler();
    if (!v) throw new Error('não achei a seção "Verificações"');
    if (v.texto !== ultimo) { console.log(`    verificações (${v.ligados} ligadas): ${v.texto.slice(0, 220)}`); ultimo = v.texto; }
    const ok = (v.texto.match(/Nenhum problema encontrado/g) || []).length;
    if (ok >= Math.max(1, v.ligados) && !/verificando|em andamento|analisando|aguarde/i.test(v.texto)) return;
    if (Date.now() > limite) throw new Error('as verificações não terminaram em 12 min ou acharam problema; não apertei Agendar');
    await page.waitForTimeout(10000);
  }
});

await passo('clicar Agendar (uma vez)', async () => {
  await botao.click();
  await page.waitForTimeout(5000);
  if (await page.getByText('Continuar publicando?').first().isVisible().catch(() => false))
    throw new Error('o TikTok perguntou "Continuar publicando?" mesmo com as verificações prontas. Não cliquei em mais nada.');
  await page.waitForFunction(() => !location.pathname.includes('/upload'), null, { timeout: 120000, polling: 1000 });
});

registro.push({ arquivo: resumo.arquivo, quando: quandoArg, legenda: primeiraLinha, em: new Date().toISOString() });
fs.writeFileSync(REGISTRO, JSON.stringify(registro, null, 1));
await page.close().catch(() => {});
sair(0, `AGENDADO ${resumo.arquivo} para ${resumo.data} ${resumo.hora}`);
