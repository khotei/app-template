import re, subprocess, sys
root, mode = sys.argv[1], sys.argv[2]
files = [f for f in subprocess.run(['git','-C',root,'ls-files','*.ts'],capture_output=True,text=True).stdout.split()
         if not f.startswith('"') and not f.startswith('repos/') and not f.endswith('.d.ts')]
if mode == 'role':
    sup = [f for f in files if re.search(r'\.test-(fixture|util|fake|layer)\.ts$', f)]
    tagged = untagged = 0
    role = re.compile(r'\b(mock|fake|fixture|util|helper|double|stub|recorder|spy)\b', re.I)
    for f in sup:
        lines = open(f'{root}/{f}', encoding='utf-8').read().split('\n')
        for i, l in enumerate(lines):
            if not re.match(r'\s*export\b', l): continue
            j = i - 1
            if j < 0 or not lines[j].strip().endswith('*/'): continue
            k = j
            while k >= 0 and '/**' not in lines[k]: k -= 1
            doc = ' '.join(lines[k:j+1])
            if role.search(doc): tagged += 1
            else:
                untagged += 1; print(f'{f}:{i+1}: {l.strip()[:70]}')
    print(f'# {len(sup)} files; docs naming a role: {tagged}; naming none: {untagged}')
else:
    n = 0
    for f in files:
        lines = open(f'{root}/{f}', encoding='utf-8').read().split('\n')
        i = 0
        while i < len(lines):
            if re.match(r'\s*//(?!/)', lines[i]):
                j = i
                while j + 1 < len(lines) and re.match(r'\s*//(?!/)', lines[j+1]): j += 1
                first = lines[i].strip()
                if j > i and not re.match(r'//\s*(biome-ignore|@ts-|eslint)', first):
                    n += 1; print(f'{f}:{i+1}: {j-i+1} lines: {first[:60]}')
                i = j + 1
            else: i += 1
    print(f'# runs of two or more // lines (no directive, no workaround marker): {n}')
