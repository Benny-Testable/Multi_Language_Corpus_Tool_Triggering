#!/usr/bin/env bash
# Platform-internal compliance/analysis tool -- runs inside the wb-cpu-worker.
# Exit 4 = not installed (the platform provides this tool at runtime).
echo "[${0##*/}] This tool is run by the platform's internal analyzer; it is not runnable locally."
exit 4
