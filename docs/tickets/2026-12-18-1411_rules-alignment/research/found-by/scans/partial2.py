import subprocess, re, sys
root=sys.argv[1]
files=subprocess.run(['git','-C',root,'ls-files','*.ts',':!repos'],capture_output=True,text=True).stdout.split()
pat=re.compile(r'\b(?:Effect|Arr|Option|Stream|Ref|Record|Struct|Result|Match|STM|SynchronizedRef)\.(?:map|flatMap|filter|filterMap|tap|andThen|update|modify|forEach|getAndUpdate|updateAndGet|mapError|tapError|reject|every|some|findFirst|sort|partition|when|match)\(\s*(?:[A-Za-z_][\w.]*\s*,\s*)?((?:Arr|Str|Num|Option|Struct|Record|Order|Predicate|Duration|DateTime|BigDecimal|Result|Effect)\.[a-zA-Z]+)(?:<[^>()]*>)?\(',re.S)
for f in files:
    src=open(f'{root}/{f}').read()
    for m in pat.finditer(src):
        line=src.count('\n',0,m.start())+1
        print(f'{f}:{line}\t{m.group(1)}\t{src[m.start():m.start()+90].replace(chr(10)," ")}')
