#!/usr/bin/env python3
import os
import subprocess

os.environ["HOME"] = "/home/trip"
os.environ["PATH"] = "/usr/lib/postgresql/12/bin:/usr/bin:/bin"

result = subprocess.run(
    ["pg_ctl", "-D", "/home/trip/pgdata", "status"],
    capture_output=True,
    text=True,
)
if result.returncode != 0:
    subprocess.check_call(
        ["pg_ctl", "-D", "/home/trip/pgdata", "-l", "/home/trip/pg.log", "start"]
    )
subprocess.check_call(["pg_isready", "-h", "/tmp"])
