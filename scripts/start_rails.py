#!/usr/bin/env python3
import os
from pathlib import Path

os.environ["HOME"] = "/home/trip"
os.environ["PATH"] = "/home/trip/.rbenv/shims:/home/trip/.rbenv/bin:/usr/lib/postgresql/12/bin:/usr/bin:/bin"

work = Path("/mnt/c/Users/dwd18/Documents/Programming Projects/habit/backend")
os.chdir(work)
os.execvp("bundle", ["bundle", "exec", "rails", "server", "-b", "0.0.0.0", "-p", "3000"])
