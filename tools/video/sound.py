# The app's own notes at the moments they really sounded, over a soft tune made here (nothing borrowed).
import json, sys, wave, numpy as np
R = 44100; j = json.load(open(sys.argv[1])); N = int((j['total'] + .1) * R); out = np.zeros(N)
def put(t, f, n, vol, kind='sine', attack=.008):
    a = int(t * R); m = int(n * R)
    if a >= N or a < 0 or m <= 0: return
    m = min(m, N - a); x = np.arange(m) / R; w = np.sin(2 * np.pi * f * x) if kind == 'sine' else 2 / np.pi * np.arcsin(np.sin(2 * np.pi * f * x))
    out[a:a + m] += w * vol * np.minimum(1, x / attack) * np.exp(-5.5 * x / n)
for n in j['notes']: put(n['t'], n['f'], n.get('len', .3), n['vol'] * .95, n.get('type') or 'sine')
beat = 60 / 112; chords = [(261.63, 329.63, 392), (220, 261.63, 329.63), (174.61, 220, 261.63), (196, 246.94, 293.66)]; tune = [4, None, 2, 4, 5, None, 4, None, 2, None, 0, 2, 4, None, None, None]; scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5]
for i in range(int(j['total'] / (beat / 2)) + 1):
    t = i * beat / 2; c = chords[(i // 8) % 4]
    if i % 8 == 0: put(t, c[0] / 2, 1.6, .10, 'tri')
    if i % 2 == 0: put(t, c[(i // 2) % 3], .5, .055, 'tri')
    k = tune[(i + (i // 16) * 3) % 16]
    if k is not None: put(t, scale[k], .55, .045)
fade = int(.8 * R); out[-fade:] *= np.linspace(1, 0, fade); out *= .85 / max(1e-6, np.abs(out).max())
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((out * 32767).astype('<i2').tobytes()); w.close()
