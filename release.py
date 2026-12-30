"""Reproducible source and deployed build fingerprint manifests (not legal ownership proof)."""
import hashlib,json
from pathlib import Path
root=Path(__file__).resolve().parent
dist=root/'docs'
release={"name":"VL YourGPT","version":"1.0.4","releaseDate":"2026-12-30","status":"public GPL v3 release","license":"GPL-3.0-only","repository":"https://github.com/vaibhavlande54/vl-yourgpt","live":"https://vaibhavlande54.github.io/vl-yourgpt/","android":{"file":"VL-YourGPT-Android-v1.0.4.apk","sha256":"5a490bf4dda037cbf8aebb51e81814cfd30d982c39647179b1cf7913c4edacbe","signed":True,"phoneInference":"not tested"},"projectCreatorAndOwner":"Vaibhav Lande","developmentAttribution":"AI-assisted implementation","copyright":"Copyright (c) 2026 Vaibhav Lande for original project material; third-party rights retained.","releaseScope":"On-device AI chat UI, inference integration, deterministic arithmetic, cache management, tests and documentation.","testEvidence":"TEST-EVIDENCE.txt","changelog":"CHANGELOG.txt","fileIntegrity":"SHA256SUMS.txt","tests":{"automatedGroupsPassed":21,"deviceRecommendationChecks":7,"appearanceOptionsBrowserVerified":8,"browserGeneration":"both models executed","offlineCacheOnly":"not verified; test failed due missing cache","physicalAndroid":"not tested","nativeCacheChecksPassed":12},"models":[{"name":"SmolLM2-135M-Instruct","source":"HuggingFaceTB/SmolLM2-135M-Instruct","revision":"12fd25f77366fa6b3b4b768ec3050bf629380bac","quantizedFile":"onnx/model_quantized.onnx","bytes":137147981,"sha256":"ecc1a19eece6494e2963cf74f78ace35916e8d0b803168ddd41db00979f18e39"},{"name":"SmolLM2-360M-Instruct","source":"onnx-community/SmolLM2-360M-Instruct-ONNX","revision":"fe7c7db4c8921c9e3fa1c65cfd296fb3b1b1a8f9","quantizedFile":"onnx/model_quantized.onnx","bytes":363115149,"sha256":"5ee6c8dc6791050d8779687a16c8167643a234e00ea41e06a92e05f88003dbb3"}],"notice":"SHA-256 fingerprints establish file integrity, not registration or exclusive authorship. Third-party model and runtime licenses are separate."}
(dist/'RELEASE.json').write_text(json.dumps(release,indent=2)+'\n')
(root/'RELEASE.json').write_text(json.dumps(release,indent=2)+'\n')
def digest(p):
 h=hashlib.sha256()
 with p.open('rb') as f:
  for block in iter(lambda:f.read(1024*1024),b''):h.update(block)
 return h.hexdigest()
def manifest(paths,base,out):
 out.write_text(''.join(digest(p)+'  '+p.relative_to(base).as_posix()+'\n' for p in sorted(paths)))
manifest([p for p in dist.rglob('*') if p.is_file() and p.name!='SHA256SUMS.txt'],dist,dist/'SHA256SUMS.txt')
exclude={'node_modules','.git','.openai','.model-cache','__pycache__','vendor'}
source=[p for p in root.rglob('*') if p.is_file() and not exclude.intersection(p.relative_to(root).parts) and p.name not in ('SOURCE-SHA256SUMS.txt','SHA256SUMS.txt')]
manifest(source,root,root/'SOURCE-SHA256SUMS.txt')
print('Web manifest entries:',sum(1 for _ in (dist/'SHA256SUMS.txt').open()),'source manifest entries:',len(source))
