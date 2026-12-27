# silueta exacta del buzón, con la cámara de escena.py. uso: python3 sil.py w=3900 b=...
import re
s=open('escena.py').read()
i=s.index('mats=make('); j=s.index('# ================= edificio principal'); k=s.index('# ================= luz ='); c=s.index('# ================= cámara =')
cod=s[:j]+"mats_s=()\nimport buzon as BZ; BZ.materiales(mats); BZ.buzon(g,NAV)\nobs=g.build(mats,mats_s)\n"+s[c:]
exec(compile(cod,'sil','exec'))
