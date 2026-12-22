ARCHES := x86 arm
# overrides to s9pk.mk must precede the include statement
include node_modules/@start9labs/start-sdk/s9pk.mk

# The SDK calls ingredients for every architecture that needs packing.
.PHONY: prepare-ezbookkeeping
ingredients: prepare-ezbookkeeping
prepare-ezbookkeeping:
	python3 -I -B prepare.py
