# Build both projects
.PHONY: all typescript java test clean

all: typescript java

typescript:
	cd typescript && npm ci && npm run build

java:
	cd java && mvn -B verify

test: typescript java
	cd typescript && npm test
	cd java && mvn -B test

clean:
	cd typescript && rm -rf node_modules dist coverage reports
	cd java && mvn clean

lint:
	cd typescript && npm run lint
	cd java && mvn -B checkstyle:checkstyle pmd:pmd spotbugs:spotbugs

docker:
	docker compose up --build
