import subprocess, re, sys
root = sys.argv[1]
files = subprocess.run(['git','-C',root,'ls-files','*.ts','*.tsx',':!repos'],capture_output=True,text=True).stdout.split()
def close(src, i):
    # i at '(' ; return index of matching ')'
    depth=0; j=i; n=len(src); s=None
    while j<n:
        c=src[j]
        if s:
            if c=='\\': j+=2; continue
            if c==s: s=None
        elif c in '\'"`': s=c
        elif c=='(' : depth+=1
        elif c==')':
            depth-=1
            if depth==0: return j
        j+=1
    return -1
rows=[]
for f in files:
    src=open(f'{root}/{f}').read()
    for m in re.finditer(r'Effect\.forEach\(', src):
        o=m.end()-1; c=close(src,o)
        inner=src[o:c+1]
        line=src.count('\n',0,m.start())+1
        ls=src.rfind('\n',0,m.start())+1
        before=src[ls:m.start()]
        disc='discard: true' in inner
        after=src[c+1:c+40]
        if re.fullmatch(r'\s*yield\* ',before) and not re.match(r'\s*\.pipe',after):
            ctx='statement'
        else:
            ctx='other:'+before.strip()[-40:]+' …'+after.strip()[:20].replace('\n',' ')
        rows.append((f,line,disc,ctx))
for r in rows: print(f'{r[0]}:{r[1]}\tdiscard={r[2]}\t{r[3]}')
