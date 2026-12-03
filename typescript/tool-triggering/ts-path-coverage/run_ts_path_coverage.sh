#!/usr/bin/env bash
# Platform-internal tool -- runs inside the wb-cpu-worker, not from the repo.
# Exit 4 = not installed (the platform provides this tool at runtime).
echo "[${0##*/}] This tool is bundled inside the platform worker; it is not runnable locally."
exit 4
