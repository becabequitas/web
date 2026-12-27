# siluetas de lo que tapa a la gente: capa=A (coches de este lado) o B (A + coches junto a la acera). uso: python3 oculta.py w=1700 capa=A o=...
s=open('escena.py').read(); i=s.index('# ================= edificio principal'); a=s.index('def aparca'); b=s.index('# árboles y farolas'); c=s.index('# ================= cámara =')
cars=s[a:b].replace("    if TEMA=='nochevieja'","    if (A['capa']=='A' and y>-10) or y>0: return\n    if TEMA=='nochevieja'")
j=s.index("mats_s=("); k=s.index("\n",j)
exec(compile(s[:i]+cars+s[j:k]+"\nobs=g.build(mats,mats_s)\n"+s[c:].replace("quad('pu'","quad('pu'"),'oculta','exec'))
