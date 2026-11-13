#!/usr/bin/env python3
import os
import subprocess
from pathlib import Path

os.environ["HOME"] = "/home/trip"
os.environ["PATH"] = "/home/trip/.local/n/versions/node/21.6.0/bin:/home/trip/.local/bin:/usr/bin:/bin"

work = Path("/mnt/c/Users/dwd18/Documents/Programming Projects/habit/frontend")
subprocess.check_call(["npm", "test", "--", "--watchAll=false"], cwd=work)
