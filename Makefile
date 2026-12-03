# One entry point for the whole application (Java order service + Python pricing service).
# Needs: GNU make, JDK 11, Maven, CPython 3.12.11.
PYTHON ?= python3.12
MVN    ?= mvn
VENV   := python/.venv
PY     := $(abspath $(VENV))/bin/python
PYPATH := python/packages/domain/src:python/services/pricing_service/src

.PHONY: build build-java build-python test test-java test-python test-integration run-service run clean

build: build-python build-java

build-python:
	$(PYTHON) -m venv $(VENV)
	$(PY) -m pip install --upgrade "pip==26.2.1"
	cd python && $(PY) -m pip install -r requirements-runtime.txt -r requirements-dev.txt && $(PY) -m pip install -e .

build-java:
	cd java && $(MVN) -B clean package -DskipTests

test: test-java test-python test-integration

test-java:
	cd java && $(MVN) -B package

test-python:
	cd python && $(PY) -m pytest -q

test-integration:
	$(PY) -m pytest -q -p no:cacheprovider integration

run-service:
	PYTHONPATH=$(PYPATH) $(PY) -m pricing_service.server

# Start `make run-service` in another terminal first.
run:
	java -cp java/target/classes com.pramora.testable.app.Main

clean:
	rm -rf java/target $(VENV)
