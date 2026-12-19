import subprocess, re, sys
root=sys.argv[1]
files=subprocess.run(['git','-C',root,'ls-files','*.ts','*.tsx',':!repos'],capture_output=True,text=True).stdout.split()
built=re.compile(r'^(Pick|Omit|Partial|Required|SetRequired|SetOptional|Readonly|Except)<|&')
for f in files:
    src=open(f'{root}/{f}').read()
    for m in re.finditer(r'^(export )?type ([A-Za-z0-9_]+)(<[^=]*>)? =\s*', src, re.M):
        start=m.end()
        # take the alias body up to the next blank line or next top-level declaration
        body=src[start:start+400]
        body=re.split(r'\n(?=\S)|\n\n', body)[0]
        head=body.strip()
        line=src.count('\n',0,m.start())+1
        wrapped=head.startswith('Types.Simplify<') or head.startswith('Simplify<')
        isbuilt=bool(re.match(r'(Pick|Omit|Partial|Required|SetRequired|SetOptional|Except)<',head)) or (' & ' in head and not head.startswith('Types.Simplify<'))
        if wrapped: print(f'WRAPPED\t{f}:{line}\t{m.group(2)}')
        elif isbuilt: print(f'BUILT-UNWRAPPED\t{f}:{line}\t{m.group(2)}\t{head[:90]!r}')
