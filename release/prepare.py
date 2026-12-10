#!/usr/bin/env python3
"""Prepare the verified R57 Android project with an explicitly requested runtime."""
import hashlib, json, pathlib, re, shutil, sys, zipfile
from pathlib import Path
root=Path(sys.argv[1]).resolve()
request=json.loads(Path("release/build-request.json").read_text())
version=request["versionCode"]
assert type(version) is int and 75<=version<=2100000000
assert request["versionName"]==f"1.0.{version}"
assert request["package"]=="com.uysalayhan.kristalkralligi"
assert request["certificate_sha256"]=="b0e6a0a9db483c2bea1d58a1c144c78fb4014be2b8c355f35218c1d086cda1f8"
def sha(path): return hashlib.sha256(path.read_bytes()).hexdigest()
def extract(archive,dest,prefix=""):
    with zipfile.ZipFile(archive) as z:
        names=z.namelist()
        assert len(names)==len(set(names)) and z.testzip() is None
        for i in z.infolist():
            p=pathlib.PurePosixPath(i.filename)
            assert not p.is_absolute() and ".." not in p.parts and ".git" not in p.parts and "\\" not in i.filename
            assert (i.external_attr>>16)&0o170000 in (0,0o100000,0o040000)
            assert i.filename.startswith(prefix)
            if i.is_dir(): continue
            target=dest.joinpath(*p.parts)
            target.parent.mkdir(parents=True,exist_ok=True)
            target.write_bytes(z.read(i))
            target.chmod(0o755 if i.external_attr>>16&0o111 else 0o644)
frozen=Path("BulmacaPlus-R57-Dondurulmus-Derleme-Kaynagi.zip")
assert sha(frozen)=="7c35df73a7332faf64c254e7d5a137968f18544cf2cd9d33c7ac43a1db1996cb"
runtime=Path("release/runtime.zip")
assert sha(runtime)==request["runtime_sha256"]
assert not root.exists()
root.mkdir(parents=True)
extract(frozen,root)
assets=root/"app/src/main/assets"
assert assets.is_dir()
shutil.rmtree(assets)
extract(runtime,assets.parent,"assets/")
expected={p.relative_to(assets).as_posix():sha(p) for p in assets.rglob("*") if p.is_file()}
assert len(expected)==request["asset_count"] and "index.html" in expected
assert all(not k.lower().endswith((".jks",".keystore",".p12",".pem",".key")) for k in expected)
gradle=root/"app/build.gradle.kts"
s=gradle.read_text()
s,n=re.subn(r"(?m)^(\s*versionCode\s*=\s*)\d+\s*$",lambda m:m[1]+str(version),s)
assert n==1
s,n=re.subn(r'(?m)^(\s*versionName\s*=\s*)"[^"]*"\s*$',lambda m:m[1]+json.dumps(request["versionName"]),s)
assert n==1
gradle.write_text(s)
Path("release/expected-assets.json").write_text(json.dumps(expected,sort_keys=True))
print(f"Prepared {version}: {len(expected)} exact runtime assets")
