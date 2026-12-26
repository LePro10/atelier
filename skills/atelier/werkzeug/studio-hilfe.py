import ast,sys
q=open(sys.argv[1]).read(); w=[x.lower() for x in sys.argv[2:]]
for n in ast.parse(q).body:
    if isinstance(n,ast.FunctionDef) and not n.name.startswith('_') and n.name not in('sag','weich'):
        d=(ast.get_docstring(n) or '').split('\n')[0]
        if not w or n.name in w: print(f"{n.name}({ast.unparse(n.args)})"+(f"  – {d}" if d else ''))
