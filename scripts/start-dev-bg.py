#!/usr/bin/env python3
"""Long-lived dev server wrapper. Starts `next dev` and keeps it alive
even after the launching shell exits. Detaches via double-fork."""
import os
import sys
import time
import subprocess
import signal

WORK_DIR = "/home/z/my-project"
LOG = "/tmp/dev-server.log"
PID_FILE = "/tmp/dev-server.pid"
PORT = 3000

def already_running():
    if not os.path.exists(PID_FILE):
        return False
    try:
        pid = int(open(PID_FILE).read().strip())
        os.kill(pid, 0)
        return True
    except (ProcessLookupError, ValueError, FileNotFoundError):
        return False

if already_running():
    print("dev server already running")
    sys.exit(0)

# First fork
pid = os.fork()
if pid > 0:
    # parent — wait briefly then exit
    time.sleep(1)
    sys.exit(0)

# decouple from parent
os.setsid()
os.chdir(WORK_DIR)

# Second fork
pid = os.fork()
if pid > 0:
    os._exit(0)

# Redirect stdio
sys.stdout.flush()
sys.stderr.flush()
with open("/dev/null", "rb") as fnull_r:
    os.dup2(fnull_r.fileno(), 0)
with open(LOG, "ab") as fl:
    os.dup2(fl.fileno(), 1)
    os.dup2(fl.fileno(), 2)

# Write env and start
env = dict(os.environ)
env["DATABASE_URL"] = "file:/home/z/my-project/db/custom.db"

proc = subprocess.Popen(
    ["node", "/home/z/my-project/node_modules/.bin/next", "dev", "-p", str(PORT)],
    cwd=WORK_DIR,
    env=env,
    stdout=None, stderr=None,
)

with open(PID_FILE, "w") as f:
    f.write(str(proc.pid))

# Wait for the child to be ready (or die)
for _ in range(60):
    time.sleep(0.5)
    if proc.poll() is not None:
        # process exited
        os.unlink(PID_FILE)
        sys.exit(1)
    # try to connect
    try:
        import urllib.request
        urllib.request.urlopen(f"http://127.0.0.1:{PORT}/", timeout=1)
        print(f"server ready on port {PORT}, pid={proc.pid}")
        sys.exit(0)
    except Exception:
        pass

sys.exit(0)
