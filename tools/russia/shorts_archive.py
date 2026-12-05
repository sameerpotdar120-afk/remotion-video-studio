"""Fetch public-domain / CC archive images from Wikimedia Commons for the Russia Shorts.
Usage: shorts_archive.py KEY "search query" "title substring" [width]
Saves public/russia/shorts/archive/KEY.jpg and records licence, author and page in SOURCES.json.
Refuses anything that is not Public domain, CC0, PDM or CC BY / CC BY-SA (credited)."""
import json, re, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / 'public/russia/shorts/archive'
UA = {'User-Agent': 'archive-fetch/1.0 (research script)'}
OK = re.compile(r'^(public domain|pd|cc0|no restrictions|cc by(-sa)? [0-9.]+)', re.I)

def get(u, raw=False):
    for k in range(6):
        try:
            r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=120).read()
            return r if raw else json.loads(r)
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            time.sleep(10 * (k + 1))
    raise SystemExit('rate limited')

def api(**kw):
    kw.update(format='json')
    return get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(kw))

key, q, sub = sys.argv[1:4]
width = 1920   # Wikimedia serves thumbnails only at standard widths (1920 is enough for the 1080-wide design frame)
r = api(action='query', generator='search', gsrsearch=q, gsrnamespace=6, gsrlimit=20, prop='imageinfo',
        iiprop='url|size|extmetadata', iiurlwidth=width, iiextmetadatafilter='LicenseShortName|Artist|DateTimeOriginal|ObjectName')
pages = sorted(r.get('query', {}).get('pages', {}).values(), key=lambda p: p.get('index', 0))
hit = next((p for p in pages if sub.lower() in p['title'].lower()), None)
if not hit: raise SystemExit(f'{key}: no title containing {sub!r}')
ii = hit['imageinfo'][0]; m = ii.get('extmetadata', {})
val = lambda k: re.sub('<[^>]+>', '', m.get(k, {}).get('value', '') or '').strip()
lic = val('LicenseShortName')
if not OK.match(lic): raise SystemExit(f'{key}: licence {lic!r} not allowed ({hit["title"]})')
url = ii.get('thumburl') or ii['url']
if ii['width'] <= width:   # the original host drops us; take the biggest standard thumbnail below the original size
    w2 = max([x for x in (250, 330, 500, 960, 1280) if x < ii['width']] or [250])
    r2 = api(action='query', titles=hit['title'], prop='imageinfo', iiprop='url', iiurlwidth=w2)
    url = next(iter(r2['query']['pages'].values()))['imageinfo'][0]['thumburl']
import subprocess
tmp0 = OUT / f'{key}.dl'
OUT.mkdir(parents=True, exist_ok=True)
subprocess.run(['curl', '-sS', '-L', '-A', UA['User-Agent'], '--retry', '5', '--retry-delay', '12', '--retry-all-errors', '-o', str(tmp0), url], check=True)
data = tmp0.read_bytes(); tmp0.unlink()
OUT.mkdir(parents=True, exist_ok=True)
tmp = OUT / f'{key}.src'
tmp.write_bytes(data)
import subprocess
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-frames:v', '1', '-q:v', '2', str(OUT / f'{key}.jpg')], check=True)
tmp.unlink()
src = OUT / 'SOURCES.json'
db = json.loads(src.read_text()) if src.exists() else {}
db[key] = {'title': hit['title'], 'page': ii['descriptionurl'], 'licence': lic, 'author': val('Artist')[:200], 'date': val('DateTimeOriginal')[:60], 'size': [ii['width'], ii['height']]}
src.write_text(json.dumps(db, ensure_ascii=False, indent=1))
print(key, lic, ii['width'], 'x', ii['height'], hit['title'])
time.sleep(8)
