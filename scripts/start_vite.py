#!/usr/bin/env python3
import os
from pathlib import Path

os.environ["HOME"] = "/home/trip"
os.environ["PATH"] = "/home/trip/.local/n/versions/node/21.6.0/bin:/home/trip/.local/bin:/usr/bin:/bin"

work = Path("/mnt/c/Users/dwd18/Documents/Programming Projects/habit/frontend")
os.chdir(work)
os.execvp("npm", ["npm", "run", "dev", "--", "--host", "127.0.0.1", "--port", "5173"])
