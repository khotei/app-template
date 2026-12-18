import subprocess, re, sys
root=sys.argv[1]
files=subprocess.run(['git','-C',root,'ls-files','*.ts','*.tsx',':!repos'],capture_output=True,text=True).stdout.split()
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
for f in files:
    src=open(f'{root}/{f}').read()
    # static arrow fields: static [readonly] name [: T] = [<...>](params) [: R] => body
    for m in re.finditer(r'\bstatic\s+(?:readonly\s+)?(\w+)\s*(?::[^=\n]+)?=\s*(?:<[^>()]*>)?\s*\(',src):
        p=m.end()-1; q=close(src,p,'(',')')
        mm=re.match(r'\s*(?::\s*[^=]*?)?\s*=>',src[q+1:q+300])
        if not mm: continue
        b=q+1+mm.end()
        # body extent: until the next line starting at class-member indentation with 'static' or '}' at col<=2
        nxt=re.search(r'\n\s{0,2}(static|\}|/\*\*|private|readonly|[a-z]\w*\()',src[b:])
        body=src[b:b+nxt.start()] if nxt else src[b:b+2000]
        if re.search(r'\bthis\b',body):
            print(f'{f}:{src.count(chr(10),0,m.start())+1}\tarrow\t{m.group(1)}')
    # static methods: static name(...) {  /  static *name
    for m in re.finditer(r'\bstatic\s+(?:async\s+)?\*?\s*(\w+)\s*(?:<[^>]*>)?\(',src):
        p=m.end()-1; q=close(src,p,'(',')')
        rest=src[q+1:q+200]
        mm=re.match(r'\s*(?::[^{=]*)?\{',rest)
        if not mm: continue
        b=q+1+mm.end()-1; e=close(src,b,'{','}')
        if re.search(r'\bthis\b',src[b:e]):
            print(f'{f}:{src.count(chr(10),0,m.start())+1}\tmethod\t{m.group(1)}')
