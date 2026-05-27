.PHONY: install demo run test clean

install:
	npm install

demo:
	npx ts-node src/demo.ts

run:
	npx ts-node src/index.ts full

register:
	npx ts-node src/index.ts register

discover:
	npx ts-node src/index.ts discover

execute:
	npx ts-node src/index.ts execute

sentinel:
	npx ts-node src/index.ts sentinel

clean:
	rm -rf dist node_modules

test:
	@echo "Running demo workflow as test..."
	@npx ts-node src/demo.ts
