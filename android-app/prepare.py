from pathlib import Path
import shutil,hashlib
root=Path(__file__).parent
docs=root.parent/'docs'
web=root/'web'
for p in docs.rglob('*'):
 if p.is_file() and p.name not in ('VL-YourGPT-Android-v1.0.4.apk','SHA256SUMS.txt','release.html','LICENSE.txt'):
  out=web/p.relative_to(docs)
  if not out.exists():
   out.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,out)
files=sorted(p for p in web.rglob('*') if p.is_file() and p.name!='SHA256SUMS.txt')
(web/'SHA256SUMS.txt').write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.relative_to(web).as_posix()+'\n' for p in files))
