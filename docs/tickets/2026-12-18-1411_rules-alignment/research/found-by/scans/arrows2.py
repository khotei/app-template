import subprocess, re, sys
root=sys.argv[1]
files=subprocess.run(['git','-C',root,'ls-files','*.ts',':!repos'],capture_output=True,text=True).stdout.split()
def close(src,i,o='(',c=')'):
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
decl=re.compile(r'(?:\b(?:const|let)\s+|\bstatic\s+(?:readonly\s+)?|\bprivate\s+static\s+(?:readonly\s+)?)([A-Za-z_]\w*)\s*(?::[^=\n]+)?=\s*(?:<[^>()]*>)?\s*(?=\()')
for f in files:
    src=open(f'{root}/{f}').read()
    for m in decl.finditer(src):
        p=m.end(); q=close(src,p)
        if q<0: continue
        rest=src[q+1:q+400]
        mm=re.match(r'\s*(?::\s*[^=]*?)?\s*=>\s*',rest)
        if not mm: continue
        body=rest[mm.end():].lstrip()
        first=body[:70].replace('\n',' ')
        # Effect-returning heuristics
        if re.match(r'(Effect|Stream|Layer|Schedule)\.',body):
            kind=body.split('(')[0].split('.')[0]+'.'+re.match(r'\w+\.(\w+)',body).group(1)
        elif re.match(r'[a-z]\w*(\.\w+)*\(.*?\)\s*\.pipe\(',body,re.S) or re.match(r'[a-z]\w*\s*\n?\s*\.\w+\(',body):
            kind='call/pipe'
        elif re.match(r"[A-Z]\w*\.\w+",body) and not re.match(r"(Arr|Str|Option|Struct|Layer|Stream|Match|Num|Record|Predicate|Order|DateTime|Duration|BigDecimal|Equivalence|Data|Schedule|Hex|Redacted|UndefinedOr|Filter|Result|Context|Config|Encoding|Cause|HashMap|Chunk)\.",body):
            kind="Ns-call"
        elif re.match(r"pipe\(",body):
            kind='pipe('
        else:
            continue
        line=src.count('\n',0,m.start())+1
        print(f'{f}:{line}\t{m.group(1)}\t{kind}\t{first}')
