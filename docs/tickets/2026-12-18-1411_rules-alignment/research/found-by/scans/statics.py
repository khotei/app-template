import subprocess, re, sys
root=sys.argv[1]
files=subprocess.run(['git','-C',root,'ls-files','*.ts','*.tsx',':!repos'],capture_output=True,text=True).stdout.split()
srcs={f:open(f'{root}/{f}').read() for f in files}
scalar=re.compile(r"^\s*(?:private\s+)?static readonly ([a-z]\w*)\s*(?::[^=]+)?=\s*(-?[\d_.]+n?\b|'[^']*'|\"[^\"]*\"|`[^`$]*`|/.+/[a-z]*$|true\b|false\b|Duration\.\w+\(|Schedule\.\w+\()",re.M)
for f,src in srcs.items():
    for m in scalar.finditer(src):
        name=m.group(1)
        # class that holds it: nearest preceding 'class X'
        cls=re.findall(r'\bclass (\w+)', src[:m.start()])
        if not cls: continue
        cls=cls[-1]
        ref=f'{cls}.{name}'
        line=src.count('\n',0,m.start())+1
        if 'private' in src[m.start():m.end()].split('static')[0]: pass
        readers=[]
        for g,s2 in srcs.items():
            for mm in re.finditer(re.escape(ref)+r'\b',s2):
                l2=s2.count('\n',0,mm.start())+1
                if g==f:
                    # inside same class? find the class enclosing this ref
                    c2=re.findall(r'\bclass (\w+)', s2[:mm.start()])
                    # crude: top-level fn after class end not detected; mark same-file
                    readers.append(f'same-file:{l2}:{c2[-1] if c2 else "-"}')
                else:
                    tag='test' if re.search(r'__tests__|__e2e__|\.test\.|\.e2e\.|apps/e2e',g) else 'other'
                    readers.append(f'{tag}:{g}:{l2}')
        outside=[r for r in readers if r.startswith('other:') or (r.startswith('same-file') and not r.endswith(':'+cls))]
        print(f"{'OUTSIDE' if outside else 'inside '}\t{f}:{line}\t{ref}\t{'; '.join(outside)[:200]}")
