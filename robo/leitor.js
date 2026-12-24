'use strict';
/* Leitura dos elencos (wikitexto) e das notícias (RSS). Sem acesso à tela: só texto entra e objetos saem. */
const semAcento = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const NAC = {};
PAISES.forEach(([c, en, pt, iso]) => { NAC[c.toLowerCase()] = NAC[c.toLowerCase()] || [pt, iso]; NAC[en.toLowerCase()] = [pt, iso]; });
function bandeira(iso) {
  if (!iso) return '';
  if (iso.length === 3) {
    const sub = { ENG: 'gbeng', SCT: 'gbsct', WLS: 'gbwls' }[iso];
    return '\u{1F3F4}' + [...sub].map(c => String.fromCodePoint(0xE0000 + c.charCodeAt(0))).join('') + '\u{E007F}';
  }
  return [...iso].map(c => String.fromCodePoint(0x1F1A5 + c.charCodeAt(0))).join('');
}
function nacao(v) {
  const n = NAC[(v || '').trim().toLowerCase()];
  return n ? { pais: n[0], flag: bandeira(n[1]) } : { pais: (v || '').trim(), flag: '' };
}

/* devolve o fim do bloco {{ }} que começa em i */
function fimModelo(t, i) {
  let n = 0;
  for (let k = i; k < t.length - 1; k++) {
    if (t[k] === '{' && t[k + 1] === '{') { n++; k++; }
    else if (t[k] === '}' && t[k + 1] === '}') { n--; k++; if (!n) return k + 1; }
  }
  return -1;
}
function campos(m) {
  const partes = []; let a = 0, b = 0, ini = 2;
  const c = m.slice(0, -2);
  for (let k = 2; k < c.length; k++) {
    const d = c.substr(k, 2);
    if (d === '{{') { a++; k++; } else if (d === '}}') { a--; k++; }
    else if (d === '[[') { b++; k++; } else if (d === ']]') { b--; k++; }
    else if (c[k] === '|' && a <= 0 && b <= 0) { partes.push(c.slice(ini, k)); ini = k + 1; }
  }
  partes.push(c.slice(ini));
  const o = {};
  partes.slice(1).forEach(p => { const i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1).trim(); });
  return o;
}
function limpar(t) {
  let s = (t || '').replace(/<ref[^>]*\/>/gi, '').replace(/<ref[\s\S]*?<\/ref>/gi, '');
  s = s.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\[https?:\S+\s+([^\]]*)\]/g, '$1');
  for (let i = 0; i < 4 && s.includes('{{'); i++) {
    s = s.replace(/\{\{([^{}]*)\}\}/g, (_, m) => {
      const p = m.split('|'), n = p[0].trim().toLowerCase();
      if (n === 'sortname') return (p[1] || '') + ' ' + (p[2] || '');
      if (/^(small|nowrap|nobold|abbr|lang|captain)$/.test(n)) return n === 'captain' ? 'captain' : (n === 'lang' ? p[2] : p[1]) || '';
      return '';
    });
  }
  return s.replace(/<[^>]+>/g, '').replace(/'{2,}/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}
const MESES = { january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 };
const d2 = n => String(n).padStart(2, '0');
function dataBR(s) {
  const nm = Object.keys(MESES).join('|');
  return s.replace(new RegExp('(\\d{1,2}) (' + nm + '),? (\\d{4})', 'gi'), (_, d, m, a) => d2(d) + '/' + d2(MESES[m.toLowerCase()]) + '/' + a)
    .replace(new RegExp('(' + nm + ') (\\d{1,2}),? (\\d{4})', 'gi'), (_, m, d, a) => d2(d) + '/' + d2(MESES[m.toLowerCase()]) + '/' + a);
}
function traduzObs(s) {
  return dataBR(s).replace(/^\((.*)\)$/, '$1')
    .replace(/\b(third|fourth)[- ]captain\b/gi, 'capitão reserva').replace(/\bvice[- ]captain\b/gi, 'vice-capitão').replace(/\bcaptain\b/gi, 'capitão')
    .replace(/\bon loan from\b/gi, 'emprestado por').replace(/\bon loan (at|to)\b/gi, 'emprestado a').replace(/^at /i, 'emprestado a ').replace(/^to /i, 'emprestado a ')
    .replace(/\buntil\b/gi, 'até').replace(/\binjured\b/gi, 'lesionado').replace(/\bdual registration with\b/gi, 'dupla inscrição com').replace(/\band\b/gi, 'e');
}
function dataLista(t) {
  const u = t.match(/\{\{\s*(?:updated|as of|update after)\s*\|([^{}]*?)(?:\}\}|\|<ref|<ref|\{\{)/i);
  if (u) {
    const n = u[1].split('|').map(x => x.trim());
    if (/^\d{4}$/.test(n[0]) && +n[1]) return (n[2] && +n[2] ? d2(n[2]) + '/' : '') + d2(n[1]) + '/' + n[0];
    const m = dataBR(u[1]).match(/\d{2}\/\d{2}\/\d{4}/); if (m) return m[0];
  }
  const a = dataBR(t).match(/as of[^\n]{0,30}?(\d{2}\/\d{2}\/\d{4})/i);
  return a ? a[1] : '';
}
const POS = { GK: 'Goleiros', DF: 'Defensores', MF: 'Meio-campistas', FW: 'Atacantes' };
function lerElenco(txt) {
  const t = txt.replace(/<!--[\s\S]*?-->/g, '');
  const marcas = [...t.matchAll(/^(={2,6})\s*(.+?)\s*\1\s*$/gm)].map(m => ({ i: m.index, f: m.index + m[0].length, n: m[1].length, h: limpar(m[2]) }));
  const blocos = [{ h: '', cam: '', a: 0, b: marcas.length ? marcas[0].i : t.length }];
  const pilha = [];
  marcas.forEach((m, k) => {
    while (pilha.length && pilha[pilha.length - 1].n >= m.n) pilha.pop();
    pilha.push(m);
    blocos.push({ h: m.h, cam: pilha.map(x => x.h).join(' > '), a: m.f, b: k + 1 < marcas.length ? marcas[k + 1].i : t.length });
  });
  const out = { jogadores: [], conferido: '' };
  let achouPrincipal = false;
  blocos.forEach(bl => {
    const s = t.slice(bl.a, bl.b), re = /\{\{\s*(?:fs|football squad)\d?\s+player\d?\s*\|/gi, c = bl.cam.toLowerCase();
    if (/women|ladies|feminin|esports|beach|futsal|basketball/.test(c) || /retired|former|notable|legend|records|hall of|history|captains|world cup/.test(bl.h.toLowerCase())) return;
    let m, js = [];
    while ((m = re.exec(s))) {
      const f = fimModelo(s, m.index); if (f < 0) break;
      const o = campos(s.slice(m.index, f)); re.lastIndex = f;
      const nome = limpar(o.name || ((o.first || '') + ' ' + (o.last || ''))); if (!nome) continue;
      const no = limpar(o.no || '').replace(/[^\d]/g, ''), n = nacao(limpar(o.nat));
      const lk = (o.name || '').match(/\[\[\s*([^\]|#]+)/);
      js.push({ no, nome, w: lk ? lk[1].replace(/_/g, ' ').trim() : '', pos: (o.pos || '').trim().toUpperCase().slice(0, 2), pais: n.pais, flag: n.flag, obs: traduzObs(limpar(o.other)) });
    }
    if (!js.length) return;
    const h = bl.h.toLowerCase();
    let g = /loan/.test(h) ? 'emprestados' : /youth|academy|reserve|under[- ]?\d|u-?\d\d|\bb\b|\bii\b|junior|development|castilla/.test(h) ? 'base' : 'principal';
    if (g === 'principal' && achouPrincipal) g = 'outros';
    if (g === 'principal') { achouPrincipal = true; out.conferido = dataLista(s); }
    js.forEach(j => { j.g = g; if (g === 'emprestados' && j.obs && !/emprestado/.test(j.obs)) j.obs = 'emprestado: ' + j.obs; out.jogadores.push(j); });
  });
  return out;
}

/* ---- notícias ---- */
const RE_MERCADO = /contrat|refor[cç]|negoci|proposta|empr[eé]st|transfer|sondag|interess|na mira|rescis|rescind|despe[dç]|deixa o|deixar o|sa[ií]da|libera|acerta|acerto|acordo|anuncia|oficializa|renova|mercado|vende|venda|compra|chega|assina|apresenta|monitora|disputa por|quer |alvo/i;
const RE_FORA = /feminin|futsal|v[oô]lei|basquete|e-?sports|sub-?\d\d|copinha|nbb|superliga|ingressos|onde assistir|palpite/i;
function statusDoTitulo(t) {
  if (/oficializa|anuncia|confirma|apresenta|[eé] o novo|assina|estreia no bid/i.test(t)) return 'oficial';
  if (/acerta|acordo|encaminha|fecha com|detalhes para|exames m[eé]dicos/i.test(t)) return 'acertado';
  if (/negoci|proposta|oferta|avan[cç]a|conversa|tenta /i.test(t)) return 'negociacao';
  return 'rumor';
}
function lerRSS(xml, fonte) {
  const doc = new DOMParser().parseFromString(xml.trim(), 'text/xml');
  if (doc.querySelector('parsererror') || !doc.querySelector('rss,channel')) throw new Error('feed inválido');
  return [...doc.querySelectorAll('item')].map(it => {
    const g = n => { const e = it.getElementsByTagName(n)[0]; return e ? e.textContent.trim() : ''; };
    const url = g('link'), d = new Date(g('pubDate')), aux = document.createElement('textarea');
    aux.innerHTML = g('title').replace(/<[^>]*>/g, '');
    return { t: aux.value, url, d: isNaN(d) ? 0 : +d, fonte, cat: [...it.getElementsByTagName('category')].map(c => c.textContent).join(' ') };
  }).filter(n => n.t && /^https:\/\//.test(n.url) && !RE_FORA.test(n.t + ' ' + n.url));
}
