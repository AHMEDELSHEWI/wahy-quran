import json,os,glob,sys
M='/home/claude/s2/musahhih/data/'; IK={'ar-tafsir-ibn-kathir':'ik-idx','ar-tafsir-al-baghawi':'baghawi-idx','ar-tafseer-al-qurtubi':'qurtubi-idx','ar-tafsir-al-wasit':'wasit-idx','adwa-al-bayan':'adwa-idx','tafsir-ibn-al-jawzi':'zad-idx','ar-tafsir-al-tabari':'tabari-idx','tafsir-ibn-al-qayyim':'ibnqayyim-idx'}
D=json.load(open('/home/claude/s2/musahhih/data/'+'ik-idx.json')) if os.path.exists(M+'ik-idx.json') else None
for f in sorted(glob.glob(os.path.expanduser(sys.argv[1] if len(sys.argv)>1 else '~/lab/out/s2/c*/cut-*.json'))):
  k=os.path.basename(f)[4:-5]; R=json.load(open(f)); n=dict(cont=0); out=[]
  for q,c in R:
    s,a,v,l,nv,nl,last=q
    if c.get('none') : continue
    if c.get('whole'): out.append(f'{s}:{a} WHOLE'); continue
    if 'l1' not in c: continue
    gap=(nl-c['l1']-1) if nv==v else (c['last']-c['l1'] if nv else 0)
    tag='' if nv==v else 'V'
    if gap>=2: out.append(f"{s}:{a}-{c['t']} l{l}:{c['l0']}-{c['l1']} gap{tag}{gap} {'last' if last else ''} h{c['h']}")
  print(k,len(R)); print('   '+' | '.join(out))
