# Blood 4.0 · Web Beta 3

Run blood check and blood test --engine vm in core with Blood 0.0.30. Build with blood build core --release --opt 3 --lto full --target wasm32-unknown-unknown --emit cdylib -o ../blood4.wasm. Use Clang 18 and wasm-ld. From the repository root run node dsp/embed4.cjs and node dsp/test4.cjs. The C sources and scripts below are retained as 3.0 references only.

# Blood 3.0 web adapter

The C headers come from the public VELORA desktop 1.0.0-beta.1 source. The host supplies stereo PCM at 48 kHz. One instance per AudioWorklet holds the processing state and the 144-frame delay. The dry path uses the same delay. Math imports use JS Math and memcmp compares the custom EQ bytes. No network imports.

From this directory with Zig 0.13.0, set ZIG_LIB to the absolute path to Zig's lib directory. Example in a POSIX shell:

```sh
zig clang -cc1 -triple wasm32-unknown-wasi -emit-obj -O3 -target-feature +bulk-memory -isystem "$ZIG_LIB/include" -isystem "$ZIG_LIB/libc/include/wasm-wasi-musl" -isystem "$ZIG_LIB/libc/include/generic-musl" bridge.c -o bridge.o
zig wasm-ld --no-entry --allow-undefined --export-memory --strip-all bridge.o -o blood3.wasm
node embed.cjs
zig cc -O2 reference.c -o reference
./reference
node compare.cjs
node check.cjs
```

The reference compares four device types and six presets plus a synthetic custom EQ. On Windows x64 the maximum absolute error across 1,290,240 output values was 7.46e-9 or less. This checks the DSP only. It excludes device routing, resampling, browser scheduling and perceived quality.
