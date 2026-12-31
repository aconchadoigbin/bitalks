"""Grava as falas em espanhol com voz sintética livre (Kokoro, voz ef_dora, pronúncia latino-americana) e confere cada uma com Whisper.
Uso: node ferramentas/listar-falas.js es > lista.json
     python3 ferramentas/gravar-vozes.py lista.json PASTA_DOS_MODELOS [parte total]
Precisa de: pip install kokoro-onnx faster-whisper, ffmpeg, e dos arquivos kokoro-v1.0.onnx e voices-v1.0.bin.
Só grava o que ainda não existe."""
import hashlib, json, os, re, subprocess, sys, unicodedata
import numpy as np
from faster_whisper import WhisperModel
from kokoro_onnx import Kokoro

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SAIDA = os.path.join(RAIZ, 'assets', 'audio', 'es'); os.makedirs(SAIDA, exist_ok=True)
lista = json.load(open(sys.argv[1])); M = sys.argv[2]
parte, total = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 1)
nome = lambda k: hashlib.md5(k.encode()).hexdigest()[:10] + '.mp3'


def liso(s):
    s = unicodedata.normalize('NFD', s.lower())
    s = re.sub(r'[^\w ]', '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))
    # letras que soam iguais no México não contam como erro
    for a, b in (('ll', 'y'), ('rr', 'r'), ('h', ''), ('z', 's'), ('ce', 'se'), ('ci', 'si'), ('v', 'b'), ('w', 'gu'), ('qu', 'k'), ('c', 'k'), ('x', 'j')): s = s.replace(a, b)
    return re.sub(r'\s+', '', s)


def main():
    voz = Kokoro(f'{M}/kokoro-v1.0.onnx', f'{M}/voices-v1.0.bin')
    ouvido = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=2)
    ruins = {}
    for k, texto in list(lista.items())[parte::total]:
        destino = os.path.join(SAIDA, nome(k))
        if os.path.exists(destino): continue
        curto = len(k.split()) == 1
        t = texto if re.search(r'[.!?]$', texto) else texto.rstrip(',') + '.'
        melhor = None
        for vel in ((.85, .75, .95) if curto else (.92, .84, 1.0)):
            for forma in ((t, f'¡{k}!') if curto else (t,)):
                a, sr = voz.create(forma, voice='ef_dora', speed=vel, lang='es-419')
                forte = np.where(np.abs(a) > .012)[0]
                a = a[max(0, forte[0] - sr // 25): forte[-1] + sr // 10]
                x = np.interp(np.arange(0, len(a), sr / 16000), np.arange(len(a)), a).astype(np.float32)
                r = ' '.join(s.text for s in ouvido.transcribe(np.pad(x, 6000), language='es', beam_size=2, without_timestamps=True, initial_prompt='Vocabulario del español de México.' if curto else None)[0])
                b, c = liso(r), liso(k)
                nota = 1 if b == c else 1 - sum(1 for i in range(max(len(b), len(c))) if b[i:i + 1] != c[i:i + 1]) / max(len(b), len(c), 1)
                if melhor is None or nota > melhor[0]: melhor = (nota, a, sr, r.strip())
                if nota == 1: break
            if melhor[0] == 1: break
        nota, a, sr, r = melhor
        a = a / max(np.abs(a).max(), 1e-6) * .9
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-b:a', '48k', '-map_metadata', '-1', destino], input=a.astype(np.float32).tobytes(), check=True)
        if nota < 1: ruins[texto] = r
    json.dump(ruins, open(f'{M}/ruins{parte}.json', 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__': main()
