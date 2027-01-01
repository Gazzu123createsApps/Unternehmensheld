#!/usr/bin/env python3
"""Liest als Konto uhbot neue Geschäftsideen und speichert das Ergebnis der KI.

  python3 -I leser.py holen              -> offene Fälle als JSON
  python3 -I leser.py speichern datei    -> Ergebnis prüfen und speichern
Das Passwort steht in der Umgebungsvariable UHBOT_PASSWORD.
"""
import json, os, sys, time, urllib.request, urllib.error

KEY = 'AIzaSyBGACEa-2RDZFgq49LEtdCLViaGxjlM8rc'  # öffentlich, steht auch im Spiel
AUTH = os.environ.get('UH_AUTH_URL', 'https://identitytoolkit.googleapis.com')
DB = os.environ.get('UH_DB_URL', 'https://firestore.googleapis.com') + '/v1/projects/kursheld-320e2/databases/(default)/documents'
BRANCHES = ['essen', 'getraenke', 'kleidung', 'moebel', 'technik', 'fahrzeuge', 'spielzeug', 'sonstiges']
GOODS = ['holz', 'laub', 'harz', 'getreide', 'baumwolle', 'ruebe', 'gemuese', 'milch', 'eier', 'wolle', 'stein', 'sand', 'lehm', 'erz', 'kohle', 'kupfer', 'fisch', 'wasser', 'obst', 'kartoffel', 'kakao', 'kaffee', 'kautschuk', 'honig', 'leder', 'marmor', 'salz', 'silber', 'gold', 'oel', 'bretter', 'papier', 'moebel', 'mehl', 'zucker', 'brot', 'kuchen', 'kekse', 'kaese', 'joghurt', 'konserven', 'stoff', 'garn', 'kleidung', 'glas', 'ziegel', 'eisen', 'draht', 'saft', 'marmelade', 'chips', 'roestkaffee', 'cappuccino', 'schokolade', 'pralinen', 'lebkuchen', 'schuhe', 'tasche', 'benzin', 'plastik', 'reifen', 'schmuck', 'besteck', 'statue', 'werkzeug', 'maschinen', 'fenster', 'lampen', 'farbe', 'spielzeug', 'haeuser', 'uhr', 'handy', 'auto']
SLOTS = ['own', 'own2', 'own3', 'own4', 'own5']


def call(url, body=None, token=None, method=None):
    head = {'Content-Type': 'application/json'}
    if token:
        head['Authorization'] = 'Bearer ' + token
    data = None if body is None else json.dumps(body).encode()
    with urllib.request.urlopen(urllib.request.Request(url, data, head, method=method), timeout=30) as r:
        return json.load(r)


def login():
    return call(AUTH + '/v1/accounts:signInWithPassword?key=' + KEY, {
        'email': 'uhbot@spieler.kursheld.invalid', 'password': os.environ['UHBOT_PASSWORD'],
        'returnSecureToken': True})['idToken']


def plain(v):
    if 'mapValue' in v:
        return {k: plain(x) for k, x in v['mapValue'].get('fields', {}).items()}
    if 'arrayValue' in v:
        return [plain(x) for x in v['arrayValue'].get('values', [])]
    if 'integerValue' in v:
        return int(v['integerValue'])
    return next(iter(v.values()))


def typed(v):
    if isinstance(v, dict):
        return {'mapValue': {'fields': {k: typed(x) for k, x in v.items()}}}
    if isinstance(v, int):
        return {'integerValue': str(v)}
    return {'stringValue': v}


def documents(name, token):
    page, found = '', {}
    while True:
        answer = call(f'{DB}/{name}?pageSize=100' + (f'&pageToken={page}' if page else ''), token=token)
        for d in answer.get('documents', []):
            found[d['name'].rsplit('/', 1)[1]] = {k: plain(v) for k, v in d.get('fields', {}).items()}
        page = answer.get('nextPageToken', '')
        if not page:
            return found


def open_cases(ideas, done):
    """Nur wer noch keine Branche oder ein Produkt ohne Zutaten hat."""
    cases = []
    for uid, idea in ideas.items():
        old = done.get(uid, {})
        missing = [{'platz': s, 'name': n} for s, n in zip(SLOTS, idea.get('products', []))
                   if old.get(s, {}).get('name') != n]
        if missing or 'branch' not in old:
            cases.append({'uid': uid, 'idee': str(idea.get('idea', ''))[:300], 'branche': old.get('branch'),
                          'produkte_ohne_zutaten': missing})
    return cases[:20]


def merge(case, old, answer):
    """Baut aus der KI-Antwort den neuen Eintrag. Alles Unerlaubte fällt weg."""
    branch = old.get('branch') or answer.get('branche')
    if branch not in BRANCHES:
        return None
    new = {k: v for k, v in old.items() if k in SLOTS}
    new['branch'] = branch
    for product in case['produkte_ohne_zutaten']:
        pair = answer.get('zutaten', {}).get(product['platz'])
        if (isinstance(pair, list) and len(pair) == 2 and all(g in GOODS for g in pair) and pair[0] != pair[1]):
            new[product['platz']] = {'name': product['name'][:20], 'a': pair[0], 'b': pair[1]}
    new['updatedAt'] = int(time.time() * 1000)
    return new


def main():
    token = login()
    ideas, done = documents('uh_ideas', token), documents('uh_ai', token)
    cases = open_cases(ideas, done)
    if sys.argv[1] == 'holen':
        print(json.dumps({'branchen': BRANCHES, 'waren': GOODS, 'faelle': cases}, ensure_ascii=False, indent=1))
        return
    answers = json.load(open(sys.argv[2], encoding='utf-8'))
    saved = 0
    for case in cases:
        new = merge(case, done.get(case['uid'], {}), answers.get(case['uid'], {}))
        if new:
            try:
                call(f"{DB}/uh_ai/{case['uid']}", {'fields': {k: typed(v) for k, v in new.items()}}, token, 'PATCH')
                saved += 1
            except urllib.error.HTTPError as e:
                print('Nicht gespeichert:', e.code)
    print(f'{saved} von {len(cases)} gespeichert')


if __name__ == '__main__':
    main()
