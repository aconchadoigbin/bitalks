"""Regrava palavras curtas dentro de uma frase e recorta só a palavra: isoladas, elas saem mal pronunciadas.
Uso: python3 ferramentas/regravar-palavras.py palavras.json PASTA_DOS_MODELOS [parte total]   (palavras.json: lista de textos)"""
import json, os, subprocess, sys
import numpy as np
import importlib.util
spec = importlib.util.spec_from_file_location('g', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gravar-vozes.py'))
arg, sys.argv = sys.argv, [sys.argv[0], sys.argv[1], sys.argv[2]]
g = importlib.util.module_from_spec(spec); spec.loader.exec_module(g)
parte, total = (int(arg[3]), int(arg[4])) if len(arg) > 4 else (0, 1)
MOLDES = ['Escucha bien. {}.', 'Repite conmigo... {}.', 'Escucha bien la palabra: {}.', 'Ahora repite conmigo: {}.', 'La palabra que falta es: {}.']


def ultimo(a, sr, p):
    """A palavra depois da última pausa. Recusa cortes longos demais, que levam a frase junto."""
    j = sr // 100
    alto = np.array([np.abs(a[i:i + j]).max() > .015 for i in range(0, len(a) - j, j)])
    on = np.where(alto)[0]; vao = np.diff(on); pausas = np.where(vao >= 14)[0]
    if not len(pausas): return None
    i = pausas[-1]; dur = (on[-1] - on[i + 1]) / 100
    if not .12 < dur < .45 + .1 * len(p): return None
    return a[max(0, (on[i + 1] - 3)) * j:(on[-1] + 9) * j]


voz = g.Kokoro(f'{g.M}/kokoro-v1.0.onnx', f'{g.M}/voices-v1.0.bin'); ouvido = g.WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=1)
ruins = {}
for texto in g.lista[parte::total]:
    p = texto.strip('¡!¿?., '); achou = reserva = None; visto = []
    for vel in (.85, .78, .92, .7):
        for m in MOLDES:
            a, sr = voz.create(m.format(p), voice='ef_dora', speed=vel, lang='es-419')
            x = np.interp(np.arange(0, len(a), sr / 16000), np.arange(len(a)), a).astype(np.float32)
            partes = list(ouvido.transcribe(x, language='es', beam_size=2, word_timestamps=True)[0])
            r = ' '.join(s.text for s in partes); visto.append(r.strip())
            c = ultimo(a, sr, p)
            if c is None:   # sem pausa clara: corta no ponto mais silencioso perto de onde a palavra começa
                w = [w for s in partes for w in s.words]; n = len(p.split())
                if len(w) <= n: continue
                t, j = int(w[-n].start * sr), sr // 100
                janela = range(max(0, t - 12 * j), min(len(a) - 2 * j, t + 8 * j), j // 2)
                ini = min(janela, key=lambda i: np.abs(a[i:i + 2 * j]).mean())
                fala = np.where(np.abs(a) > .015)[0]; c = a[ini:fala[-1] + 9 * j]
                if not .15 < len(c) / sr < .6 + .1 * len(p): continue
            if g.liso(r).endswith(g.liso(p)): achou = (c, sr); break
            reserva = (c, sr)
        if achou: break
    if not (achou or reserva): print(texto, 0, 'SEMCORTE', flush=True); ruins[texto] = visto; continue
    c, sr = achou or reserva
    f = sr // 100; c = c.copy(); c[:f] *= np.linspace(0, 1, f); c[-f:] *= np.linspace(1, 0, f)
    c = c / np.abs(c).max() * .9
    k = [k for k, v in json.load(open(arg[2] + '/lista.json')).items() if v == texto][0]
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-b:a', '48k', '-map_metadata', '-1', os.path.join(g.SAIDA, g.nome(k))], input=c.astype(np.float32).tobytes(), check=True)
    if not achou: ruins[texto] = visto
    print(texto, round(len(c) / sr, 2), 'ok' if achou else 'DUVIDA', flush=True)
json.dump(ruins, open(f'{g.M}/duvida{parte}.json', 'w'), ensure_ascii=False)
