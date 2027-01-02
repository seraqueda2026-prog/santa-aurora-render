"""Builds every model and writes the manifest read by the engine.  python build_all.py"""
import glob, json, os, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__))
for s in ('characters.py', 'props.py'):
    if os.path.exists(os.path.join(here, s)):
        subprocess.run([sys.executable, os.path.join(here, s)], check=True)
out = os.path.join(here, '..', 'motor', 'assets', 'models')
names = sorted(os.path.basename(p)[:-4] for p in glob.glob(os.path.join(out, '*.glb')))
json.dump(names, open(os.path.join(out, 'manifest.json'), 'w'))
print(len(names), 'models,', sum(os.path.getsize(os.path.join(out, n + '.glb')) for n in names) // 1024, 'KiB')
