import re, subprocess, sys
root = sys.argv[1]
files = [f for f in subprocess.run(['git','-C',root,'ls-files','*.ts'],capture_output=True,text=True).stdout.split()
         if not f.startswith('"') and not f.startswith('repos/') and not f.endswith('.d.ts')]
end = re.compile(r'(?<!e\.g)(?<!i\.e)(?<!etc)[.!?](?=\s+[A-Z`(\'"]|\s*$)')
n = 0
for f in files:
    src = open(f'{root}/{f}', encoding='utf-8').read()
    for m in re.finditer(r'/\*\*(.*?)\*/', src, re.S):
        body = [re.sub(r'^\s*\*?\s?', '', l) for l in m.group(1).split('\n')]
        text = '\n'.join(body).strip()
        paras = [p for p in re.split(r'\n\s*\n', text) if p.strip() and not p.strip().startswith('WORKAROUND(') and not p.strip().startswith('@')]
        if not paras: continue
        first = ' '.join(paras[0].split())
        sentences = len(end.findall(first))
        if sentences > 1 or len(paras) > 2:
            n += 1; print(f'{f}:{src.count(chr(10),0,m.start())+1}: {sentences} sentences in its first paragraph, {len(paras)} paragraphs')
print(f'# docs whose first paragraph holds more than one sentence, or with more than two paragraphs (workaround and tag paragraphs aside): {n}')
