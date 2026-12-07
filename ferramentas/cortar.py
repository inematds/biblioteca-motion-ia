#!/usr/bin/env python3
"""cortar.py — corta o bruto pela fala: tira silêncio, erro marcado e tomada repetida.

Uso:
  python3 ferramentas/cortar.py bruto.mp4 --saida cortado.mp4 [--legenda bruto.srt]
         [--silencio -35] [--min-pausa 0.45] [--folga 0.12] [--so-plano]

Como decide (as regras que a IA aplicaria, escritas em código):
  1. Silêncio: o ffmpeg (silencedetect) marca onde o som cai abaixo de --silencio dB por mais de --min-pausa s.
     Cada trecho com fala vira um pedaço (com --folga s antes e depois, para não comer sílaba).
  2. Erro marcado (precisa de --legenda): a frase que tem "errei", "de novo", "corta isso", "vou repetir"
     (ou, em inglês e espanhol, "I messed up", "again", "cut that", "me equivoqué", "otra vez", "corta eso…")
     sai inteira, e a frase anterior também (é a tomada que deu errado).
  3. Tomada repetida (precisa de --legenda): se uma frase começa com as mesmas 4 palavras da seguinte,
     fica só a última (a tomada boa costuma ser a última).
Saída: o MP4 cortado e <saida>.cortes.json com o que ficou, o que saiu e por quê.
Só usa ffmpeg/ffprobe. A legenda (SRT) pode vir de qualquer transcritor (Whisper, legenda do YouTube…).
"""
import argparse, json, re, subprocess, sys, time
from pathlib import Path

# frases que marcam erro, em português, inglês e espanhol (comparadas como palavras inteiras)
MARCAS = ["errei", "de novo", "corta isso", "vou repetir", "começa de novo", "deixa eu repetir",
          "i messed up", "messed up", "again", "cut that", "let me redo", "start over",
          "me equivoqué", "me equivoque", "otra vez", "de nuevo", "corta eso", "lo repito"]


def duracao(arq):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def silencios(arq, db, minimo):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", arq, "-af",
                        f"silencedetect=noise={db}dB:d={minimo}", "-f", "null", "-"],
                       capture_output=True, text=True)
    ini, out = None, []
    for l in r.stderr.splitlines():
        m = re.search(r"silence_start: ([\d.]+)", l)
        if m: ini = float(m.group(1))
        m = re.search(r"silence_end: ([\d.]+)", l)
        if m and ini is not None: out.append((ini, float(m.group(1)))); ini = None
    return out


def ler_srt(arq):
    blocos = re.split(r"\n\s*\n", Path(arq).read_text(encoding="utf-8", errors="ignore").strip())
    def seg(s):
        h, m, r = s.replace(",", ".").split(":"); return int(h) * 3600 + int(m) * 60 + float(r)
    frases = []
    for b in blocos:
        ls = b.strip().splitlines()
        tl = next((l for l in ls if "-->" in l), None)
        if not tl: continue
        a, z = [x.strip().split()[0] for x in tl.split("-->")]
        texto = " ".join(ls[ls.index(tl) + 1:]).strip()
        frases.append({"ini": seg(a), "fim": seg(z), "texto": texto})
    return frases


def palavras(t):
    return re.findall(r"[\wÀ-ÿ']+", t.lower())


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("bruto"); ap.add_argument("--saida", required=True); ap.add_argument("--legenda")
    ap.add_argument("--silencio", type=float, default=-35); ap.add_argument("--min-pausa", type=float, default=0.45)
    ap.add_argument("--folga", type=float, default=0.12); ap.add_argument("--so-plano", action="store_true")
    a = ap.parse_args()
    t0 = time.time()
    dur = duracao(a.bruto)

    # 1. trechos com fala = o complemento dos silêncios
    sil = silencios(a.bruto, a.silencio, a.min_pausa)
    fala, pos = [], 0.0
    for s, e in sil:
        if s > pos: fala.append([max(0, pos - a.folga), min(dur, s + a.folga)])
        pos = e
    if pos < dur: fala.append([max(0, pos - a.folga), dur])
    fala = [f for f in fala if f[1] - f[0] > 0.25]

    # 2 e 3. regras de erro pela legenda
    fora, motivos = [], []
    if a.legenda:
        fr = []
        for f in ler_srt(a.legenda):
            # legenda automática "rolante" repete a linha anterior: blocos curtíssimos e texto repetido saem
            if f["fim"] - f["ini"] < 0.3: continue
            if fr and " ".join(palavras(f["texto"])) == " ".join(palavras(fr[-1]["texto"])): continue
            fr.append(f)
        for i, f in enumerate(fr):
            t = f["texto"].lower()
            tt = " " + " ".join(palavras(t)) + " "
            if any(" " + m + " " in tt for m in MARCAS):
                fora.append((f["ini"], f["fim"])); motivos.append({"de": f["ini"], "ate": f["fim"], "motivo": "erro marcado", "texto": f["texto"]})
                if i > 0:
                    fora.append((fr[i - 1]["ini"], fr[i - 1]["fim"])); motivos.append({"de": fr[i - 1]["ini"], "ate": fr[i - 1]["fim"], "motivo": "tomada antes do erro", "texto": fr[i - 1]["texto"]})
            if i + 1 < len(fr):
                p1, p2 = palavras(f["texto"])[:4], palavras(fr[i + 1]["texto"])[:4]
                t1, t2 = " ".join(palavras(f["texto"])), " ".join(palavras(fr[i + 1]["texto"]))
                if len(p1) == 4 and p1 == p2 and t1 not in t2 and t2 not in t1:
                    fora.append((f["ini"], f["fim"])); motivos.append({"de": f["ini"], "ate": f["fim"], "motivo": "tomada repetida (fica a última)", "texto": f["texto"]})

    def tira(trechos, a_, b_):
        out = []
        for x, y in trechos:
            if b_ <= x or a_ >= y: out.append([x, y]); continue
            if a_ > x: out.append([x, a_])
            if b_ < y: out.append([b_, y])
        return out
    for x, y in fora: fala = tira(fala, x, y)
    fala = [[round(x, 3), round(y, 3)] for x, y in fala if y - x > 0.25]
    # junta pedaços colados
    juntos = []
    for x, y in fala:
        if juntos and x - juntos[-1][1] < 0.05: juntos[-1][1] = y
        else: juntos.append([x, y])

    ficou = sum(y - x for x, y in juntos)
    plano = {"bruto": a.bruto, "duracao_bruto_s": round(dur, 2), "duracao_final_s": round(ficou, 2),
             "cortado_pct": round(100 * (1 - ficou / dur), 1), "pedacos": juntos, "saiu_por_regra": motivos}
    Path(a.saida).parent.mkdir(parents=True, exist_ok=True)
    Path(a.saida + ".cortes.json").write_text(json.dumps(plano, ensure_ascii=False, indent=1))
    if a.so_plano:
        print(json.dumps({k: plano[k] for k in ("duracao_bruto_s", "duracao_final_s", "cortado_pct")})); return

    # render: um trim por pedaço + concat (áudio e vídeo juntos, sem dessincronizar)
    partes, vs = [], ""
    for i, (x, y) in enumerate(juntos):
        partes.append(f"[0:v]trim={x}:{y},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={x}:{y},asetpts=PTS-STARTPTS[a{i}];")
        vs += f"[v{i}][a{i}]"
    filtro = "".join(partes) + f"{vs}concat=n={len(juntos)}:v=1:a=1[v][a]"
    fscript = Path(a.saida + ".filtro.txt"); fscript.write_text(filtro)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.bruto, "-filter_complex_script", str(fscript), "-map", "[v]", "-map", "[a]",
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-c:a", "aac", "-b:a", "160k", a.saida], check=True)
    fscript.unlink()
    plano["segundos_de_processo"] = round(time.time() - t0, 1)
    Path(a.saida + ".cortes.json").write_text(json.dumps(plano, ensure_ascii=False, indent=1))
    print(json.dumps({k: plano[k] for k in ("duracao_bruto_s", "duracao_final_s", "cortado_pct", "segundos_de_processo")}))
    print(f"{len(motivos)} trechos saíram por regra; detalhes em {a.saida}.cortes.json")


if __name__ == "__main__":
    sys.exit(main())
