# One entry point for the whole application: Node (javascript/) calls Python (python/).
#
#   make install            install both languages' dependencies
#   make build              build both languages
#   make test               run the JavaScript suite, the Python suite and the integration tests
#   make serve              start the Python gateway on :8081 (what the Node app calls)
#   make check              the cross-file consistency audit for both tool-trigger folders
#
# PYTHON selects the interpreter (the Python project pins CPython 3.12.11).
PYTHON ?= python3
GATEWAY_PORT ?= 8081
TT := Tool-Triggering-Synthetic-Data

.PHONY: all install install-js install-py build build-js build-py test test-js test-py test-integration serve check clean

all: build test

install: install-js install-py

install-js:
	cd javascript && npm ci --ignore-scripts

install-py:
	$(PYTHON) -m pip install -r python/requirements-runtime.txt -r python/requirements-dev.txt
	$(PYTHON) -m pip install -e python

build: build-js build-py

build-js:
	cd javascript && npm run build

# Python has no bundler: building means byte-compiling every package and service.
build-py:
	$(PYTHON) -m compileall -q python/packages python/services python/serve.py

test: test-js test-py test-integration

test-js:
	cd javascript && npm test

test-py:
	cd python && $(PYTHON) -m pytest

# Starts python/serve.py as a child process and calls it from the JavaScript client.
test-integration:
	PYTHON=$(PYTHON) node --test integration/*.test.js

serve:
	$(PYTHON) python/serve.py --port $(GATEWAY_PORT)

check:
	node "javascript/$(TT)/full_check.js"
	cd python && $(PYTHON) "$(TT)/full_check.py"

clean:
	rm -rf javascript/dist javascript/coverage javascript/.nyc_output python/reports javascript/reports
