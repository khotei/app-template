import subprocess, re, sys, os
root=sys.argv[1]
files=subprocess.run(['git','-C',root,'ls-files','*.ts','*.tsx',':!repos'],capture_output=True,text=True).stdout.split()
keys={}
for f in files:
    src=open(f'{root}/{f}').read()
    for m in re.finditer(r"\)\(\s*'(@[^']+)'",src):
        key=m.group(1); line=src.count('\n',0,m.start())+1
        keys.setdefault(key,[]).append(f'{f}:{line}')
        parts=key.split('/')
        folder='/'.join(parts[1:-1]); name=parts[-1]
        want=os.path.dirname(f)
        if folder!=want: print(f'PATH\t{f}:{line}\t{key}\t(file folder {want})')
for k,v in keys.items():
    if len(v)>1: print('DUP',k,v)
print('total keys',sum(len(v) for v in keys.values()))
