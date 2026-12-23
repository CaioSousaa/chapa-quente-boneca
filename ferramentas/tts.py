#!/usr/bin/env python3
"""Gera a narração de um episódio na ElevenLabs, com o tempo de cada palavra.

Uso:
    python3 ferramentas/tts.py <nicho> <pasta-do-episodio>

Exemplo:
    python3 ferramentas/tts.py culinaria culinaria/episodios/01-arroz-soltinho

Lê:
    <pasta>/roteiro.txt     texto do roteiro (é o que aparece na legenda)
    <pasta>/voz.txt         opcional: mesmo texto com grafia fonética, só para a voz
    vozes/config.json       voz, modelo e configurações de cada nicho
    .env                    ELEVENLABS_API_KEY (ou a variável em "chave_env" do nicho)

Escreve em <pasta>:
    audio.mp3               narração
    alinhamento.json        resposta de tempos por caractere da ElevenLabs
    palavras.json           [{"palavra", "inicio", "fim"}] em segundos

No fim, confere as regras do PROMPT-PADRAO.md (gancho, primeiro "Mas", duração).
"""
import base64
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
API = "https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps?output_format=mp3_44100_128"


def chave_api(nome="ELEVENLABS_API_KEY"):
    """Lê a chave do ambiente ou do .env da raiz. Cada nicho pode usar outra variável ("chave_env" no config)."""
    if os.environ.get(nome):
        return os.environ[nome]
    env = RAIZ / ".env"
    if env.exists():
        for linha in env.read_text().splitlines():
            if linha.strip().startswith(nome + "="):
                return linha.split("=", 1)[1].strip().strip('"').strip("'")
    sys.exit(f"{nome} não encontrada no ambiente nem no .env da raiz.")


def palavras_de(alinhamento):
    chars = alinhamento["characters"]
    inicios = alinhamento["character_start_times_seconds"]
    fins = alinhamento["character_end_times_seconds"]
    palavras, atual, ini, fim = [], "", None, None
    for c, i, f in zip(chars, inicios, fins):
        if c.isspace():
            if atual:
                palavras.append({"palavra": atual, "inicio": round(ini, 3), "fim": round(fim, 3)})
            atual, ini = "", None
            continue
        if ini is None:
            ini = i
        atual += c
        fim = f
    if atual:
        palavras.append({"palavra": atual, "inicio": round(ini, 3), "fim": round(fim, 3)})
    return palavras


def conferir(palavras):
    limpa = lambda p: re.sub(r"[^\wÀ-ÿ]", "", p).lower()
    duracao = palavras[-1]["fim"]
    gancho = next((p["fim"] for p in palavras if re.search(r"[.?!]$", p["palavra"])), None)
    primeiro_mas = next((p["inicio"] for p in palavras if limpa(p["palavra"]) == "mas"), None)
    ppm = len(palavras) / duracao * 60
    print(f"palavras: {len(palavras)}  duração: {duracao:.1f} s  ritmo: {ppm:.0f} palavras/min")
    print(f"fim da primeira frase (gancho): {gancho:.1f} s" if gancho else "gancho: sem pontuação final")
    print(f"primeiro 'Mas': {primeiro_mas:.1f} s" if primeiro_mas is not None else "primeiro 'Mas': não encontrado")
    avisos = []
    if gancho and gancho > 3.5:
        avisos.append("gancho passa de 3 s: encurte a primeira frase")
    if primeiro_mas is None or primeiro_mas > 6.5:
        avisos.append("primeiro 'Mas' depois de 6 s: aproxime o primeiro problema")
    if duracao < 61:
        avisos.append("menos de 61 s: fora do Creator Rewards, alongue o roteiro")
    if duracao > 100:
        avisos.append("mais de 100 s: corte um ciclo")
    for a in avisos:
        print("AVISO:", a)
    if not avisos:
        print("OK: dentro das regras do PROMPT-PADRAO.md")


def conferir_saldo(chave, precisa):
    """Para antes de gastar se a conta não tiver créditos para o texto inteiro."""
    req = urllib.request.Request("https://api.elevenlabs.io/v1/user/subscription", headers={"xi-api-key": chave})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            sub = json.load(r)
    except urllib.error.HTTPError as e:
        # Acréscimo de 30/11 (linha VIRAIS): o usuário autorizou gerar sem ler o saldo quando a chave
        # não tem User: Read. Só pula com SEM_SALDO=1; sem a variável, continua parando como antes.
        if e.code == 401 and os.environ.get("SEM_SALDO") == "1":
            print(f"aviso: saldo não lido (401); gerando sem conferir, autorizado pelo usuário. Gasta cerca de {precisa}.")
            return
        sys.exit(f"Não deu para ler o saldo (ElevenLabs respondeu {e.code}). A chave precisa da permissão User: Read.")
    resta = sub["character_limit"] - sub["character_count"]
    print(f"créditos: restam {resta}, este texto gasta cerca de {precisa}")
    if resta < precisa:
        sys.exit(f"Créditos insuficientes: faltam {precisa - resta}. Nada foi gerado.")


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    nicho, pasta = sys.argv[1], Path(sys.argv[2])
    config = json.loads((RAIZ / "vozes/config.json").read_text())[nicho]
    roteiro = (pasta / "roteiro.txt").read_text().strip()
    # voz.txt (opcional): mesmo texto com grafia fonética só para a voz; a legenda segue o roteiro.txt
    voz = pasta / "voz.txt"
    texto = voz.read_text().strip() if voz.exists() else roteiro
    if voz.exists() and len(texto.split()) != len(roteiro.split()):
        sys.exit("voz.txt e roteiro.txt precisam ter o mesmo número de palavras.")

    corpo = {"text": texto, "model_id": config["model_id"], "voice_settings": config.get("voice_settings", {})}
    if config.get("language_code"):
        corpo["language_code"] = config["language_code"]
    chave = chave_api(config.get("chave_env", "ELEVENLABS_API_KEY"))
    conferir_saldo(chave, len(texto))
    req = urllib.request.Request(
        API.format(voice_id=config["voice_id"]),
        data=json.dumps(corpo).encode(),
        headers={"xi-api-key": chave, "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            resp = json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs respondeu {e.code}: {e.read().decode()[:500]}")

    (pasta / "audio.mp3").write_bytes(base64.b64decode(resp["audio_base64"]))
    alinhamento = resp.get("alignment") or resp["normalized_alignment"]
    (pasta / "alinhamento.json").write_text(json.dumps(alinhamento, ensure_ascii=False))
    palavras = palavras_de(alinhamento)
    if len(palavras) == len(roteiro.split()):
        for p, original in zip(palavras, roteiro.split()):
            p["palavra"] = original
    else:
        print(f"AVISO: alinhamento tem {len(palavras)} palavras e o roteiro {len(roteiro.split())}; legenda usa o texto falado.")
    (pasta / "palavras.json").write_text(json.dumps(palavras, ensure_ascii=False, indent=1))
    print(f"voz: {config['voz']} ({config['model_id']})  ->  {pasta / 'audio.mp3'}")
    conferir(palavras)


if __name__ == "__main__":
    main()
