// what stands behind the reader: people talking (FLEURS, Egyptian Arabic, CC BY 4.0) and another reciter. Kept in the runner only.
'use strict'; const L = require('../engine-lab/lib'), { fs } = L, path = require('path');
(async () => { const out = L.CACHE + '/talk'; fs.mkdirSync(out, { recursive: true });
  require('child_process').execSync('bash hams/talkers.sh test ' + out + ' 80', { stdio: 'inherit' });
  const rec = []; for (const [s, a] of [[33, 21], [33, 22], [33, 23], [7, 54], [16, 90], [39, 53], [3, 26], [5, 3]]) try { rec.push(L.pcm(await L.dl('https://everyayah.com/data/Ghamadi_40kbps/' + L.p3(s) + L.p3(a) + '.mp3', 'gh-' + s + '-' + a + '.mp3'))); } catch (e) { console.log(e.message); } const N = rec.reduce((a, b) => a + b.length, 0), z = new Float32Array(N); let o = 0; for (const x of rec) { z.set(x, o); o += x.length; } fs.writeFileSync(out + '/rec.f32', Buffer.from(z.buffer)); console.log('rec', N / 16000); process.exit(0); })();
