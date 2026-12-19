import subprocess, re, sys
root=sys.argv[1]
files=subprocess.run(['git','-C',root,'ls-files','*.ts',':!repos'],capture_output=True,text=True).stdout.split()
def close(src,i,o,c):
    d=0;j=i;s=None
    while j<len(src):
        ch=src[j]
        if s:
            if ch=='\\': j+=2; continue
            if ch==s: s=None
        elif ch in '\'"`': s=ch
        elif ch==o: d+=1
        elif ch==c:
            d-=1
            if d==0: return j
        j+=1
    return -1
tot=0; calls=0; runs=[]
for f in files:
    src=open(f'{root}/{f}').read()
    for m in re.finditer(r'Layer\.mock\(',src):
        p=m.end()-1; q=close(src,p,'(',')')
        body=src[p:q]
        # top-level properties of the object literal: name: (..) => X   or name: () => X
        for pm in re.finditer(r'\n\s+(\w+):\s*(?:\([^)]*\)|\w+)\s*=>\s*',body):
            tot+=1
            rest=body[pm.end():pm.end()+80]
            if re.match(r'(Effect\.(succeed|fail|die|void|succeedNone|succeedSome)\b|Effect\.void)',rest): continue
            line=src.count('\n',0,p+pm.start()+1)+1
            runs.append(f'{f}:{line}\t{pm.group(1)}\t{rest[:60].replace(chr(10)," ")}')
        calls+=1
print('Layer.mock calls',calls,'operations',tot,'running something',len(runs))
for r in runs: print(r)
