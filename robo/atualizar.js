'use strict';
/* Lê os elencos e os endereços das imagens na Wikipédia e grava em elencos/ e escudos.json. Roda no GitHub Actions. */
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..');
const ler = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/^'use strict';/, '');
const { CLUBES, lerElenco } = new Function(ler('clubes.js') + ler('leitor.js') + ';return { CLUBES, lerElenco }')();
const API = 'https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&maxlag=5&';
const espera = ms => new Promise(r => setTimeout(r, ms));
async function api(q) {
  for (let t = 1; ; t++) {
    try {
      await espera(250);
      const r = await fetch(API + q, { headers: { 'User-Agent': 'vaivem-dados/1.0 (https://github.com/tiagogdf1986/vaivem-dados)' }, signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error('codigo ' + r.status);
      const j = await r.json(); if (j.error) throw new Error(j.error.code); return j.query;
    } catch (e) { if (t >= 4) throw e; await espera(t * 5000); }
  }
}
async function imagens(titulos, extra) {
  const out = {};
  for (let i = 0; i < titulos.length; i += 40) {
    const parte = titulos.slice(i, i + 40), q = await api('prop=pageimages&piprop=thumbnail&pithumbsize=120&pilimit=50' + (extra || '') + '&titles=' + encodeURIComponent(parte.join('|')));
    const nome = {}, url = {}; [...(q.normalized || []), ...(q.redirects || [])].forEach(x => { nome[x.from] = x.to; });
    q.pages.forEach(p => { if (p.thumbnail) url[p.title] = p.thumbnail.source; });
    parte.forEach(t => { out[t] = url[nome[nome[t]] || nome[t] || t] || ''; });
  }
  return out;
}
const json = f => { try { return JSON.parse(fs.readFileSync(path.join(raiz, f), 'utf8')); } catch (e) { return null; } };
const gravar = (f, t) => { const a = path.join(raiz, f); if (fs.existsSync(a) && fs.readFileSync(a, 'utf8') === t) return false; fs.writeFileSync(a, t); return true; };
(async () => {
  const falhas = []; let mudou = 0;
  for (const c of CLUBES) {
    try {
      const pg = (await api('prop=revisions&rvprop=content%7Ctimestamp&rvslots=main&titles=' + encodeURIComponent(c.wiki))).pages[0], rv = pg.revisions && pg.revisions[0];
      if (!rv) throw new Error('pagina nao encontrada');
      const e = lerElenco(rv.slots.main.content), n = l => l.filter(j => j.g === 'principal').length, ant = json('elencos/' + c.id + '.json');
      if (n(e.jogadores) < 11) throw new Error('so ' + n(e.jogadores) + ' jogadores');
      if (ant && n(e.jogadores) < n(ant.jogadores) * 0.5) throw new Error('elenco encolheu de ' + n(ant.jogadores) + ' para ' + n(e.jogadores));
      const f = await imagens([...new Set(e.jogadores.map(j => j.w).filter(Boolean))]);
      const linhas = e.jogadores.map(j => JSON.stringify(Object.assign({}, j, { foto: f[j.w] || '' })));
      if (gravar('elencos/' + c.id + '.json', '{"v":1,"clube":' + JSON.stringify(c.nome) + ',"editado":' + JSON.stringify(rv.timestamp) + ',"conferido":' + JSON.stringify(e.conferido) + ',"jogadores":[\n' + linhas.join(',\n') + '\n]}\n')) mudou++;
      console.log(c.nome.padEnd(20), String(n(e.jogadores)).padStart(3), 'principal', String(e.jogadores.length).padStart(3), 'total', String(e.jogadores.filter(j => f[j.w]).length).padStart(3), 'fotos', e.conferido);
    } catch (x) { falhas.push(c.nome + ': ' + x.message); console.log('FALHA', c.nome, x.message); }
  }
  try {
    const u = await imagens(CLUBES.map(c => c.wiki), '&pilicense=any'), ant = json('escudos.json') || {}, o = {};
    CLUBES.forEach(c => { o[c.id] = u[c.wiki] || ant[c.id] || ''; });
    if (gravar('escudos.json', JSON.stringify(o, null, 1) + '\n')) mudou++;
    console.log('escudos', Object.values(o).filter(Boolean).length);
  } catch (x) { falhas.push('escudos: ' + x.message); }
  console.log(mudou, 'arquivos mudaram;', falhas.length, 'falhas');
  if (falhas.length > CLUBES.length / 2) { console.error(falhas.join('\n')); process.exit(1); }
})();
