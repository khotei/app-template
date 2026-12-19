import subprocess, re, sys
root=sys.argv[1]
files=subprocess.run(['git','-C',root,'ls-files','*.ts','*.tsx',':!repos'],capture_output=True,text=True).stdout.split()
srcs={f:open(f'{root}/{f}').read() for f in files}
def close(src,i):
    d=0;j=i;s=None
    while j<len(src):
        ch=src[j]
        if s:
            if ch=='\\': j+=2; continue
            if ch==s: s=None
        elif ch in '\'"`': s=ch
        elif ch=='/' and src[j+1:j+2]=='/':
            j=src.find('\n',j); continue
        elif ch=='{': d+=1
        elif ch=='}':
            d-=1
            if d==0: return j
        j+=1
    return len(src)
scalar=re.compile(r"^(export )?const ([a-z]\w*)\s*(?::[^=]+)?=\s*(-?[\d_.]+n?\b|'[^']*'|\"[^\"]*\"|`[^`$]*`|/.+/[a-z]*\s*$|true\b|false\b|Duration\.\w+\()",re.M)
for f,src in srcs.items():
    spans=[]
    for m in re.finditer(r'^(?:export )?(?:abstract )?class (\w+)[^{]*\{',src,re.M):
        b=src.find('{',m.end()-1); spans.append((m.group(1),b,close(src,b)))
    for m in scalar.finditer(src):
        name=m.group(2); line=src.count('\n',0,m.start())+1
        owners=set(); top=0
        for r in re.finditer(r'(?<![\w.])'+name+r'\b',src):
            if r.start()==m.start()+src[m.start():].find(name): continue
            inside=[c for c,a,b in spans if a<r.start()<b]
            if inside: owners.add(inside[0])
            else: top+=1
        other=[g for g,s2 in srcs.items() if g!=f and re.search(r'\bimport\b[^;]*\b'+name+r'\b',s2)]
        prod=[g for g in other if not re.search(r'__tests__|__e2e__|\.test\.|\.e2e\.',g)]
        if len(owners)==1 and top==0 and not prod:
            print(f'ONE-CLASS\t{f}:{line}\t{name}\tread by {list(owners)[0]}' + (f'\t(tests import: {len(other)})' if other else ''))
