"""Hämtar stigar och vatten för Nackareservatet ur Overture Maps med samma läsare som tools/stad/get.py."""
import re,pathlib
s=(pathlib.Path(__file__).parent.parent/'stad'/'get.py').read_text()
s=re.sub(r"(?m)^B=\{.*$","B={'nacka':(18.08,59.25,18.26,59.325)}",s)
s=re.sub(r"(?m)^for th,t in \[.*$","for th,t in [('base','water'),('transportation','segment')]:",s)
exec(s)
