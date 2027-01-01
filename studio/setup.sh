#!/bin/sh
# Downloads the free voice and the listening check. Then, in this folder:
#   python3 make.py <episode> narrate | stills | video
set -e
pip install --break-system-packages -q kokoro-onnx soundfile sherpa-onnx playwright
mkdir -p /home/claude/freevoice && cd /home/claude/freevoice
V=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
M=sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8
[ -f kokoro-v1.0.onnx ] || curl -sSfLO $V/kokoro-v1.0.onnx
[ -f voices-v1.0.bin ] || curl -sSfLO $V/voices-v1.0.bin
[ -d $M ] || { curl -sSfL -o m.tar.bz2 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/$M.tar.bz2; tar xjf m.tar.bz2; rm m.tar.bz2; }
