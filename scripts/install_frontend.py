#!/usr/bin/env python3
import os
import shutil
import subprocess
from pathlib import Path

os.environ["HOME"] = "/home/trip"
os.environ["PATH"] = "/home/trip/.local/n/versions/node/21.6.0/bin:/home/trip/.local/bin:/usr/bin:/bin"

work = Path("/mnt/c/Users/dwd18/Documents/Programming Projects/habit/frontend")
mod = Path("/home/trip/habit-frontend-modules")
mod.mkdir(parents=True, exist_ok=True)

shutil.copy(work / "package.json", mod / "package.json")
shutil.rmtree(mod / "node_modules", ignore_errors=True)
subprocess.check_call(["npm", "install", "--no-fund", "--no-audit"], cwd=mod)

target = work / "node_modules"
if target.is_symlink() or target.exists():
    if target.is_symlink():
        target.unlink()
    else:
        shutil.rmtree(target, ignore_errors=True)

os.symlink(mod / "node_modules", target)
shutil.copy(mod / "package-lock.json", work / "package-lock.json")
print("linked node_modules")
subprocess.check_call(
    ["node", "-e", 'require("esbuild"); console.log("esbuild ok")'],
    cwd=mod,
)
