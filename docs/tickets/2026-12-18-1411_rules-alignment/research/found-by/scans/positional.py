import re, subprocess, sys
root = sys.argv[1]
files = subprocess.run(['git','-C',root,'ls-files','*.ts'],capture_output=True,text=True).stdout.split()
def is_test(p):
    return ('__tests__/' in p or '__e2e__/' in p or p.endswith('.test.ts') or p.endswith('.e2e.ts')
            or p.startswith('apps/e2e/') or '/testing/' in p or p.startswith('repos/') or '.test-' in p or p.endswith('.d.ts'))
hdr = re.compile(r'(?:function\s*\w*\s*(?:<[^>]*>)?\s*|=\s*(?:<[^>]*>)?\s*|\b\w+\s*(?:<[^>]*>)?\s*|:\s*)\(')
def split_top(s):
    out, depth, cur = [], 0, ''
    for ch in s:
        if ch in '<([{': depth += 1
        if ch in '>)]}': depth -= 1
        if ch == ',' and depth == 0: out.append(cur); cur = ''
        else: cur += ch
    if cur.strip(): out.append(cur)
    return out
for f in files:
    if f.startswith("\"") or is_test(f): continue
    src = open(f'{root}/{f}', encoding='utf-8').read()
    for m in re.finditer(r'\(', src):
        i = m.end(); depth = 1; j = i
        while j < len(src) and depth:
            if src[j] == '(': depth += 1
            elif src[j] == ')': depth -= 1
            j += 1
        inner = src[i:j-1]
        after = src[j:j+200]
        if not re.match(r'\s*(:\s*[^\n{]*?)?\s*(=>|\{)', after): continue
        params = split_top(inner)
        typed = []
        ok = True
        for p in params:
            p = p.strip()
            mm = re.match(r'^(\.\.\.)?(\w+)\??\s*:\s*(.+)$', p, re.S)
            if not mm: ok = False; break
            typed.append((bool(mm.group(1)), mm.group(2), re.sub(r'\s+',' ',mm.group(3).strip())))
        if not ok or len(typed) < 2: continue
        types = []
        for rest, name, t in typed:
            if rest:
                r = re.match(r'^(?:ReadonlyArray|Array)<(.+)>$', t) or re.match(r'^(?:readonly )?(.+)\[\]$', t)
                t = r.group(1) if r else t
            types.append(t)
        dup = {t for t in types if types.count(t) > 1}
        if dup:
            line = src.count('\n', 0, m.start()) + 1
            print(f'{f}:{line}: ' + ', '.join(('...' if r else '') + f'{n}: {t}' for r, n, t in typed))
