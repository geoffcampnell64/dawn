import json,math,collections,statistics
d=json.load(open('../source_documents/technology-map.json'));N=d['nodes'];F=d['families']
src=open('sim.py').read(); exec(src[src.index('THEME={}'):src.index("TH=['SEC'")])
gm=lambda r: math.sqrt(r[0]*r[1])
R={t:json.load(open(f'../results_round3b/res2_{t}.json'))['done'] for t in ['fast','base','cons']}
for w in ['2026-40','2041-65','2066-2100','Open']:
  ns=[k for k,n in N.items() if n['window']==w]
  print(w,len(ns),'ref %.1e'%sum(gm(N[k]['ref_hours']) for k in ns),'asi %.1e'%sum(gm(N[k]['asi_hours']) for k in ns),'cost $%.2fT'%(sum(gm(N[k]['ref_hours']) for k in ns)*150/1e12),[sum(1 for k in ns if k in R[t]) for t in R])
for t in ['SEC','AI','ENERGY','MFG','CLIMATE','FOOD','HEALTH','BUILT','SPACE','PHYS']:
  ks=[k for k,n in N.items() if THEME[n['group']]==t]
  ys=sorted(R['base'][k][0] for k in ks if k in R['base'])
  med=ys[len(ks)//2] if len(ys)>len(ks)//2 else None
  lead=collections.Counter(R['base'][k][1] for k in ks if k in R['base']).most_common(3)
  print(t,len(ks),[sum(1 for k in ks if k in R[s]) for s in R],'median', '%.1f'%med if med else '>2040', lead)
for p in 'DHFC':
  print(p, statistics.median(n['asi_hours'][1]/n['ref_hours'][1] for n in N.values() if n['profile']==p))
for t in R:
  print(t,[sum(1 for v in R[t].values() if v[0]<=yr+1-1e-9) for yr in range(2027,2041)])
