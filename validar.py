#!/usr/bin/env python3
"""Confere negociacoes.json antes de publicar. Uso: python3 validar.py"""
import json, re, subprocess, sys, datetime as dt
ST = ['rumor', 'negociacao', 'acertado', 'oficial']
erros = []
clubes = json.load(open('clubes.json', encoding='utf-8'))
d = json.load(open('negociacoes.json', encoding='utf-8'))
hoje = dt.date.today() + dt.timedelta(days=1)
def data_ok(s):
    try: return dt.date(2026, 1, 1) <= dt.date.fromisoformat(s) <= hoje
    except Exception: return False
if d.get('v') != 1: erros.append('v deve ser 1')
try: dt.datetime.fromisoformat(d['atualizado'])
except Exception: erros.append('atualizado invalido')
vistos = set()
for i in d['itens']:
    n = '%s: %s > %s' % (i.get('p'), i.get('de'), i.get('para'))
    for k in ('p', 'de', 'para', 'st', 'nota', 'src', 'url', 'data'):
        if not isinstance(i.get(k), str) or len(i[k]) > 400: erros.append(n + ': campo ' + k)
    if set(i) - {'p', 'de', 'para', 'st', 'nota', 'src', 'url', 'data', 'hist'}: erros.append(n + ': campo desconhecido')
    if not i.get('p') or not i.get('src'): erros.append(n + ': sem nome ou fonte')
    if i.get('st') not in ST: erros.append(n + ': status')
    if not str(i.get('url')).startswith('https://'): erros.append(n + ': url')
    if not data_ok(i.get('data')): erros.append(n + ': data')
    if i.get('de') not in clubes and i.get('para') not in clubes: erros.append(n + ': nenhum clube da lista')
    if i.get('de') == i.get('para'): erros.append(n + ': clubes iguais')
    for h in i.get('hist', []):
        if h.get('st') not in ST or not data_ok(h.get('data')): erros.append(n + ': hist')
    k = (i.get('p'), i.get('de'), i.get('para'))
    k = tuple(str(x).lower() for x in k)
    if k in vistos: erros.append(n + ': repetido')
    vistos.add(k)
if len(d['itens']) < 40: erros.append('menos de 40 itens')
try:
    ant = json.loads(subprocess.run(['git', 'show', 'HEAD:negociacoes.json'], capture_output=True, text=True, check=True).stdout)['itens']
    fora = [a for a in ant if (a['p'].lower(), a['de'].lower(), a['para'].lower()) not in vistos]
    if len(fora) > max(10, len(ant) // 4): erros.append('%d itens removidos de uma vez' % len(fora))
except subprocess.CalledProcessError: pass
if erros: sys.exit('ERRO\n' + '\n'.join(erros[:40]))
print('OK', len(d['itens']), 'itens', {s: sum(i['st'] == s for i in d['itens']) for s in ST})
