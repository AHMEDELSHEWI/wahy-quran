import json,sys
sizes=sys.argv[1].split(','); J=[]
for v in sys.argv[3].split(',') if len(sys.argv)>3 else ['now']:
    for s in sizes:
        for k in sys.argv[2].split(','): J.append({"n":f"{v[0]}{s.split('x')[0]}-{k}","c":f"node saff-lab/book.js {v} {s} {k}"})
print(json.dumps(J))
