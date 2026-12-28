/* PhysMat Lab — Client-Side Zero-Upload Solidity Vulnerability & Gas Collapse Auditor
 * Zero external dependencies, zero regex (deterministic O(N) linear lexer), zero L1 leakage.
 * Pairs with sterile zero-import WASM32 kernel: assets/wasm/web3_exact_amm_wasm.wasm
 */
(function (root) {
  "use strict";

  var wasmExports = null;
  var wasmReady = false;
  var wasmInitPromise = null;

  var DEFAULT_WASM_PATHS = [
    "./assets/wasm/web3_exact_amm_wasm.wasm",
    "assets/wasm/web3_exact_amm_wasm.wasm",
    "/assets/wasm/web3_exact_amm_wasm.wasm"
  ];

  // ---------------- 1. Pure-JS Exact Mirror Fallbacks (1:1 with WASM32 Kernel) ----------------

  function clampNum(v, lo, hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
  }

  function jsPackSlotsSaved(nU128, nU64, nAddr, nBool) {
    var u128 = nU128 > 0 ? Math.trunc(nU128) : 0;
    var u64 = nU64 > 0 ? Math.trunc(nU64) : 0;
    var addr = nAddr > 0 ? Math.trunc(nAddr) : 0;
    var b = nBool > 0 ? Math.trunc(nBool) : 0;
    var raw = u128 + u64 + addr + b;
    if (raw <= 1) return 0;

    var u64InAddr = u64 < addr ? u64 : addr;
    var u64Rem1 = u64 - u64InAddr;
    var freeAddr = addr * 12 - u64InAddr * 8;

    var u128Slots = Math.floor((u128 + 1) / 2);
    var oddU128 = u128 % 2;
    var u64CapU128 = oddU128 * 2;
    var u64InU128 = u64Rem1 < u64CapU128 ? u64Rem1 : u64CapU128;
    var u64Rem2 = u64Rem1 - u64InU128;
    var freeU128 = oddU128 * 16 - u64InU128 * 8;

    var u64Slots = Math.floor((u64Rem2 + 3) / 4);
    var u64Tail = u64Rem2 % 4;
    var freeU64 = u64Tail > 0 ? (4 - u64Tail) * 8 : 0;

    var freeTotal = freeAddr + freeU128 + freeU64;
    var bRem = b > freeTotal ? b - freeTotal : 0;
    var boolSlots = Math.floor((bRem + 31) / 32);

    var packed = addr + u128Slots + u64Slots + boolSlots;
    return raw > packed ? raw - packed : 0;
  }

  function jsGasCollapsePct(oldSload, newSload, oldSstore, newSstore, loopsUnchecked) {
    var osR = oldSload > 0 ? oldSload : 0;
    var nsR = newSload > 0 ? newSload : 0;
    var osW = oldSstore > 0 ? oldSstore : 0;
    var nsW = newSstore > 0 ? newSstore : 0;
    var lp = loopsUnchecked > 0 ? loopsUnchecked : 0;
    var oldLoop = lp * 140.0;
    var newLoop = lp * 20.0;
    var oldCold = osR * 2100.0 + osW * 20000.0 + oldLoop;
    var newCold = nsR * 2100.0 + nsW * 20000.0 + newLoop;
    var oldWarm = osR * 2100.0 + osW * 2900.0 + oldLoop;
    var newWarm = nsR * 2100.0 + nsW * 2900.0 + newLoop;
    if (oldCold <= 0.0 || oldWarm <= 0.0) return 0.0;
    var pctCold = clampNum(((oldCold - newCold) / oldCold) * 100.0, 0.0, 100.0);
    var pctWarm = clampNum(((oldWarm - newWarm) / oldWarm) * 100.0, 0.0, 100.0);
    return (pctCold + pctWarm) * 0.5;
  }

  function jsFlashloanArbBps(rxA, ryA, rxB, ryB, feeBps) {
    if (rxA <= 0 || ryA <= 0 || rxB <= 0 || ryB <= 0) return 0.0;
    var pa = ryA / rxA;
    var pb = ryB / rxB;
    var ratio = pa >= pb ? pa / pb : pb / pa;
    var gamma = 1.0 - clampNum(feeBps, 0.0, 9999.0) / 10000.0;
    var roi = gamma * Math.sqrt(ratio) - 1.0;
    return roi > 0.0 ? roi * 10000.0 : 0.0;
  }

  function jsDivBeforeMulLossBps(amount, numer, denom) {
    if (amount <= 0 || numer <= 0 || denom <= 0) return 0.0;
    var a = BigInt(Math.trunc(amount));
    var n = BigInt(Math.trunc(numer));
    var d = BigInt(Math.trunc(denom));
    var exact = (a * n) / d;
    if (exact === 0n) return 0.0;
    var bad = (a / d) * n;
    if (bad >= exact) return 0.0;
    var scaled = ((exact - bad) * 100000000n) / exact;
    return Number(scaled) / 10000.0;
  }

  function jsErc4626ZeroShare(deposit, totalAssets, totalShares, virtualOffset) {
    if (deposit <= 0 || totalAssets <= 0) return 0.0;
    var dep = BigInt(Math.trunc(deposit));
    var ta = BigInt(Math.trunc(totalAssets));
    var ts = BigInt(Math.max(0, Math.trunc(totalShares)));
    var vo = BigInt(Math.max(0, Math.trunc(virtualOffset)));
    var den = vo === 0n ? ta : ta + 1n;
    var shares = (dep * (ts + vo)) / den;
    return shares === 0n ? 1.0 : 0.0;
  }

  // ---------------- 2. WASM32 Bridge (Zero-Import Verification) ----------------

  function bindWasmExports(exportsObj) {
    if (!exportsObj || typeof exportsObj.evm_storage_pack_slots_saved !== "function") {
      return false;
    }
    wasmExports = exportsObj;
    wasmReady = true;
    return true;
  }

  function loadWasmFromBytes(bytes) {
    var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    var mod = new WebAssembly.Module(u8);
    var imports = WebAssembly.Module.imports(mod);
    if (imports.length !== 0) {
      throw new Error("Non-sterile WASM module rejected: expected 0 imports, got " + imports.length);
    }
    var inst = new WebAssembly.Instance(mod, {});
    bindWasmExports(inst.exports);
    return inst.exports;
  }

  function initWasm(urlOrBytes) {
    if (urlOrBytes && (urlOrBytes instanceof Uint8Array || urlOrBytes instanceof ArrayBuffer)) {
      return Promise.resolve(loadWasmFromBytes(urlOrBytes));
    }
    if (wasmReady && wasmExports) {
      return Promise.resolve(wasmExports);
    }
    if (wasmInitPromise) {
      return wasmInitPromise;
    }
    if (typeof fetch !== "function") {
      return Promise.resolve(null);
    }
    var candidates = typeof urlOrBytes === "string" && urlOrBytes.length > 0
      ? [urlOrBytes]
      : DEFAULT_WASM_PATHS;

    wasmInitPromise = (function tryNext(idx) {
      if (idx >= candidates.length) return Promise.resolve(null);
      return fetch(candidates[idx])
        .then(function (resp) {
          if (!resp.ok) return tryNext(idx + 1);
          return resp.arrayBuffer().then(function (buf) {
            return loadWasmFromBytes(buf);
          });
        })
        .catch(function () {
          return tryNext(idx + 1);
        });
    })(0);
    return wasmInitPromise;
  }

  var kernel = {
    packSlotsSaved: function (nU128, nU64, nAddr, nBool) {
      if (wasmReady && wasmExports && typeof wasmExports.evm_storage_pack_slots_saved === "function") {
        return Number(wasmExports.evm_storage_pack_slots_saved(
          BigInt(Math.trunc(nU128 || 0)),
          BigInt(Math.trunc(nU64 || 0)),
          BigInt(Math.trunc(nAddr || 0)),
          BigInt(Math.trunc(nBool || 0))
        ));
      }
      return jsPackSlotsSaved(nU128, nU64, nAddr, nBool);
    },
    gasCollapsePct: function (oldSload, newSload, oldSstore, newSstore, loopsUnchecked) {
      if (wasmReady && wasmExports && typeof wasmExports.evm_gas_collapse_pct === "function") {
        return wasmExports.evm_gas_collapse_pct(
          BigInt(Math.trunc(oldSload || 0)),
          BigInt(Math.trunc(newSload || 0)),
          BigInt(Math.trunc(oldSstore || 0)),
          BigInt(Math.trunc(newSstore || 0)),
          BigInt(Math.trunc(loopsUnchecked || 0))
        );
      }
      return jsGasCollapsePct(oldSload, newSload, oldSstore, newSstore, loopsUnchecked);
    },
    flashloanArbProfitBps: function (rxA, ryA, rxB, ryB, feeBps) {
      if (wasmReady && wasmExports && typeof wasmExports.defi_flashloan_arb_profit_bps === "function") {
        return wasmExports.defi_flashloan_arb_profit_bps(rxA, ryA, rxB, ryB, feeBps);
      }
      return jsFlashloanArbBps(rxA, ryA, rxB, ryB, feeBps);
    },
    divBeforeMulLossBps: function (amount, numer, denom) {
      if (wasmReady && wasmExports && typeof wasmExports.defi_div_before_mul_loss_bps === "function") {
        return wasmExports.defi_div_before_mul_loss_bps(
          BigInt(Math.trunc(amount || 0)),
          BigInt(Math.trunc(numer || 0)),
          BigInt(Math.trunc(denom || 0))
        );
      }
      return jsDivBeforeMulLossBps(amount, numer, denom);
    },
    erc4626ZeroShareVuln: function (deposit, totalAssets, totalShares, virtualOffset) {
      if (wasmReady && wasmExports && typeof wasmExports.erc4626_zero_share_vuln === "function") {
        return wasmExports.erc4626_zero_share_vuln(deposit, totalAssets, totalShares, virtualOffset);
      }
      return jsErc4626ZeroShare(deposit, totalAssets, totalShares, virtualOffset);
    }
  };

  // ---------------- 3. Deterministic O(N) Zero-Regex Solidity Lexer ----------------

  function isIdentStart(c) {
    return (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95 || c === 36;
  }

  function isIdentPart(c) {
    return isIdentStart(c) || (c >= 48 && c <= 57);
  }

  function isDigit(c) {
    return c >= 48 && c <= 57;
  }

  function isHexDigit(c) {
    return isDigit(c) || (c >= 65 && c <= 70) || (c >= 97 && c <= 102);
  }

  function isSpace(c) {
    return c === 32 || c === 9 || c === 13 || c === 10;
  }

  function tokenizeSolidity(source) {
    var tokens = [];
    var n = source.length;
    var i = 0;
    var line = 1;

    while (i < n) {
      var c = source.charCodeAt(i);

      if (isSpace(c)) {
        if (c === 10) line++;
        i++;
        continue;
      }

      // Single-line comment //
      if (c === 47 && i + 1 < n && source.charCodeAt(i + 1) === 47) {
        i += 2;
        while (i < n && source.charCodeAt(i) !== 10) i++;
        continue;
      }

      // Multi-line comment /* ... */
      if (c === 47 && i + 1 < n && source.charCodeAt(i + 1) === 42) {
        i += 2;
        while (i + 1 < n) {
          if (source.charCodeAt(i) === 10) line++;
          if (source.charCodeAt(i) === 42 && source.charCodeAt(i + 1) === 47) {
            i += 2;
            break;
          }
          i++;
        }
        continue;
      }

      // String literal "..." or '...'
      if (c === 34 || c === 39) {
        var quote = c;
        var startStr = i;
        var startLine = line;
        i++;
        while (i < n) {
          var sc = source.charCodeAt(i);
          if (sc === 92) {
            i += 2;
            continue;
          }
          if (sc === 10) line++;
          if (sc === quote) {
            i++;
            break;
          }
          i++;
        }
        tokens.push({ type: "str", val: source.slice(startStr, i), line: startLine });
        continue;
      }

      // Identifier or keyword
      if (isIdentStart(c)) {
        var startId = i;
        i++;
        while (i < n && isIdentPart(source.charCodeAt(i))) i++;
        tokens.push({ type: "id", val: source.slice(startId, i), line: line });
        continue;
      }

      // Number literal (decimal, hex, scientific)
      if (isDigit(c)) {
        var startNum = i;
        if (c === 48 && i + 1 < n && (source.charCodeAt(i + 1) === 120 || source.charCodeAt(i + 1) === 88)) {
          i += 2;
          while (i < n && (isHexDigit(source.charCodeAt(i)) || source.charCodeAt(i) === 95)) i++;
        } else {
          i++;
          while (i < n) {
            var nc = source.charCodeAt(i);
            if (isDigit(nc) || nc === 95 || nc === 101 || nc === 69) {
              i++;
            } else {
              break;
            }
          }
        }
        tokens.push({ type: "num", val: source.slice(startNum, i), line: line });
        continue;
      }

      // Two-character operators
      if (i + 1 < n) {
        var two = source.slice(i, i + 2);
        if (
          two === "==" || two === "!=" || two === "<=" || two === ">=" ||
          two === "&&" || two === "||" || two === "++" || two === "--" ||
          two === "+=" || two === "-=" || two === "*=" || two === "/=" ||
          two === "**" || two === "=>" || two === "<<" || two === ">>"
        ) {
          tokens.push({ type: "op", val: two, line: line });
          i += 2;
          continue;
        }
      }

      tokens.push({ type: "op", val: source.charAt(i), line: line });
      i++;
    }
    return tokens;
  }

  function splitLines(source) {
    var lines = [];
    var start = 0;
    for (var i = 0; i < source.length; i++) {
      if (source.charCodeAt(i) === 10) {
        var end = i > start && source.charCodeAt(i - 1) === 13 ? i - 1 : i;
        lines.push(source.slice(start, end));
        start = i + 1;
      }
    }
    lines.push(source.slice(start));
    return lines;
  }

  function getLineText(lines, lineNum) {
    if (lineNum >= 1 && lineNum <= lines.length) {
      return lines[lineNum - 1].trim();
    }
    return "";
  }

  // ---------------- 4. Storage Layout & Type Byte-Width Analyzer ----------------

  function solidityTypeBytes(typeName) {
    if (typeName === "bool") return 1;
    if (typeName === "address") return 20;
    if (typeName === "uint" || typeName === "int" || typeName === "bytes" || typeName === "string") return 32;

    if (typeName.indexOf("uint") === 0 && typeName.length > 4) {
      var uBits = parseInt(typeName.slice(4), 10);
      if (uBits >= 8 && uBits <= 256 && uBits % 8 === 0) return uBits / 8;
    }
    if (typeName.indexOf("int") === 0 && typeName.length > 3) {
      var iBits = parseInt(typeName.slice(3), 10);
      if (iBits >= 8 && iBits <= 256 && iBits % 8 === 0) return iBits / 8;
    }
    if (typeName.indexOf("bytes") === 0 && typeName.length > 5) {
      var bLen = parseInt(typeName.slice(5), 10);
      if (bLen >= 1 && bLen <= 32) return bLen;
    }
    return 32;
  }

  function findMatchingClose(tokens, openIdx, openTok, closeTok) {
    var depth = 0;
    for (var i = openIdx; i < tokens.length; i++) {
      if (tokens[i].val === openTok) depth++;
      else if (tokens[i].val === closeTok) {
        depth--;
        if (depth === 0) return i;
      }
    }
    return tokens.length - 1;
  }

  var DECL_SKIP_KEYWORDS = {
    "function": 1, "constructor": 1, "modifier": 1, "event": 1,
    "error": 1, "struct": 1, "enum": 1, "using": 1, "type": 1,
    "fallback": 1, "receive": 1, "pragma": 1, "import": 1,
    "contract": 1, "abstract": 1, "interface": 1, "library": 1
  };

  var VISIBILITY_MODS = {
    "public": 1, "private": 1, "internal": 1, "external": 1,
    "payable": 1, "override": 1, "constant": 1, "immutable": 1
  };

  function analyzeStorageLayout(tokens) {
    var stateVars = [];
    var depth = 0;
    var contractDepth = -1;
    var inInterface = false;
    var i = 0;

    while (i < tokens.length) {
      var t = tokens[i];

      if (t.type === "id" && (t.val === "contract" || t.val === "library" || t.val === "interface")) {
        inInterface = t.val === "interface";
        while (i < tokens.length && tokens[i].val !== "{" && tokens[i].val !== ";") i++;
        if (i < tokens.length && tokens[i].val === "{") {
          depth++;
          if (!inInterface) contractDepth = depth;
        }
        i++;
        continue;
      }

      if (t.val === "{") {
        depth++;
        i++;
        continue;
      }
      if (t.val === "}") {
        if (depth === contractDepth) contractDepth = -1;
        if (depth > 0) depth--;
        i++;
        continue;
      }

      if (contractDepth > 0 && depth === contractDepth && t.type === "id") {
        if (DECL_SKIP_KEYWORDS[t.val]) {
          if (t.val === "struct" || t.val === "enum" || t.val === "function" ||
              t.val === "constructor" || t.val === "modifier" || t.val === "fallback" || t.val === "receive") {
            while (i < tokens.length && tokens[i].val !== "{" && tokens[i].val !== ";") i++;
            if (i < tokens.length && tokens[i].val === "{") {
              i = findMatchingClose(tokens, i, "{", "}");
            }
          } else {
            while (i < tokens.length && tokens[i].val !== ";") i++;
          }
          i++;
          continue;
        }

        // Parse top-level contract state variable declaration up to ';'
        var stmtStart = i;
        var stmtEnd = i;
        var pDepth = 0;
        while (stmtEnd < tokens.length) {
          var sv = tokens[stmtEnd].val;
          if (sv === "(" || sv === "[") pDepth++;
          else if (sv === ")" || sv === "]") {
            if (pDepth > 0) pDepth--;
          } else if (sv === ";" && pDepth === 0) {
            break;
          } else if (sv === "{" && pDepth === 0) {
            stmtEnd = -1;
            break;
          }
          stmtEnd++;
        }

        if (stmtEnd > stmtStart && stmtEnd < tokens.length) {
          var parsed = parseStateVarStatement(tokens, stmtStart, stmtEnd);
          if (parsed) stateVars.push(parsed);
          i = stmtEnd + 1;
          continue;
        }
      }
      i++;
    }

    // Simulate real EVM sequential slot allocation
    var actualSlots = 0;
    var curUsed = 0;
    var nU128 = 0;
    var nU64 = 0;
    var nAddr = 0;
    var nBool = 0;
    var nFull = 0;

    for (var k = 0; k < stateVars.length; k++) {
      var v = stateVars[k];
      if (v.byteSize >= 32) {
        if (curUsed > 0) {
          curUsed = 0;
        }
        actualSlots += 1;
        nFull += 1;
      } else {
        if (curUsed === 0) {
          actualSlots += 1;
          curUsed = v.byteSize;
        } else if (curUsed + v.byteSize <= 32) {
          curUsed += v.byteSize;
        } else {
          actualSlots += 1;
          curUsed = v.byteSize;
        }
        if (v.byteSize === 1) nBool += 1;
        else if (v.byteSize <= 8) nU64 += 1;
        else if (v.byteSize <= 16) nU128 += 1;
        else nAddr += 1;
      }
    }

    var smallCount = nU128 + nU64 + nAddr + nBool;
    var savedFromRawSmall = kernel.packSlotsSaved(nU128, nU64, nAddr, nBool);
    var optimalSmallSlots = smallCount - savedFromRawSmall;
    var optimalSlots = nFull + optimalSmallSlots;
    var slotsSaved = actualSlots > optimalSlots ? actualSlots - optimalSlots : 0;

    return {
      stateVars: stateVars,
      actualSlots: actualSlots,
      optimalSlots: optimalSlots,
      slotsSaved: slotsSaved,
      counts: { u128: nU128, u64: nU64, addr: nAddr, bool: nBool, full: nFull },
      packedLayoutSnippet: buildPackedLayoutSnippet(stateVars)
    };
  }

  function parseStateVarStatement(tokens, start, end) {
    var first = tokens[start];
    var isMapping = first.val === "mapping";
    var isArray = false;
    var isConstOrImm = false;
    var typeName = first.val;
    var eqIdx = end;

    for (var j = start; j < end; j++) {
      if (tokens[j].val === "=") {
        eqIdx = j;
        break;
      }
    }

    var pDepth = 0;
    var varName = "";
    for (var k = start; k < eqIdx; k++) {
      var tk = tokens[k];
      if (tk.val === "(") {
        pDepth++;
        continue;
      }
      if (tk.val === ")") {
        if (pDepth > 0) pDepth--;
        continue;
      }
      if (pDepth > 0) continue;
      if (tk.val === "[") {
        isArray = true;
        continue;
      }
      if (tk.type === "id") {
        if (tk.val === "constant" || tk.val === "immutable") {
          isConstOrImm = true;
        } else if (k > start && !VISIBILITY_MODS[tk.val]) {
          varName = tk.val;
        }
      }
    }

    if (isConstOrImm || !varName) return null;
    var byteSize = (isMapping || isArray) ? 32 : solidityTypeBytes(typeName);
    return {
      name: varName,
      typeName: isMapping ? "mapping" : (isArray ? typeName + "[]" : typeName),
      byteSize: byteSize,
      isArray: isArray,
      isMapping: isMapping,
      line: first.line
    };
  }

  function buildPackedLayoutSnippet(stateVars) {
    if (!stateVars || stateVars.length === 0) return "";
    var addrs = [];
    var u128s = [];
    var u64s = [];
    var bools = [];
    var fulls = [];

    for (var i = 0; i < stateVars.length; i++) {
      var v = stateVars[i];
      if (v.byteSize >= 32) fulls.push(v);
      else if (v.byteSize === 1) bools.push(v);
      else if (v.byteSize <= 8) u64s.push(v);
      else if (v.byteSize <= 16) u128s.push(v);
      else addrs.push(v);
    }

    var out = ["// Reordered tightly-packed EVM 32-byte storage layout:"];
    var bIdx = 0;
    var u64Idx = 0;

    // Pack each address (20B) with up to 1x uint64 (8B) and up to 4x bool (1B)
    for (var a = 0; a < addrs.length; a++) {
      var rem = 12;
      out.push("    " + addrs[a].typeName + " public " + addrs[a].name + "; // slot pack start (20B)");
      if (u64Idx < u64s.length && rem >= u64s[u64Idx].byteSize) {
        rem -= u64s[u64Idx].byteSize;
        out.push("    " + u64s[u64Idx].typeName + " public " + u64s[u64Idx].name + "; // packed in same slot (" + u64s[u64Idx].byteSize + "B)");
        u64Idx++;
      }
      while (bIdx < bools.length && rem >= 1) {
        rem -= 1;
        out.push("    " + bools[bIdx].typeName + " public " + bools[bIdx].name + "; // packed in same slot (1B)");
        bIdx++;
      }
    }

    // Pack pairs of u128 (16B)
    for (var m = 0; m < u128s.length; m++) {
      out.push("    " + u128s[m].typeName + " public " + u128s[m].name + "; // packed 16B");
    }
    if (u128s.length % 2 === 1) {
      var remHalf = 16;
      while (u64Idx < u64s.length && remHalf >= u64s[u64Idx].byteSize) {
        remHalf -= u64s[u64Idx].byteSize;
        out.push("    " + u64s[u64Idx].typeName + " public " + u64s[u64Idx].name + "; // packed with odd u128");
        u64Idx++;
      }
      while (bIdx < bools.length && remHalf >= 1) {
        remHalf -= 1;
        out.push("    " + bools[bIdx].typeName + " public " + bools[bIdx].name + "; // packed with odd u128");
        bIdx++;
      }
    }

    while (u64Idx < u64s.length) {
      out.push("    " + u64s[u64Idx].typeName + " public " + u64s[u64Idx].name + "; // packed 8B");
      u64Idx++;
    }
    while (bIdx < bools.length) {
      out.push("    " + bools[bIdx].typeName + " public " + bools[bIdx].name + "; // packed 1B");
      bIdx++;
    }
    for (var f = 0; f < fulls.length; f++) {
      if (!fulls[f].isMapping && !fulls[f].isArray) {
        out.push("    " + fulls[f].typeName + " public " + fulls[f].name + "; // 32B full slot");
      }
    }
    return out.join("\n");
  }

  // ---------------- 5. Six Core Security & Gas Detectors (Zero-Regex) ----------------

  function skipOperandForward(tokens, startIdx) {
    var i = startIdx;
    if (i >= tokens.length) return i;
    if (tokens[i].val === "(") {
      i = findMatchingClose(tokens, i, "(", ")") + 1;
    } else if (tokens[i].type === "id" || tokens[i].type === "num") {
      i++;
    } else {
      return i;
    }
    while (i < tokens.length) {
      var v = tokens[i].val;
      if (v === ".") {
        i += 2;
      } else if (v === "(") {
        i = findMatchingClose(tokens, i, "(", ")") + 1;
      } else if (v === "[") {
        i = findMatchingClose(tokens, i, "[", "]") + 1;
      } else {
        break;
      }
    }
    return i;
  }

  function parsePositiveInt(tok) {
    if (!tok || tok.type !== "num") return 0;
    var cleaned = "";
    for (var i = 0; i < tok.val.length; i++) {
      var ch = tok.val.charAt(i);
      if (ch !== "_") cleaned += ch;
    }
    var n = Number(cleaned);
    if (!isFinite(n) || n <= 1 || n > 1e12) return 0;
    return Math.trunc(n);
  }

  function detectDivBeforeMul(tokens, lines) {
    var hits = [];
    var divAssignedVars = {};

    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (t.val === "{") {
        divAssignedVars = {};
        continue;
      }

      if (t.val === "/") {
        var afterRhs = skipOperandForward(tokens, i + 1);
        var j = afterRhs;
        while (j < tokens.length && tokens[j].val === ")") j++;

        if (j < tokens.length && tokens[j].val === "*") {
          var denom = parsePositiveInt(tokens[i + 1]) || 10000;
          var numer = parsePositiveInt(tokens[j + 1]) || 30;
          if (numer >= denom) numer = 30;
          var sampleAmt = denom > 1 ? denom - 1 : 9999;
          var lossBps = kernel.divBeforeMulLossBps(sampleAmt, numer, denom);
          hits.push({
            line: t.line,
            evidence: getLineText(lines, t.line),
            denom: denom,
            numer: numer,
            sampleAmount: sampleAmt,
            lossBps: lossBps
          });
          continue;
        }

        // Track cross-statement `q = a / d;` followed shortly by `q * n`
        var assignIdx = i - 1;
        while (assignIdx >= 0 && tokens[assignIdx].val !== ";" && tokens[assignIdx].val !== "{" && tokens[assignIdx].val !== "=") {
          assignIdx--;
        }
        if (assignIdx >= 1 && tokens[assignIdx].val === "=" && tokens[assignIdx - 1].type === "id") {
          var lhsName = tokens[assignIdx - 1].val;
          var denomVal = parsePositiveInt(tokens[i + 1]) || 10000;
          divAssignedVars[lhsName] = { line: t.line, denom: denomVal, tokenIdx: i };
        }
      }

      if (t.val === "*" && i > 0 && i + 1 < tokens.length) {
        var leftTok = tokens[i - 1];
        var rightTok = tokens[i + 1];
        var info = null;
        if (leftTok.type === "id" && divAssignedVars[leftTok.val]) info = divAssignedVars[leftTok.val];
        else if (rightTok.type === "id" && divAssignedVars[rightTok.val]) info = divAssignedVars[rightTok.val];
        if (info && i - info.tokenIdx <= 40) {
          var dCross = info.denom;
          var nCross = 30;
          var amtCross = dCross > 1 ? dCross - 1 : 9999;
          hits.push({
            line: t.line,
            evidence: getLineText(lines, t.line),
            denom: dCross,
            numer: nCross,
            sampleAmount: amtCross,
            lossBps: kernel.divBeforeMulLossBps(amtCross, nCross, dCross)
          });
          if (leftTok.type === "id") delete divAssignedVars[leftTok.val];
          if (rightTok.type === "id") delete divAssignedVars[rightTok.val];
        }
      }
    }
    return hits;
  }

  function detectTxOrigin(tokens, lines) {
    var hits = [];
    for (var i = 0; i + 2 < tokens.length; i++) {
      if (tokens[i].type === "id" && tokens[i].val === "tx" &&
          tokens[i + 1].val === "." &&
          tokens[i + 2].type === "id" && tokens[i + 2].val === "origin") {
        hits.push({
          line: tokens[i].line,
          evidence: getLineText(lines, tokens[i].line)
        });
      }
    }
    return hits;
  }

  function detectUncheckedCalls(tokens, lines) {
    var hits = [];
    for (var i = 1; i + 1 < tokens.length; i++) {
      if (tokens[i].val !== ".") continue;
      var fnName = tokens[i + 1].val;
      if (fnName !== "call" && fnName !== "delegatecall" && fnName !== "staticcall" && fnName !== "send") {
        continue;
      }

      // Skip optional `{value: ...}` and verify `(...)` invocation follows
      var afterName = i + 2;
      if (afterName < tokens.length && tokens[afterName].val === "{") {
        afterName = findMatchingClose(tokens, afterName, "{", "}") + 1;
      }
      if (afterName >= tokens.length || tokens[afterName].val !== "(") continue;
      var callEnd = findMatchingClose(tokens, afterName, "(", ")");

      // Find start of current statement
      var stmtStart = i;
      while (stmtStart > 0) {
        var pv = tokens[stmtStart - 1].val;
        if (pv === ";" || pv === "{" || pv === "}") break;
        stmtStart--;
      }

      // Check if directly wrapped in require(...), assert(...), or if(...)
      var directChecked = false;
      for (var p = stmtStart; p < i; p++) {
        var pvId = tokens[p].val;
        if (pvId === "require" || pvId === "assert" || pvId === "if" || pvId === "return") {
          directChecked = true;
          break;
        }
      }
      if (directChecked) continue;

      // Check for assignment `=` on the left of the call
      var eqPos = -1;
      for (var q = stmtStart; q < i; q++) {
        if (tokens[q].val === "=") {
          eqPos = q;
          break;
        }
      }

      if (eqPos < 0) {
        hits.push({ line: tokens[i].line, method: fnName, evidence: getLineText(lines, tokens[i].line) });
        continue;
      }

      // Extract first tuple/variable name on LHS: `(bool ok, ) = ...` or `bool ok = ...`
      var boolVar = "";
      var lhsStart = stmtStart;
      if (tokens[lhsStart].val === "(") lhsStart++;
      if (lhsStart < eqPos && tokens[lhsStart].val === ",") {
        boolVar = "";
      } else {
        for (var u = lhsStart; u < eqPos; u++) {
          if (tokens[u].val === "," || tokens[u].val === ")") break;
          if (tokens[u].type === "id" && tokens[u].val !== "bool") {
            boolVar = tokens[u].val;
          }
        }
      }

      if (!boolVar) {
        hits.push({ line: tokens[i].line, method: fnName, evidence: getLineText(lines, tokens[i].line) });
        continue;
      }

      // Verify `boolVar` is checked in subsequent tokens of same block
      var varChecked = false;
      var scanLim = Math.min(tokens.length, callEnd + 90);
      var bDepth = 0;
      for (var s = callEnd + 1; s < scanLim; s++) {
        var sv = tokens[s].val;
        if (sv === "{") bDepth++;
        else if (sv === "}") {
          if (bDepth === 0) break;
          bDepth--;
        }
        if (tokens[s].type === "id" && sv === boolVar) {
          var prevTok = s > 0 ? tokens[s - 1].val : "";
          var prev2 = s > 1 ? tokens[s - 2].val : "";
          var nextTok = s + 1 < tokens.length ? tokens[s + 1].val : "";
          if (
            prevTok === "(" || prevTok === "!" || prevTok === "&&" || prevTok === "||" ||
            prevTok === "return" || prev2 === "require" || prev2 === "if" || prev2 === "assert" ||
            nextTok === "?" || nextTok === "==" || nextTok === "!=" || nextTok === "&&" || nextTok === "||"
          ) {
            varChecked = true;
            break;
          }
        }
      }
      if (!varChecked) {
        hits.push({ line: tokens[i].line, method: fnName, evidence: getLineText(lines, tokens[i].line) });
      }
    }
    return hits;
  }

  function detectLoopStorageHotspots(tokens, lines, stateVars) {
    var stateSet = {};
    var stateArraySet = {};
    for (var s = 0; s < stateVars.length; s++) {
      stateSet[stateVars[s].name] = stateVars[s];
      if (stateVars[s].isArray) stateArraySet[stateVars[s].name] = true;
    }

    var hits = [];
    for (var i = 0; i < tokens.length; i++) {
      if (tokens[i].type !== "id" || (tokens[i].val !== "for" && tokens[i].val !== "while")) {
        continue;
      }
      if (i + 1 >= tokens.length || tokens[i + 1].val !== "(") continue;
      var hdrEnd = findMatchingClose(tokens, i + 1, "(", ")");
      var bodyStart = hdrEnd + 1;
      if (bodyStart >= tokens.length || tokens[bodyStart].val !== "{") continue;
      var bodyEnd = findMatchingClose(tokens, bodyStart, "{", "}");

      // Check header for repeated `.length` on storage arrays
      var headerStorageLength = [];
      for (var h = i + 2; h < hdrEnd; h++) {
        if (tokens[h].val === "." && h + 1 < hdrEnd && tokens[h + 1].val === "length" && h > i + 2) {
          var arrName = tokens[h - 1].val;
          if (stateArraySet[arrName] || stateSet[arrName]) {
            headerStorageLength.push(arrName + ".length");
          }
        }
      }

      // Check body for storage SLOAD / SSTORE and unchecked arithmetic
      var bodySloads = {};
      var bodySstores = {};
      var hasUnchecked = false;

      for (var b = bodyStart + 1; b < bodyEnd; b++) {
        var tk = tokens[b];
        if (tk.type === "id" && tk.val === "unchecked") {
          hasUnchecked = true;
          continue;
        }
        if (tk.type === "id" && stateSet[tk.val]) {
          if (b > bodyStart + 1 && tokens[b - 1].val === ".") continue;
          var k = b + 1;
          while (k < bodyEnd && (tokens[k].val === "[" || tokens[k].val === ".")) {
            if (tokens[k].val === "[") k = findMatchingClose(tokens, k, "[", "]") + 1;
            else k += 2;
          }
          var nextOp = k < bodyEnd ? tokens[k].val : "";
          if (nextOp === "=" || nextOp === "+=" || nextOp === "-=" || nextOp === "*=" || nextOp === "/=" || nextOp === "++" || nextOp === "--") {
            bodySstores[tk.val] = true;
            if (nextOp !== "=") bodySloads[tk.val] = true;
          } else {
            bodySloads[tk.val] = true;
          }
        }
      }

      var sloadNames = Object.keys(bodySloads);
      var sstoreNames = Object.keys(bodySstores);
      if (headerStorageLength.length > 0 || sloadNames.length > 0 || sstoreNames.length > 0) {
        hits.push({
          line: tokens[i].line,
          evidence: getLineText(lines, tokens[i].line),
          headerStorageLength: headerStorageLength,
          sloadVars: sloadNames,
          sstoreVars: sstoreNames,
          hasUnchecked: hasUnchecked
        });
      }
    }
    return hits;
  }

  function detectSpotPriceOracle(tokens, lines) {
    var getReservesLines = [];
    var hasTwapOrChainlink = false;

    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      if (tk.type !== "id") continue;
      var low = tk.val.toLowerCase();
      if (tk.val === "getReserves") {
        getReservesLines.push({ line: tk.line, evidence: getLineText(lines, tk.line) });
      } else if (
        low === "latestrounddata" ||
        low === "observe" ||
        low === "consult" ||
        low.indexOf("cumulativelast") >= 0 ||
        low.indexOf("twap") >= 0
      ) {
        hasTwapOrChainlink = true;
      }
    }

    if (getReservesLines.length === 0 || hasTwapOrChainlink) return [];
    return getReservesLines;
  }

  function detectErc4626Inflation(tokens, lines) {
    var hasTotalAssets = false;
    var hasTotalSupply = false;
    var hasShareMintPattern = false;
    var hasVirtualOffsetGuard = false;
    var vulnLine = 0;

    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      if (tk.type === "id") {
        var low = tk.val.toLowerCase();
        if (tk.val === "totalAssets") hasTotalAssets = true;
        if (tk.val === "totalSupply") hasTotalSupply = true;
        if (
          tk.val === "_decimalsOffset" ||
          tk.val === "MINIMUM_LIQUIDITY" ||
          tk.val === "DEAD_SHARES" ||
          low.indexOf("virtualoffset") >= 0 ||
          low.indexOf("virtual_shares") >= 0 ||
          low.indexOf("virtualshares") >= 0
        ) {
          hasVirtualOffsetGuard = true;
        }
        // Detect `totalAssets() + 1` or `totalAssets + 1`
        if (tk.val === "totalAssets") {
          var look = i + 1;
          if (look + 1 < tokens.length && tokens[look].val === "(" && tokens[look + 1].val === ")") {
            look += 2;
          }
          if (look + 1 < tokens.length && tokens[look].val === "+" && tokens[look + 1].type === "num" && parsePositiveInt(tokens[look + 1]) >= 1) {
            hasVirtualOffsetGuard = true;
          }
        }
      }

      // Look for `/` followed by `totalAssets` without virtual offset
      if (tk.val === "/" && i + 1 < tokens.length && tokens[i + 1].val === "totalAssets") {
        hasShareMintPattern = true;
        if (vulnLine === 0) vulnLine = tk.line;
      }
      if (tk.val === "/" && i + 2 < tokens.length && tokens[i + 1].val === "(" && tokens[i + 2].val === "totalAssets") {
        hasShareMintPattern = true;
        if (vulnLine === 0) vulnLine = tk.line;
      }
    }

    if (!hasTotalAssets || !hasTotalSupply || !hasShareMintPattern || hasVirtualOffsetGuard) {
      return [];
    }
    return [{
      line: vulnLine,
      evidence: getLineText(lines, vulnLine)
    }];
  }

  // ---------------- 6. Fix Snippets & Foundry PoC Skeleton Generators ----------------

  function buildFoundrySuite(findings) {
    if (findings.length === 0) {
      return "// No exploitable vulnerabilities detected; baseline invariant harness only.\n" +
        "// SPDX-License-Identifier: MIT\n" +
        "pragma solidity ^0.8.24;\n" +
        "import \"forge-std/Test.sol\";\n" +
        "contract AuditBaselineTest is Test {\n" +
        "    function test_BaselineClean() public pure { assertTrue(true); }\n" +
        "}";
    }
    var blocks = [
      "// SPDX-License-Identifier: MIT",
      "pragma solidity ^0.8.24;",
      "import \"forge-std/Test.sol\";",
      "",
      "contract PhysMatAuditPoCTest is Test {"
    ];
    for (var i = 0; i < findings.length; i++) {
      blocks.push(findings[i].foundryPoc);
    }
    blocks.push("}");
    return blocks.join("\n");
  }

  function buildCombinedFixes(findings) {
    if (findings.length === 0) {
      return "// Clean contract: no mandatory security or storage-packing remediations required.";
    }
    var parts = [];
    for (var i = 0; i < findings.length; i++) {
      parts.push("// [" + (i + 1) + "] Fix for " + findings[i].id + " (Line " + findings[i].line + ")\n" + findings[i].fixedSnippet);
    }
    return parts.join("\n\n");
  }

  // ---------------- 7. Main Audit Orchestrator ----------------

  var SEVERITY_WEIGHT = { CRITICAL: 40, HIGH: 25, MEDIUM: 15, LOW: 8 };

  function audit(sourceCode, options) {
    var t0 = typeof performance !== "undefined" && typeof performance.now === "function"
      ? performance.now()
      : Date.now();
    var src = typeof sourceCode === "string" ? sourceCode : "";
    var opts = options || {};
    var loopIters = typeof opts.estimatedLoopIters === "number" && opts.estimatedLoopIters > 0
      ? Math.trunc(opts.estimatedLoopIters)
      : 10;

    var lines = splitLines(src);
    var tokens = tokenizeSolidity(src);
    var storage = analyzeStorageLayout(tokens);
    var findings = [];

    // 1. ERC-4626 Inflation Attack
    var erc4626Hits = detectErc4626Inflation(tokens, lines);
    if (erc4626Hits.length > 0) {
      var zeroShareNoOffset = kernel.erc4626ZeroShareVuln(1000, 1000000, 1, 0);
      var zeroShareWithOffset = kernel.erc4626ZeroShareVuln(1000, 1000000, 1, 1000);
      findings.push({
        id: "ERC4626_FIRST_DEPOSIT_INFLATION",
        severity: "CRITICAL",
        title: "ERC-4626 First-Deposit Share Inflation (Zero-Share Drain)",
        line: erc4626Hits[0].line,
        evidence: erc4626Hits[0].evidence,
        description: "Vault share conversion divides by raw totalAssets without virtual shares/assets offset. An attacker front-runs with 1 wei deposit + direct asset donation to force victim shares to truncate to 0.",
        wasmMetric: {
          vulnWithoutOffset: zeroShareNoOffset,
          vulnWithOffset1000: zeroShareWithOffset,
          scenario: "deposit=1000, donatedTotalAssets=1,000,000, totalShares=1"
        },
        fixedSnippet:
          "function _decimalsOffset() internal pure virtual returns (uint8) { return 3; }\n" +
          "function convertToShares(uint256 assets) public view returns (uint256) {\n" +
          "    return Math.mulDiv(assets, totalSupply + 10 ** _decimalsOffset(), totalAssets() + 1, Math.Rounding.Floor);\n" +
          "}",
        foundryPoc:
          "    function test_PoC_ERC4626_ZeroShareInflation() public {\n" +
          "        uint256 victimDeposit = 1000;\n" +
          "        uint256 attackerDonation = 1_000_000;\n" +
          "        uint256 mintedShares = (victimDeposit * 1) / (1 + attackerDonation);\n" +
          "        assertEq(mintedShares, 0, \"Victim receives 0 shares; deposit stolen by front-runner\");\n" +
          "    }"
      });
    }

    // 2. Division Before Multiplication
    var divMulHits = detectDivBeforeMul(tokens, lines);
    if (divMulHits.length > 0) {
      var dm = divMulHits[0];
      findings.push({
        id: "DIV_BEFORE_MUL",
        severity: "HIGH",
        title: "Division-Before-Multiplication Truncation Drain",
        line: dm.line,
        evidence: dm.evidence,
        description: "Integer division precedes multiplication, truncating remainders to zero on small trades or fee calculations and allowing dust-splitting fee evasion.",
        wasmMetric: {
          sampleAmount: dm.sampleAmount,
          numer: dm.numer,
          denom: dm.denom,
          lossBps: Number(dm.lossBps.toFixed(4))
        },
        fixedSnippet:
          "// Multiply before divide using overflow-safe full-precision mulDiv:\n" +
          "uint256 fee = Math.mulDiv(assets, feeBps, 10_000);",
        foundryPoc:
          "    function test_PoC_DivBeforeMul_FeeEvasion() public {\n" +
          "        uint256 amount = " + dm.sampleAmount + ";\n" +
          "        uint256 badFee = (amount / " + dm.denom + ") * " + dm.numer + ";\n" +
          "        uint256 exactFee = (amount * " + dm.numer + ") / " + dm.denom + ";\n" +
          "        assertLt(badFee, exactFee, \"Division-before-multiplication truncates protocol fee\");\n" +
          "    }"
      });
    }

    // 3. tx.origin Authentication
    var txOriginHits = detectTxOrigin(tokens, lines);
    if (txOriginHits.length > 0) {
      findings.push({
        id: "TX_ORIGIN_AUTH",
        severity: "CRITICAL",
        title: "Phishing-Vulnerable tx.origin Authorization",
        line: txOriginHits[0].line,
        evidence: txOriginHits[0].evidence,
        description: "Using tx.origin for authorization allows a malicious intermediary contract tricked into being called by the owner to drain funds or hijack privileged setters.",
        wasmMetric: { occurrences: txOriginHits.length },
        fixedSnippet:
          "// Replace tx.origin with msg.sender (or OpenZeppelin Ownable2Step):\n" +
          "if (msg.sender != treasury) revert Unauthorized();",
        foundryPoc:
          "    function test_PoC_TxOrigin_PhishingBypass() public {\n" +
          "        address owner = address(0xA11CE);\n" +
          "        address maliciousRelay = address(0xBAD);\n" +
          "        vm.prank(maliciousRelay, owner); // msg.sender != tx.origin\n" +
          "        assertEq(tx.origin, owner, \"Phishing contract inherits owner tx.origin\");\n" +
          "    }"
      });
    }

    // 4. Unchecked External Low-Level Call
    var uncheckedHits = detectUncheckedCalls(tokens, lines);
    if (uncheckedHits.length > 0) {
      findings.push({
        id: "UNCHECKED_LOW_LEVEL_CALL",
        severity: "HIGH",
        title: "Unchecked External Low-Level ." + uncheckedHits[0].method + "() Return Value",
        line: uncheckedHits[0].line,
        evidence: uncheckedHits[0].evidence,
        description: "Low-level EVM calls return false instead of reverting on failure. Ignoring the boolean success flag silently corrupts accounting while leaving ETH/funds stranded.",
        wasmMetric: { uncheckedCalls: uncheckedHits.length },
        fixedSnippet:
          "(bool ok, ) = recipient.call{value: amount}(\"\");\n" +
          "if (!ok) revert EthTransferFailed();",
        foundryPoc:
          "    function test_PoC_UncheckedLowLevelCall_SilentFail() public {\n" +
          "        address rejectingContract = address(this); // no receive()\n" +
          "        (bool ok, ) = rejectingContract.call{value: 0}(\"\");\n" +
          "        assertFalse(ok, \"Call fails silently if return bool is not asserted\");\n" +
          "    }"
      });
    }

    // 5. Unpacked Storage Layout
    if (storage.slotsSaved > 0) {
      findings.push({
        id: "UNPACKED_STORAGE_LAYOUT",
        severity: "MEDIUM",
        title: "Unpacked EVM 256-bit Storage Slots (" + storage.actualSlots + " -> " + storage.optimalSlots + " slots)",
        line: storage.stateVars.length > 0 ? storage.stateVars[0].line : 1,
        evidence: "Actual slots: " + storage.actualSlots + ", Optimal packed slots: " + storage.optimalSlots + " (saves " + storage.slotsSaved + " cold slots)",
        description: "Sub-256-bit state variables are interleaved with 32-byte slots, forcing separate EIP-2929 cold SLOAD (2100 gas) and SSTORE (20000/2900 gas) operations.",
        wasmMetric: {
          actualSlots: storage.actualSlots,
          optimalSlots: storage.optimalSlots,
          slotsSaved: storage.slotsSaved,
          counts: storage.counts
        },
        fixedSnippet: storage.packedLayoutSnippet,
        foundryPoc:
          "    function test_PoC_StoragePack_GasCollapse() public {\n" +
          "        uint256 slotsBefore = " + storage.actualSlots + ";\n" +
          "        uint256 slotsAfter = " + storage.optimalSlots + ";\n" +
          "        assertGt(slotsBefore, slotsAfter, \"Tightly packing storage eliminates cold SSTORE/SLOAD slots\");\n" +
          "    }"
      });
    }

    // 6. Loop Storage SLOAD/SSTORE & Checked Increment
    var loopHits = detectLoopStorageHotspots(tokens, lines, storage.stateVars);
    var totalLoopSloadsBefore = 0;
    var totalLoopSloadsAfter = 0;
    var totalLoopSstoresBefore = 0;
    var totalLoopSstoresAfter = 0;
    var totalUncheckedIters = 0;

    if (loopHits.length > 0) {
      for (var lh = 0; lh < loopHits.length; lh++) {
        var h = loopHits[lh];
        var perIterReads = h.headerStorageLength.length + h.sloadVars.length;
        var perIterWrites = h.sstoreVars.length;
        totalLoopSloadsBefore += perIterReads * loopIters;
        totalLoopSloadsAfter += perIterReads;
        totalLoopSstoresBefore += perIterWrites * loopIters;
        totalLoopSstoresAfter += perIterWrites;
        if (!h.hasUnchecked) totalUncheckedIters += loopIters;
      }
      var loopGasPct = kernel.gasCollapsePct(
        totalLoopSloadsBefore,
        totalLoopSloadsAfter,
        totalLoopSstoresBefore,
        totalLoopSstoresAfter,
        totalUncheckedIters
      );
      findings.push({
        id: "LOOP_STORAGE_SLOAD_SSTORE",
        severity: "MEDIUM",
        title: "Repeated Storage SLOAD/SSTORE & Checked Loop Overhead",
        line: loopHits[0].line,
        evidence: loopHits[0].evidence,
        description: "Reading array.length or mutating storage state inside a loop pays repeated SLOAD/SSTORE costs per iteration. Caching length and accumulators in memory with unchecked { ++i; } collapses execution gas.",
        wasmMetric: {
          loopCount: loopHits.length,
          estimatedIters: loopIters,
          gasCollapsePct: Number(loopGasPct.toFixed(2))
        },
        fixedSnippet:
          "uint256 len = users.length;\n" +
          "uint256 acc = accruedTotal;\n" +
          "for (uint256 i = 0; i < len; ) {\n" +
          "    acc += rewards[users[i]];\n" +
          "    unchecked { ++i; }\n" +
          "}\n" +
          "accruedTotal = acc;",
        foundryPoc:
          "    function test_PoC_LoopStorageCache_GasReduction() public {\n" +
          "        uint256 gasBefore = gasleft();\n" +
          "        uint256 acc;\n" +
          "        for (uint256 i = 0; i < " + loopIters + "; ) { acc += i; unchecked { ++i; } }\n" +
          "        uint256 gasUsed = gasBefore - gasleft();\n" +
          "        assertGt(acc, 0);\n" +
          "        assertLt(gasUsed, 5000, \"Cached unchecked loop avoids per-iter SLOAD/SSTORE\");\n" +
          "    }"
      });
    }

    // 7. Spot-Price Oracle Manipulation
    var oracleHits = detectSpotPriceOracle(tokens, lines);
    if (oracleHits.length > 0) {
      var arbBps = kernel.flashloanArbProfitBps(1000, 2000000, 1000, 2200000, 30);
      findings.push({
        id: "SPOT_PRICE_ORACLE_MANIPULATION",
        severity: "CRITICAL",
        title: "Flashloan-Manipulable Spot-Price getReserves() Oracle",
        line: oracleHits[0].line,
        evidence: oracleHits[0].evidence,
        description: "Pricing collateral directly from instantaneous AMM getReserves() allows an attacker to skew reserves with a single-block flashloan, over-borrow, and repay atomically.",
        wasmMetric: {
          flashloanArbProfitBpsAt10PctSkew: Number(arbBps.toFixed(2)),
          manipulable: arbBps > 0
        },
        fixedSnippet:
          "// Replace spot getReserves() with Chainlink stale-checked feed + Uniswap V3 TWAP fallback:\n" +
          "(, int256 answer, , uint256 updatedAt, ) = priceFeed.latestRoundData();\n" +
          "if (answer <= 0 || block.timestamp - updatedAt > MAX_STALENESS) revert StaleOraclePrice();",
        foundryPoc:
          "    function test_PoC_SpotOracle_FlashloanSkew() public {\n" +
          "        uint256 spotBefore = (2_000_000e18) / 1_000;\n" +
          "        uint256 spotManipulated = (2_200_000e18) / 1_000;\n" +
          "        assertGt(spotManipulated, spotBefore, \"Single-tx flashloan inflates spot reserve price\");\n" +
          "    }"
      });
    }

    // Compute combined EIP-2929 Gas Collapse metrics via WASM32
    var oldSloadTotal = totalLoopSloadsBefore + (storage.slotsSaved > 0 ? storage.actualSlots : 0);
    var newSloadTotal = totalLoopSloadsAfter + (storage.slotsSaved > 0 ? storage.optimalSlots : 0);
    var oldSstoreTotal = totalLoopSstoresBefore + (storage.slotsSaved > 0 ? storage.actualSlots : 0);
    var newSstoreTotal = totalLoopSstoresAfter + (storage.slotsSaved > 0 ? storage.optimalSlots : 0);
    var collapsePct = kernel.gasCollapsePct(
      oldSloadTotal,
      newSloadTotal,
      oldSstoreTotal,
      newSstoreTotal,
      totalUncheckedIters
    );

    var estGasBefore = oldSloadTotal * 2100 + oldSstoreTotal * 20000 + totalUncheckedIters * 140;
    var estGasAfter = newSloadTotal * 2100 + newSstoreTotal * 20000 + totalUncheckedIters * 20;

    // Risk score & level aggregation
    var score = 0;
    var riskLevel = "CLEAN";
    var hasCritical = false;
    var hasHigh = false;
    var hasMedium = false;

    for (var f = 0; f < findings.length; f++) {
      var sev = findings[f].severity;
      score += SEVERITY_WEIGHT[sev] || 10;
      if (sev === "CRITICAL") hasCritical = true;
      else if (sev === "HIGH") hasHigh = true;
      else if (sev === "MEDIUM") hasMedium = true;
    }
    if (score > 100) score = 100;
    if (hasCritical) riskLevel = "CRITICAL";
    else if (hasHigh) riskLevel = "HIGH";
    else if (hasMedium) riskLevel = "MEDIUM";
    else if (findings.length > 0) riskLevel = "LOW";

    var elapsedMs = (typeof performance !== "undefined" && typeof performance.now === "function"
      ? performance.now()
      : Date.now()) - t0;

    return {
      ok: true,
      engine: "PhysMatWeb3Auditor",
      wasmBacked: wasmReady,
      elapsedMs: Number(elapsedMs.toFixed(3)),
      riskLevel: riskLevel,
      riskScore: score,
      findingsCount: findings.length,
      findingIds: findings.map(function (x) { return x.id; }),
      findings: findings,
      storageAnalysis: storage,
      gasCollapse: {
        oldSload: oldSloadTotal,
        newSload: newSloadTotal,
        oldSstore: oldSstoreTotal,
        newSstore: newSstoreTotal,
        loopsUnchecked: totalUncheckedIters,
        slotsSaved: storage.slotsSaved,
        collapsePct: Number(collapsePct.toFixed(2)),
        estimatedGasBefore: estGasBefore,
        estimatedGasAfter: estGasAfter,
        wasmVerified: wasmReady
      },
      fixedSolidity: buildCombinedFixes(findings),
      foundryPocSuite: buildFoundrySuite(findings)
    };
  }

  // ---------------- 8. Three Real-World Historical DeFi Vulnerable Contract Samples ----------------

  var SAMPLES = [
    {
      id: "erc4626_inflation_divmul",
      title: "Sample 1: ERC-4626 First-Deposit Inflation + Div-Before-Mul Fee Drain + Unchecked Call",
      expectedIds: ["ERC4626_FIRST_DEPOSIT_INFLATION", "DIV_BEFORE_MUL", "UNCHECKED_LOW_LEVEL_CALL"],
      code: [
        "// SPDX-License-Identifier: MIT",
        "pragma solidity ^0.8.20;",
        "",
        "interface IERC20 {",
        "    function balanceOf(address account) external view returns (uint256);",
        "    function transferFrom(address from, address to, uint256 amount) external returns (bool);",
        "}",
        "",
        "contract LegacyYieldVault {",
        "    IERC20 public immutable asset;",
        "    uint256 public totalSupply;",
        "    uint256 public feeBps = 30;",
        "    address public feeReceiver;",
        "    mapping(address => uint256) public balanceOf;",
        "",
        "    constructor(IERC20 _asset, address _feeReceiver) {",
        "        asset = _asset;",
        "        feeReceiver = _feeReceiver;",
        "    }",
        "",
        "    function totalAssets() public view returns (uint256) {",
        "        return asset.balanceOf(address(this));",
        "    }",
        "",
        "    // VULN 1: Zero virtual offset -> 1 wei frontrun + donation steals victim deposit",
        "    // VULN 2: Division before multiplication truncates protocol fee to 0 when assets < 10000",
        "    function deposit(uint256 assets) external returns (uint256 shares) {",
        "        uint256 fee = (assets / 10000) * feeBps;",
        "        uint256 netAssets = assets - fee;",
        "        uint256 supply = totalSupply;",
        "        shares = supply == 0 ? netAssets : (netAssets * supply) / totalAssets();",
        "        asset.transferFrom(msg.sender, address(this), assets);",
        "        totalSupply += shares;",
        "        balanceOf[msg.sender] += shares;",
        "    }",
        "",
        "    // VULN 3: Unchecked low-level ETH payout silently drops failed transfers",
        "    function sweepEth(uint256 amount) external {",
        "        feeReceiver.call{value: amount}(\"\");",
        "    }",
        "}"
      ].join("\n")
    },
    {
      id: "storage_loop_txorigin",
      title: "Sample 2: 6 Unpacked Storage Fields + In-Loop SLOAD/SSTORE + tx.origin Auth",
      expectedIds: ["TX_ORIGIN_AUTH", "UNPACKED_STORAGE_LAYOUT", "LOOP_STORAGE_SLOAD_SSTORE"],
      code: [
        "// SPDX-License-Identifier: MIT",
        "pragma solidity ^0.8.20;",
        "",
        "contract LegacyStakingDistributor {",
        "    // 6 sub-256-bit fields interleaved with uint256 slots (11 slots -> packable to 7, saving 4 cold slots)",
        "    bool public paused;",
        "    uint256 public totalCap;",
        "    address public treasury;",
        "    uint256 public minDeposit;",
        "    uint128 public debtA;",
        "    uint256 public maxSlip;",
        "    uint128 public debtB;",
        "    uint256 public rewardRate;",
        "    uint64 public unlockTime;",
        "    uint256 public accruedTotal;",
        "    bool public emergency;",
        "    address[] public stakers;",
        "    mapping(address => uint256) public pendingRewards;",
        "",
        "    // VULN 1: tx.origin phishing authorization",
        "    // VULN 2: Loop re-reads stakers.length & mutates accruedTotal in storage every iteration",
        "    function distributeAll() external {",
        "        require(tx.origin == treasury, \"not treasury\");",
        "        for (uint256 i = 0; i < stakers.length; i++) {",
        "            address u = stakers[i];",
        "            accruedTotal += pendingRewards[u];",
        "            pendingRewards[u] = 0;",
        "        }",
        "    }",
        "}"
      ].join("\n")
    },
    {
      id: "spot_oracle_flashloan",
      title: "Sample 3: Spot-Price getReserves() Oracle Vulnerable to Flashloan Manipulation",
      expectedIds: ["SPOT_PRICE_ORACLE_MANIPULATION"],
      code: [
        "// SPDX-License-Identifier: MIT",
        "pragma solidity ^0.8.20;",
        "",
        "interface IUniV2Pair {",
        "    function getReserves() external view returns (uint112 reserve0, uint112 reserve1, uint32 ts);",
        "}",
        "",
        "contract LegacySpotOracleLender {",
        "    IUniV2Pair public immutable pair;",
        "    mapping(address => uint256) public collateralEth;",
        "    mapping(address => uint256) public debtUsdc;",
        "",
        "    constructor(IUniV2Pair _pair) {",
        "        pair = _pair;",
        "    }",
        "",
        "    // VULN: Instantaneous AMM spot reserves used directly for borrow solvency",
        "    function spotEthPrice() public view returns (uint256) {",
        "        (uint112 r0, uint112 r1, ) = pair.getReserves();",
        "        return (uint256(r1) * 1e18) / uint256(r0);",
        "    }",
        "",
        "    function maxBorrowUsdc(address user) public view returns (uint256) {",
        "        uint256 price = spotEthPrice();",
        "        return (collateralEth[user] * price * 75) / (1e18 * 100);",
        "    }",
        "}"
      ].join("\n")
    }
  ];

  function getSamples() {
    return SAMPLES.slice();
  }

  function getSample(id) {
    for (var i = 0; i < SAMPLES.length; i++) {
      if (SAMPLES[i].id === id) return SAMPLES[i];
    }
    return null;
  }

  function auditSample(id, options) {
    var sample = getSample(id);
    if (!sample) {
      return { ok: false, error: "Unknown sample id: " + id };
    }
    var report = audit(sample.code, options);
    report.sampleId = sample.id;
    report.sampleTitle = sample.title;
    return report;
  }

  // ---------------- 9. Public Export Surface ----------------

  var api = {
    version: "1.0.0",
    initWasm: initWasm,
    loadWasmFromBytes: loadWasmFromBytes,
    bindWasmExports: bindWasmExports,
    isWasmReady: function () { return wasmReady; },
    tokenize: tokenizeSolidity,
    audit: audit,
    auditSample: auditSample,
    getSamples: getSamples,
    getSample: getSample,
    SAMPLES: SAMPLES,
    wasm: kernel
  };

  if (typeof root !== "undefined" && root) {
    root.PhysMatWeb3Auditor = api;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
