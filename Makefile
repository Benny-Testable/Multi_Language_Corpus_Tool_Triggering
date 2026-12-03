# One build and test entry point for both languages.
.PHONY: all build build-java build-ts test test-java test-ts test-integration lint docker clean

all: build

build: build-java build-ts

build-java:
	cd java && mvn -B -DskipTests package

build-ts:
	cd typescript && npm ci && npm run build

test: build test-java test-ts test-integration

test-java:
	cd java && mvn -B verify

test-ts:
	cd typescript && npm test

# TypeScript -> REST -> Java, with both processes running
test-integration:
	cd typescript && npm run test:integration

lint:
	cd typescript && npm run lint
	cd java && mvn -B checkstyle:checkstyle pmd:pmd spotbugs:spotbugs

docker:
	docker compose up

clean:
	cd typescript && rm -rf node_modules dist coverage coverage-nyc reports
	cd java && mvn -B clean
