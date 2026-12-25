# Teaching the listening model a whisper and a low voice among people. The published model itself is the teacher: it hears the clean
# recitation, and the pupil must hear the same from the same recitation whispered or covered by noise. No hand labels are needed.
import os, sys, json, math, time, random, struct, glob, subprocess
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F
torch.set_num_threads(4); SR = 16000
CFG = json.load(open(os.environ.get('TCFG', 'hams/train.json'))); OUT = os.environ.get('OUT', 'out'); T0 = time.time()
C = 'engine-lab/cache'

# ---- model: the encoder of whisper-base with one more head (weights of HisnLabs/tajweed-v2, Apache-2.0)
def load_st(p):
    f = open(p, 'rb'); n = struct.unpack('<Q', f.read(8))[0]; h = json.loads(f.read(n)); b = f.read(); o = {}
    ty = {'F32': np.float32, 'F16': np.float16, 'I64': np.int64}
    for k, v in h.items():
        if k == '__metadata__': continue
        a, z = v['data_offsets']; o[k] = torch.from_numpy(np.frombuffer(b[a:z], dtype=ty[v['dtype']]).reshape(v['shape']).copy()).float()
    return o
class Layer(nn.Module):
    def __init__(s, d, h):
        super().__init__(); s.h = h; s.q = nn.Linear(d, d); s.k = nn.Linear(d, d, bias=False); s.v = nn.Linear(d, d); s.o = nn.Linear(d, d); s.n1 = nn.LayerNorm(d); s.f1 = nn.Linear(d, 4 * d); s.f2 = nn.Linear(4 * d, d); s.n2 = nn.LayerNorm(d)
    def forward(s, x, m):
        B, T, D = x.shape; y = s.n1(x); sp = lambda z: z.view(B, T, s.h, D // s.h).transpose(1, 2)
        a = F.scaled_dot_product_attention(sp(s.q(y)), sp(s.k(y)), sp(s.v(y)), attn_mask=m); x = x + s.o(a.transpose(1, 2).reshape(B, T, D)); y = s.n2(x); return x + s.f2(F.gelu(s.f1(y)))
class Enc(nn.Module):
    def __init__(s, V=43, d=512, h=8, n=6):
        super().__init__(); s.c1 = nn.Conv1d(80, d, 3, padding=1); s.c2 = nn.Conv1d(d, d, 3, stride=2, padding=1); s.pos = nn.Parameter(torch.zeros(1500, d), requires_grad=False); s.L = nn.ModuleList([Layer(d, h) for _ in range(n)]); s.ln = nn.LayerNorm(d); s.riw = nn.Embedding(2, d); s.head = nn.Linear(d, V); s.wh = nn.Linear(d, 1); nn.init.zeros_(s.wh.weight); nn.init.zeros_(s.wh.bias)
    def forward(s, mel, riw, lens=None):
        x = F.gelu(s.c1(mel)); x = F.gelu(s.c2(x)).transpose(1, 2); T = x.shape[1]; x = x + s.pos[:T] + s.riw(riw)[:, None]; m = None
        if lens is not None: m = (torch.arange(T)[None] < lens[:, None])[:, None, None, :]
        for l in s.L: x = l(x, m)
        x = s.ln(x); s.w = s.wh(x)[..., 0]; return F.log_softmax(s.head(x), -1)   # s.w: is the reader whispering here?
def take(m, sd):
    keys = list(sd); find = lambda *e: next(k for k in keys if any(k.endswith(x) for x in e))
    g = lambda *e: sd[find(*e)]; N = {}
    for a, b in (('c1', 'conv1'), ('c2', 'conv2')): N[a + '.weight'] = g('enc.' + b + '.weight', b + '.weight'); N[a + '.bias'] = g('enc.' + b + '.bias', b + '.bias')
    pk = [k for k in keys if 'embed_positions' in k]; N['pos'] = sd[pk[0]] if pk else None
    for i in range(6):
        for a, b in (('q', 'self_attn.q_proj'), ('k', 'self_attn.k_proj'), ('v', 'self_attn.v_proj'), ('o', 'self_attn.out_proj'), ('n1', 'self_attn_layer_norm'), ('f1', 'fc1'), ('f2', 'fc2'), ('n2', 'final_layer_norm')):
            for w in ('weight', 'bias'):
                if a == 'k' and w == 'bias': continue
                N[f'L.{i}.{a}.{w}'] = g(f'layers.{i}.{b}.{w}')
    for w in ('weight', 'bias'): N['ln.' + w] = g('enc.layer_norm.' + w, '.layer_norm.' + w); 
    print('heads', [k for k in keys if 'layers' not in k]); hk = [k for k in keys if 'phon' in k.lower() and k.endswith('weight')][0]; N['head.weight'] = sd[hk]; N['head.bias'] = sd[hk.replace('weight', 'bias')]
    rk = [k for k in keys if 'riw' in k.lower()][0]; N['riw.weight'] = sd[rk]
    for w in ('weight', 'bias'): N['wh.' + w] = getattr(m.wh, w).data
    m.load_state_dict(N); return m

# ---- features, the same as engine.js
def mel_filters():
    def hz(m): return m * 200 / 3 if m < 15 else 1000 * math.exp((math.log(6.4) / 27) * (m - 15))
    mx = 15 + math.log(8000 / 1000) / (math.log(6.4) / 27); p = [hz(mx * i / 81) for i in range(82)]; f = np.arange(201) * SR / 400; W = np.zeros((80, 201), np.float32)
    for m in range(80): lo, c, hi = p[m:m + 3]; W[m] = np.maximum(0, np.minimum((f - lo) / (c - lo), (hi - f) / (hi - c))) * 2 / (hi - lo)
    return torch.from_numpy(W)
MELF = mel_filters(); HANN = torch.hann_window(400)
def logmel(x):  # B x samples -> B x 80 x T (even)
    S = torch.stft(x, 400, 160, window=HANN, center=True, pad_mode='reflect', return_complex=True); P = S.real ** 2 + S.imag ** 2; L = torch.log10(torch.clamp(MELF @ P[..., :-1], min=1e-10)); mx = L.amax((1, 2), keepdim=True); L = (torch.maximum(L, mx - 8) + 4) / 4; T = L.shape[-1] // 2 * 2; return L[..., :T]

# ---- the made whisper (as dsp.js, on a whole batch), the noises
W2 = torch.hann_window(400)
def whisper(x, r):
    B, L = x.shape; H = 80; N = 512; pad = 400; X = F.pad(x, (pad, pad)); fr = X.unfold(1, 640, H)  # voicing
    fr = fr[:, :, ::2]; f = torch.fft.rfft(fr, 1024); ac = torch.fft.irfft(f.real ** 2 + f.imag ** 2, 1024)[..., :160]; e = ac[..., 0]; k = torch.arange(160); nrm = ac / (e[..., None] + 1e-9) / (1 - k / 320.0); v = ((nrm[..., 20:125].amax(-1) - 0.35) / 0.3).clamp(0, 1); el = torch.sqrt(e / 320 + 1e-12); v = v * (el > 0.003 * el.amax(1, keepdim=True)).float()
    v = F.avg_pool1d(F.pad(v[:, None], (1, 1), mode='replicate'), 3, 1)[:, 0]
    st = lambda z: torch.stft(z, N, H, 400, window=W2, center=True, return_complex=True); S = st(x); T = S.shape[-1]; v = v[:, :T]; v = F.pad(v, (0, T - v.shape[1])) if v.shape[1] < T else v
    lg = torch.log(S.real ** 2 + S.imag ** 2 + 1e-10); c = torch.fft.irfft(lg, N, dim=1); q = torch.arange(N); q = torch.minimum(q, N - q); c = c * ((48 - q) / 12.0).clamp(0, 1)[None, :, None]; env = torch.exp(torch.fft.rfft(c, N, dim=1).real / 2)
    fz = torch.arange(257) * SR / N; out = torch.empty_like(env); G = []
    for b in range(B):
        hw = max(1, round(r.uniform(150, 320) / 31.25)); tri = 1 - torch.arange(-hw, hw + 1).abs() / (hw + 1); y = F.conv1d(F.pad(env[b].T[:, None], (hw, hw), mode='reflect'), (tri / tri.sum())[None, None])[:, 0].T
        wp = r.uniform(1.0, 1.25); z = torch.where(fz < 2500, torch.full_like(fz, 1 / wp), 1 / wp + (1 - 1 / wp) * ((fz - 2500) / 2500).clamp(max=1)); pos = (torch.arange(257) * z).clamp(max=255.999); a = pos.long(); fw = (pos - a)[:, None]; out[b] = y[a] * (1 - fw) + y[a + 1] * fw
        G.append(-r.uniform(14, 28) / (1 + (fz / r.uniform(450, 900)) ** 2) + (r.uniform(0, 3) * torch.log2(fz.clamp(min=1) / 1500)).clamp(0, 6) - r.choice([r.uniform(-2, 5), r.uniform(-2, 5), r.uniform(4, 14)]))
    Z = st(torch.randn_like(x)); e0 = (env ** 2).sum(1, keepdim=True); e1 = ((out ** 2) * (Z.real ** 2 + Z.imag ** 2)).sum(1, keepdim=True); Y = Z * out * torch.sqrt(e0 / (e1 + 1e-12)) * (10 ** (torch.stack(G) / 20))[:, :, None]
    R = S * (1 - v)[:, None] + Y * torch.sqrt(v)[:, None]; return torch.istft(R, N, H, 400, window=W2, center=True, length=L)
def loud(x):
    f = x[..., :x.shape[-1] // 320 * 320].reshape(*x.shape[:-1], -1, 320).pow(2).mean(-1); k = max(1, f.shape[-1] // 2); return torch.sqrt(f.topk(k, -1).values.mean(-1) + 1e-12)
class Noise:
    def __init__(s): s.talk = [np.fromfile(f, np.float32) for f in sorted(glob.glob(C + '/talktr/*.f32'))]
    def one(s, n, r):
        o = np.zeros(n, np.float32); i = 0
        while i < n: z = r.choice(s.talk); a = 0 if i else r.randrange(max(1, len(z) - 8000)); z = z[a:a + n - i]; o[i:i + len(z)] = z / (np.sqrt((z ** 2).mean()) + 1e-6); i += len(z)
        return o
    def get(s, kind, n, r, clips):
        if kind == 'talk': y = s.one(n, r)
        elif kind == 'bab': y = sum(s.one(n, r) * r.uniform(.5, 1.2) for _ in range(r.randint(3, 8)))
        elif kind == 'rec': z = clips.wave(r.randrange(len(clips.ix)), r); y = np.resize(z, n)
        else:
            w = np.fft.rfft(np.random.randn(n)); f = np.arange(len(w)) + 1.0; y = np.fft.irfft(w / f ** r.uniform(0, 1.1), n)
        return torch.from_numpy(np.asarray(y, np.float32))
def colour(x, r):  # a phone, a room
    if r.random() < .4:
        a = math.exp(-2 * math.pi * r.uniform(60, 250) / SR); X = torch.fft.rfft(x); f = torch.arange(X.shape[-1]) * SR / x.shape[-1]; g = (f / (f + r.uniform(20, 250))) * (1 / torch.sqrt(1 + (f / r.uniform(3500, 9000)) ** 4)); x = torch.fft.irfft(X * g, x.shape[-1])
    if r.random() < .3:
        T = r.uniform(.08, .35); n = int(T * SR); h = torch.randn(n) * torch.exp(-6.9 * torch.arange(n) / n); h = h * r.uniform(.1, .5) / h.norm(); h[0] += 1; N = x.shape[-1] + n; x = torch.fft.irfft(torch.fft.rfft(x, N) * torch.fft.rfft(h, N), N)[:x.shape[-1]]
    return x

# ---- recitations kept as 16-bit files by get.js: one per ayah
class Clips:
    def __init__(s, d):
        s.ix = []; s.d = []; s.by = {}
        for p in sorted(glob.glob(d + '/*.s16')):
            z = np.memmap(p, np.int16, 'r'); L = json.load(open(p[:-3] + 'json')); k = len(s.d); s.d.append(z); o = 0
            for n in L['n']:
                if n > SR * 1.2: s.by.setdefault(k, []).append(len(s.ix)); s.ix.append((k, o, n, L['riw']))
                o += n
        print('clips', len(s.ix), 'hours', sum(i[2] for i in s.ix) / SR / 3600)
    def wave(s, i, r, mx=None):
        k, o, n, _ = s.ix[i]
        if mx and n > mx: a = r.randrange(n - mx); o += a; n = mx
        return np.asarray(s.d[k][o:o + n], np.float32) / 32768
    def item(s, r, mx):
        i = r.randrange(len(s.ix)); k = s.ix[i][0]; riw = s.ix[i][3]
        if r.random() > CFG.get('splice', .35): return s.wave(i, r, mx), riw
        # pieces of other ayat of the same reader joined at quiet points: the ear must go by the sound, not by what the verse should say
        out = []; n = 0; tgt = r.uniform(.4, 1) * mx; short = r.random() < CFG.get('short', 0)   # pieces of a letter or two: nothing in them can be guessed
        while n < tgt:
            z = s.wave(r.choice(s.by[k]), r); m = int((r.uniform(.2, .9) if short else r.uniform(.5, 2.6)) * SR); 
            if len(z) < SR // 2: continue
            a = r.randrange(max(1, len(z) - m)); z = z[a:a + m]; e = np.convolve(z ** 2, np.ones(400) / 400, 'same'); w = max(1, min(len(z) // 3, 1200 if short else 3200)); b = int(np.argmin(e[:w])); c = len(z) - w + int(np.argmin(e[-w:])); z = z[b:c].copy(); f = min(80, len(z) // 4); z[:f] *= np.linspace(0, 1, f); z[-f:] *= np.linspace(1, 0, f); out.append(z); n += len(z)
        return np.concatenate(out)[:mx], riw
def batch(cl, ns, r, bs):
    mx = int(r.choice([5, 7, 9, 11]) * SR); X = []; R = []
    for _ in range(max(2, int(bs * 7 * SR / mx))): x, w = cl.item(r, mx); X.append(x); R.append(w)
    lead = int(.4 * SR); L = max(len(x) for x in X); L = (L + 319) // 320 * 320; A = torch.zeros(len(X), L); n = []
    for i, x in enumerate(X): A[i, :len(x)] = torch.from_numpy(x); n.append(len(x))
    kinds = [r.choices(['whis', 'low', 'clean'], CFG.get('mix', [.55, .3, .15]))[0] for _ in X]; Y = A.clone(); wi = [i for i, k in enumerate(kinds) if k == 'whis']
    if wi: Y[wi] = whisper(A[wi], r)
    for i, k in enumerate(kinds):
        if k == 'clean': continue
        y = Y[i, :n[i]]; y = colour(y, r); l = loud(y); u = r.random()
        for _ in range(1 if u < .8 else 2):
            if r.random() < CFG.get('still', .15): break
            z = ns.get(r.choices(['bab', 'talk', 'rec', 'hum'], CFG.get('nk', [.3, .2, .15, .35]))[0], n[i], r, cl); db = r.uniform(*CFG.get('low', [-1, 22])) if k == 'low' else r.uniform(*CFG.get('whis', [2, 26])); y = y + z * l / (loud(z) + 1e-9) * 10 ** (-db / 20)
        Y[i, :n[i]] = y * 10 ** (-r.uniform(0, 30) / 20)
    pad = lambda z: F.pad(z, (lead, lead)); ln = torch.tensor([(m + 2 * lead) // 320 for m in n]); return pad(A), pad(Y), torch.tensor(R), ln, kinds

class Real:   # real whispers: the pupil must hear in them the sounds the teacher hears in the same sentence said aloud (order only, no times)
    def __init__(s, T):
        import wave
        rd = lambda f: np.frombuffer(wave.open(f).readframes(10**9), np.int16).astype(np.float32) / 32768
        s.x = []; s.t = []; d = C + '/real/train-'
        N = {''.join(c for c in os.path.basename(f) if c.isdigit()): f for f in glob.glob(d + 'normal/*.wav')}
        for f in sorted(glob.glob(d + 'whisper/*.wav')):
            k = ''.join(c for c in os.path.basename(f) if c.isdigit())
            if k not in N: continue
            a = torch.from_numpy(rd(N[k]))[None]; L = int(.4 * SR); a = F.pad(a, (L, L)); a = a / (a.abs().max() + 1e-6) * .5
            with torch.no_grad(): p = T(logmel(a), torch.zeros(1, dtype=torch.long))[0].argmax(-1)
            t = [int(v) for v in torch.unique_consecutive(p) if v > 0]
            if len(t) > 3: s.x.append(rd(f)[:SR * 9]); s.t.append(t)
        print('real whispers', len(s.x), flush=True)
    def get(s, r, n, ns, cl):
        I = [r.randrange(len(s.x)) for _ in range(n)]; L = int(.4 * SR); m = max(len(s.x[i]) for i in I); m = (m + 319) // 320 * 320; Y = torch.zeros(n, m); ln = []
        for j, i in enumerate(I):
            x = torch.from_numpy(s.x[i].copy()); x = x / (loud(x) + 1e-6) * 10 ** (-r.uniform(20, 50) / 20); x = colour(x, r)
            if r.random() < .5: z = ns.get(r.choice(['bab', 'hum']), len(x), r, cl); x = x + z * loud(x) / (loud(z) + 1e-9) * 10 ** (-r.uniform(5, 25) / 20)
            Y[j, :len(x)] = x; ln.append((len(x) + 2 * L) // 320)
        return F.pad(Y, (L, L)), torch.tensor(ln), [s.t[i] for i in I]
def main():
    sd = load_st(C + '/model.safetensors'); T = take(Enc(), sd).eval()
    import onnxruntime as ort
    s = ort.InferenceSession(C + '/model-fp32.onnx'); z = np.random.randn(1, 80, 300).astype(np.float32); names = [i.name for i in s.get_inputs()]; o = s.run(None, {names[0]: z, names[1]: np.zeros(1, np.int64)} if 'mel' in names[0] else {names[1]: z, names[0]: np.zeros(1, np.int64)})[0]
    with torch.no_grad(): d = float((T(torch.from_numpy(z), torch.zeros(1, dtype=torch.long)) - torch.from_numpy(o)).abs().max()); print('same as the published file, largest difference', d, flush=True); assert d < 1e-2
    S = Enc(); S.load_state_dict(T.state_dict()); 
    PT = sorted(glob.glob(os.environ.get('FROM', C + '/none/*.pt')))   # the round before: the pupils that learnt side by side are averaged
    if PT: Z = [torch.load(f) for f in PT]; S.load_state_dict({k: sum(z[k].float() for z in Z) / len(Z) for k in Z[0]}); print('goes on from', len(Z))
    SEED = CFG.get('seed', 1) + 100 * int(os.environ.get('SEED', 0))
    AL = float(os.environ.get('ALPHA', 1)); W0 = T.state_dict()   # part of the way back to the published engine: keeps more of what it knew of the ordinary voice
    if AL < 1: S.load_state_dict({k: v if k.startswith('wh.') else AL * v + (1 - AL) * W0[k] for k, v in S.state_dict().items()}); print('alpha', AL)
    if os.environ.get('MODE') == 'export': S.eval(); torch.save({k: v.half() for k, v in S.state_dict().items()}, OUT + '/hams.pt'); return export(S)
    for p in T.parameters(): p.requires_grad = False
    cl = Clips(C + '/tr'); ns = Noise(); RL = Real(T); r = random.Random(SEED); torch.manual_seed(SEED); np.random.seed(SEED % 2**31)
    P = [p for p in S.parameters() if p.requires_grad]; opt = torch.optim.AdamW(P, lr=CFG['lr'], weight_decay=.01, betas=(.9, .98)); hours = CFG['hours']; bs = CFG.get('bs', 16); ema = {k: v.clone() for k, v in S.state_dict().items()}; n = 0; acc = {}; t1 = time.time(); last = 0
    vr = random.Random(999); V = [batch(cl, ns, vr, 8) for _ in range(CFG.get('vn', 6))]
    def val():
        S.eval(); a = {}
        with torch.no_grad():
            for A, Y, R, ln, kd in V:
                pt = T(logmel(A), R, ln); ps = S(logmel(Y), R, ln); sw = S.w; pb = T(logmel(Y), R, ln)
                for i, k in enumerate(kd):
                    m = pt[i, :ln[i]].argmax(-1); nb = m > 0; q = a.setdefault(k, [0, 0, 0, 0]); q[3] += int((sw[i, :ln[i]] > 0)[nb].sum()); q[0] += int(nb.sum()); q[1] += int((ps[i, :ln[i]].argmax(-1) == m)[nb].sum()); q[2] += int((pb[i, :ln[i]].argmax(-1) == m)[nb].sum())
        S.train(); return {k: (round(100 * v[1] / v[0], 1), round(100 * v[2] / v[0], 1), 'said whisper', round(100 * v[3] / v[0], 1)) for k, v in a.items()}
    print('before', val(), flush=True); S.train()
    while True:
        el = (time.time() - t1) / 3600 / hours
        if el >= 1: break
        pa, pb = CFG.get('part', [0, 1]); lr = CFG['lr'] * (min(1, (n + 1) / 100) if pa == 0 else 1) * (0.05 + 0.95 * (0.5 + 0.5 * math.cos(math.pi * (pa + (pb - pa) * el)))); 
        for g in opt.param_groups: g['lr'] = lr
        A, Y, R, ln, kd = batch(cl, ns, r, bs)
        with torch.no_grad(): pt = T(logmel(A), R, ln)
        ps = S(logmel(Y), R, ln); M = (torch.arange(ps.shape[1])[None] < ln[:, None]).float(); nb = 1 - pt[..., 0].exp(); w = M * (0.25 + nb); kl = (pt.exp() * (pt - ps)).sum(-1); loss = (kl * w).sum() / w.sum(); hot = M * (nb > .5); wt = torch.tensor([float(k == 'whis') for k in kd])[:, None].expand_as(M); bce = (F.binary_cross_entropy_with_logits(S.w, wt, reduction='none') * hot).sum() / (hot.sum() + 1e-6); loss = loss + .05 * bce
        yr, lr2, tr = RL.get(r, CFG.get('real', 4), ns, cl); pr = S(logmel(yr), torch.zeros(len(tr), dtype=torch.long), lr2); ct = F.ctc_loss(pr.transpose(0, 1), torch.tensor(sum(tr, [])), lr2.clamp(max=pr.shape[1]), torch.tensor([len(t) for t in tr]), zero_infinity=True); wr = (torch.arange(pr.shape[1])[None] < lr2[:, None]).float() * (1 - pr[..., 0].exp().detach() > .5).float(); loss = loss + CFG.get('realw', .1) * ct + .02 * (F.softplus(-S.w) * wr).sum() / (wr.sum() + 1e-6); q = acc.setdefault('real', [0, 0]); q[0] += float(ct); q[1] += 1
        opt.zero_grad(); loss.backward(); torch.nn.utils.clip_grad_norm_(P, 1.0); opt.step(); n += 1
        dc = min(.998, (n + 1) / (n + 20))
        with torch.no_grad():
            for k, v in S.state_dict().items(): ema[k].lerp_(v, 1 - dc)
            per = (kl * w).sum(1) / w.sum(1)
        for i, k in enumerate(kd): q = acc.setdefault(k, [0, 0]); q[0] += float(per[i]); q[1] += 1
        if n in (5, 20) or n % 100 == 0: print(n, 'h %.2f' % ((time.time() - T0) / 3600), 'lr %.1e' % lr, {k: round(v[0] / v[1], 3) for k, v in acc.items()}, 's/step %.2f' % ((time.time() - t1) / n), flush=True); acc = {}
        if time.time() - last > 1500: last = time.time(); print('val', val(), flush=True); torch.save({k: v.half() for k, v in ema.items()}, OUT + '/hams.pt')
    S.load_state_dict(ema); print('end', n, val(), flush=True); S.eval();  torch.save({k: v.half() for k, v in ema.items()}, OUT + '/hams.pt'); export(S)
def export(S):
    class X(nn.Module):
        def __init__(s): super().__init__(); s.m = S
        def forward(s, mel, riwaya): o = s.m(mel, riwaya); return o, s.m.w
    f = OUT + '/hams-fp32.onnx'; torch.onnx.export(X(), (torch.randn(1, 80, 300), torch.zeros(1, dtype=torch.long)), f, input_names=['mel', 'riwaya'], output_names=['logprobs', 'whisper'], dynamic_axes={'mel': {0: 'b', 2: 't'}, 'riwaya': {0: 'b'}, 'logprobs': {0: 'b', 1: 'u'}, 'whisper': {0: 'b', 1: 'u'}}, opset_version=17, dynamo=False)
    from onnxruntime.quantization import quantize_dynamic, QuantType
    quantize_dynamic(f, OUT + '/hams-int8.onnx', weight_type=QuantType.QInt8, op_types_to_quantize=['MatMul', 'Gemm']); print(os.path.getsize(f), os.path.getsize(OUT + '/hams-int8.onnx'))
main()
