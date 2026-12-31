"""Prepare changed files only in a NEW offline directory. No deploy, push or database calls.
Usage: python3 stage_hosted.py HOSTED_CHECKOUT EMPTY_OUTPUT_PATH
Requires GitHub history containing the reviewed main commit and the matching hosted checkout.
"""
from pathlib import Path
import re
import subprocess
import sys
import tempfile

mirror = Path(__file__).resolve().parents[2]
repo = mirror.parents[1]
host, dest = (Path(arg).resolve() for arg in sys.argv[1:])
base = '478d8c6b0e452f8477c4ab718889ad4b7d9dd59b'
if subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=host, text=True).strip() != 'e4cc9086bacce86b8104b502bc9100b947a42b05':
    raise SystemExit('Recheck the hosted changes against the new server revision first.')
if subprocess.check_output(['git', 'status', '--porcelain'], cwd=host) or host in dest.parents or repo in dest.parents:
    raise SystemExit('Use a clean checkout and a separate output directory.')
files = {}
def once(text, target, value):
    if text.count(target) != 1:
        raise ValueError('Unexpected anchor: ' + target)
    return text.replace(target, value)

def section(text, start, end):
    a = text.index(start)
    return text[a:text.index(end, a)]

route = 'app/api/management/[...path]/route.ts'
old = (host / route).read_text()
new = (mirror / route).read_text()
old = next(line for line in new.splitlines() if 'import { applyLawyerMemoNotes' in line) + '\n' + old
anchor = '    if (action === "memo-revision") return managementJson(await readMemoRevision(url));'
old = once(old, anchor, anchor + '\n    if (action === "memo-lawyer-notes") return managementJson(await readLawyerMemoNotes(url));')
voice = section(new, '    if (action === "memo-lawyer-notes-transcribe")', '    const data = await readJsonObject')
old = once(old, '    const action = actionPath(request), data = await readJsonObject', '    const action = actionPath(request);\n' + voice + '    const data = await readJsonObject')
old = once(old, 'action === "memo-revision" ? 500_000 :', 'action === "memo-revision" ? 500_000 : action === "memo-lawyer-notes" ? 250_000 :')
apply = section(new, '    if (action === "memo-lawyer-notes") {', '    if (action === "gmail")')
anchor = '    if (action === "memo-trash") return managementJson(await memoTrashAction(data, manager));'
files[route] = once(old, anchor, apply + anchor)
auth = 'lib/management-auth.ts'
old = (host / auth).read_text()
old = once(old, '"memos", "memo-revision", "bookings"', '"memos", "memo-revision", "memo-lawyer-notes", "bookings"')
files[auth] = once(old, '"logout", "memo-revision", "memo-review"', '"logout", "memo-revision", "memo-lawyer-notes", "memo-lawyer-notes-transcribe", "memo-review"')
schema = 'db/schema.ts'
files[schema] = (host / schema).read_text() + '\n' + section((mirror / schema).read_text(), 'export const managementMemoLawyerNotes', 'export const managementVault')
for name in ['lib/management-lawyer-memo-notes.ts','drizzle/0017_lawyer_memo_notes.sql']:
    if (host / name).exists():
        raise ValueError('Already present: ' + name)
    files[name] = (mirror / name).read_text()
if list((host / 'drizzle').glob('0017*')):
    raise ValueError('Migration number already used.')
# Preserve hosted-only assets, controls and revision routes. Refuse conflicts.
for asset in ['admin.js','admin.css']:
    name = 'public/management/' + asset
    with tempfile.TemporaryDirectory() as tmp:
        previous = Path(tmp) / asset
        previous.write_bytes(subprocess.check_output(['git','show',base+':sabeq-admin-preview/'+asset],cwd=repo))
        files[name] = subprocess.check_output(['git','merge-file','-p',host/name,previous,repo/'sabeq-admin-preview'/asset],text=True)
index = 'public/management/index.html'
html = (host/index).read_text()
for asset in ['admin.js','admin.css']:
    html = once(html, re.search(re.escape(asset)+'[?]v=[^"]+',html)[0], asset+'?v=20270101-lawyer-notes2')
files[index] = html
dest.mkdir(exist_ok=False)
for rel, text in files.items():
    path = dest / rel
    path.parent.mkdir(exist_ok=True,parents=True)
    path.write_text(text)
