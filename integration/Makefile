# One entry point for the whole application: Node (javascript/) calls Python (python/).
#
#   make -C integration install           install both languages' dependencies
#   make -C integration build              build both languages
#   make -C integration test               run the JavaScript suite, the Python suite and the integration tests
#   make -C integration serve              start the Python gateway on :8081 (what the Node app calls)
#   make -C integration check              the cross-file consistency audit for both tool-trigger folders
#
# PYTHON selects the interpreter (the Python project pins CPython 3.12.11).
PYTHON ?= python3
# This file lives in integration/, so every path below is anchored to the repository root.
ROOT := $(abspath $(dir $(lastword $(MAKEFILE_LIST)))/..)
GATEWAY_PORT ?= 8081
TT := Tool-Triggering-Synthetic-Data

.PHONY: all install install-js install-py build build-js build-py test test-js test-py test-integration serve check clean

all: build test

install: install-js install-py

install-js:
	cd $(ROOT)/javascript && npm ci --ignore-scripts

install-py:
	$(PYTHON) -m pip install -r $(ROOT)/python/requirements-runtime.txt -r $(ROOT)/python/requirements-dev.txt
	$(PYTHON) -m pip install -e $(ROOT)/python

build: build-js build-py

build-js:
	cd $(ROOT)/javascript && npm run build

# Python has no bundler: building means byte-compiling every package and service.
build-py:
	$(PYTHON) -m compileall -q $(ROOT)/python/packages $(ROOT)/python/services $(ROOT)/python/serve.py

test: test-js test-py test-integration

test-js:
	cd $(ROOT)/javascript && npm test

test-py:
	cd $(ROOT)/python && $(PYTHON) -m pytest

# Starts python/serve.py as a child process and calls it from the JavaScript client.
test-integration:
	PYTHON=$(PYTHON) node --test $(ROOT)/integration/*.test.js

serve:
	$(PYTHON) $(ROOT)/python/serve.py --port $(GATEWAY_PORT)

check:
	node "$(ROOT)/javascript/$(TT)/full_check.js"
	cd $(ROOT)/python && $(PYTHON) "$(TT)/full_check.py"

clean:
	cd $(ROOT) && rm -rf javascript/dist javascript/coverage javascript/.nyc_output python/reports javascript/reports
