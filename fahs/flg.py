import json,os,collections,sys
F=[];E={}
for b in 'b0 b1 b2'.split():
  F+=json.load(open(os.path.expanduser(f'~/lab/keep-s2/{b}/flags.json'))); E.update(json.load(open(os.path.expanduser(f'~/lab/keep-s2/{b}/ends.json'))))
far=[x for x in F if x[0]=='far']
# ['far',k,stem,s,a,l,l2,own,bl,best,sure,j]
G=collections.defaultdict(list)
for x in far: G[x[1]].append(x)
if __name__=='__main__':
  for k,v in G.items():
    strong=[x for x in v if x[9]>=0.6 and x[7]<0.2]
    d=collections.Counter(min(9,max(-9,x[8]-(x[5] if x[8]<x[5] else x[6]))) for x in strong)
    print(k,'far',len(v),'strong',len(strong),dict(sorted(d.items())))
