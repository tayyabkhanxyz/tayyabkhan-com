#!/bin/sh
# Stamp every local file link (css, js, pictures, video) with that file's own hash.
# The worker lets browsers keep stamped files for good, so run this after changing
# ANY file in assets/, or people who have been here before keep the old one.
cd "$(dirname "$0")"
python3 - <<'PY'
import glob, hashlib, os, re

seen = {}
def mark(path):
    if path not in seen:
        seen[path] = hashlib.md5(open(path, 'rb').read()).hexdigest()[:8] if os.path.isfile(path) else None
    return seen[path]

# /assets/... written in a page, a script or a stylesheet. not the full https://tayyabkhan.com/ ones
LINK = re.compile(r'(?<![\w.])/(assets/[\w./-]+\.(?:css|json|js|mp4|webp|jpg|png|svg))(?![\w])(?:\?v=[a-f0-9]+)?')
MEDIA = re.compile(r'(?<![\w.])/(assets/[\w./-]+\.(?:json|mp4|webp|jpg|png|svg))(?![\w])(?:\?v=[a-f0-9]+)?')
NEAR = re.compile(r'(url\("?)\.\./(img/[\w./-]+\.(?:webp|jpg|png|svg))(?:\?v=[a-f0-9]+)?')

missing = []
def put(m):
    h = mark(m[1])
    if not h: missing.append(m[1]); return m[0]
    return '/%s?v=%s' % (m[1], h)
def near(m):
    h = mark('assets/' + m[2])
    return '%s../%s?v=%s' % (m[1], m[2], h) if h else m[0]
def write(f, new):
    if new != open(f).read(): open(f, 'w').write(new)

# scripts and the stylesheet first: their own hash depends on what is written in them
for f in sorted(glob.glob('assets/js/*.js')): write(f, MEDIA.sub(put, open(f).read()))
write('assets/css/site.css', NEAR.sub(near, open('assets/css/site.css').read()))
for f in ['index.html', '404.html', 'edit.html'] + sorted(glob.glob('*/index.html')) + sorted(glob.glob('*/*/index.html')):
    write(f, LINK.sub(put, open(f).read()))
print('stamped', len([v for v in seen.values() if v]), 'files')
if missing: print('MISSING:', *sorted(set(missing)))
PY
