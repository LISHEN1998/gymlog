// expo-modules-jsi 58.0.24 在 Xcode 26.2+ (Swift 6.2.3) 下编译报错：
//   JavaScriptObject.swift:946:36: error: sending 'slot' risks causing data races
// 上游 issue：https://github.com/expo/expo/issues/52754
// 把 buffer 地址以 UInt 传进 @JavaScriptActor 闭包，避免捕获非 Sendable 指针。
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const pkgDir = dirname(require.resolve('expo-modules-jsi/package.json'));
const file = join(pkgDir, 'apple/Sources/ExpoModulesJSI/Runtime/Values/JavaScriptObject.swift');

const before = `  try withUnsafeTemporaryAllocation(of: facebook.jsi.Value.self, capacity: 1) { buffer in
    // The isolated closure below runs synchronously on this thread.
    nonisolated(unsafe) let slot = buffer.baseAddress!
    expo.emplaceUndefined(slot)`;

const after = `  try withUnsafeTemporaryAllocation(of: facebook.jsi.Value.self, capacity: 1) { buffer in
    let slot = buffer.baseAddress!
    // Pass the address as a plain integer so the isolated closure doesn't capture a non-Sendable pointer.
    // The isolated closure below runs synchronously on this thread.
    let slotAddress = UInt(bitPattern: slot)
    expo.emplaceUndefined(slot)`;

const callBefore = `      try JavaScriptActor.assumeIsolated {
        try encode(JavaScriptValue.Slot(slot), runtime)
      }`;
const callAfter = `      try JavaScriptActor.assumeIsolated {
        let slot = UnsafeMutablePointer<facebook.jsi.Value>(bitPattern: slotAddress)!
        try encode(JavaScriptValue.Slot(slot), runtime)
      }`;

const src = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
if (src.includes('slotAddress')) {
  console.log('expo-modules-jsi already patched');
} else {
  if (!src.includes(before) || !src.includes(callBefore)) {
    console.error('patch anchor not found in', file);
    process.exit(1);
  }
  writeFileSync(file, src.replace(before, () => after).replace(callBefore, () => callAfter));
  console.log('patched expo-modules-jsi');
}
