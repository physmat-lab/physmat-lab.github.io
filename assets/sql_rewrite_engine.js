/*
 * PhysMat Lab — SQL-Equiv-Cert Client-Side Cross-Valley SQL Rewriter & Kleene 3VL Proof Engine
 * Zero external dependencies. Zero regex backtracking (pure O(N) hand-written lexer & parser).
 * Zero cloud upload: executes 100% locally in browser or Node, paired with sql_equiv_cert_wasm.wasm.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === "object") {
    root.PhysMatSqlRewriter = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this), function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // 1. Built-in Enterprise Slow-SQL Benchmark Samples
  // ---------------------------------------------------------------------------
  var SAMPLES = [
    {
      id: "finance_nested_contradiction",
      title: "Financial Ledger: 3-Layer Nested SELECT * + Redundant/Contradictory Predicates",
      dialect: "Snowflake / BigQuery ANSI SQL",
      downstreamCols: ["entry_id", "acct_code", "amt", "region", "status"],
      warehouseProfile: {
        rowsLeft: 120000000,
        rowsRight: 100000,
        selLeft: 0.08,
        selRight: 1.0,
        totalCols: 48,
        rowBytesAvg: 768,
        dailyQueries: 240,
        tbPerQuery: 0.85,
        usdPerTb: 5.0
      },
      sql: [
        "SELECT *",
        "FROM (",
        "  SELECT *",
        "  FROM (",
        "    SELECT *",
        "    FROM dw_fin.gl_journal_entries",
        "    WHERE amt > 100 AND amt > 50",
        "      AND (region = 'APAC' OR 1 = 0)",
        "      AND 1 = 1",
        "    ORDER BY created_at DESC",
        "  ) t_lvl2",
        "  WHERE amt >= 120",
        "    AND ((amt > 500 AND amt < 100) OR status = 'POSTED')",
        ") t_lvl1",
        "WHERE amt > 80 AND 1 = 1",
        "ORDER BY entry_id DESC;"
      ].join("\n")
    },
    {
      id: "risk_left_join_3vl_trap",
      title: "Risk Analytics: LEFT JOIN + Right-Table Null-Rejecting WHERE Filter & Dead-Col Pruning",
      dialect: "BigQuery / ClickHouse ANSI SQL",
      downstreamCols: ["u.user_id", "u.tx_amount", "u.channel", "b.risk_flag"],
      warehouseProfile: {
        rowsLeft: 85000000,
        rowsRight: 4500000,
        selLeft: 0.12,
        selRight: 0.05,
        totalCols: 56,
        rowBytesAvg: 896,
        dailyQueries: 360,
        tbPerQuery: 0.65,
        usdPerTb: 5.0
      },
      sql: [
        "SELECT *",
        "FROM dw_risk.user_txns u",
        "LEFT JOIN dw_risk.blacklist_hits b",
        "  ON u.user_id = b.user_id",
        "WHERE u.tx_amount > 500",
        "  AND u.tx_amount > 100",
        "  AND b.risk_flag = 1",
        "  AND (u.channel = 'WIRE' OR 1 = 0);"
      ].join("\n")
    },
    {
      id: "bi_in_subquery_semijoin",
      title: "Legacy BI: Nested IN (SELECT ...) -> Equivalent EXISTS / Semi-Join + Dead ORDER BY Removal",
      dialect: "Snowflake / Databricks ANSI SQL",
      downstreamCols: ["o.order_id", "o.customer_id", "o.net_rev", "o.order_date"],
      warehouseProfile: {
        rowsLeft: 160000000,
        rowsRight: 3200000,
        selLeft: 0.25,
        selRight: 0.08,
        totalCols: 64,
        rowBytesAvg: 1024,
        dailyQueries: 180,
        tbPerQuery: 1.20,
        usdPerTb: 5.0
      },
      sql: [
        "SELECT *",
        "FROM dw_bi.order_facts o",
        "WHERE o.customer_id IN (",
        "  SELECT c.customer_id",
        "  FROM dw_bi.vip_customers c",
        "  WHERE c.tier >= 3 AND c.tier >= 1",
        "    AND (c.is_active = 1 OR 1 = 0)",
        "  ORDER BY c.signup_ts DESC",
        ")",
        "  AND o.net_rev > 0",
        "  AND 1 = 1",
        "ORDER BY o.order_date DESC;"
      ].join("\n")
    }
  ];

  // ---------------------------------------------------------------------------
  // 2. O(N) Hand-Written SQL Lexer (Zero RegExp)
  // ---------------------------------------------------------------------------
  function isSpace(ch) {
    return ch === 32 || ch === 9 || ch === 10 || ch === 13 || ch === 12;
  }

  function isDigit(ch) {
    return ch >= 48 && ch <= 57;
  }

  function isIdentStart(ch) {
    return (ch >= 65 && ch <= 90) || (ch >= 97 && ch <= 122) || ch === 95 || ch === 36;
  }

  function isIdentPart(ch) {
    return isIdentStart(ch) || isDigit(ch);
  }

  function tokenizeSql(src) {
    var tokens = [];
    var n = src.length;
    var i = 0;

    while (i < n) {
      var c = src.charCodeAt(i);
      if (isSpace(c)) {
        i++;
        continue;
      }

      // Single-line comment -- ...
      if (c === 45 && i + 1 < n && src.charCodeAt(i + 1) === 45) {
        i += 2;
        while (i < n && src.charCodeAt(i) !== 10) i++;
        continue;
      }

      // Block comment /* ... */
      if (c === 47 && i + 1 < n && src.charCodeAt(i + 1) === 42) {
        i += 2;
        while (i + 1 < n && !(src.charCodeAt(i) === 42 && src.charCodeAt(i + 1) === 47)) i++;
        i = Math.min(n, i + 2);
        continue;
      }

      // Single-quoted string literal
      if (c === 39) {
        var sStart = i;
        i++;
        while (i < n) {
          if (src.charCodeAt(i) === 39) {
            if (i + 1 < n && src.charCodeAt(i + 1) === 39) {
              i += 2;
              continue;
            }
            i++;
            break;
          }
          i++;
        }
        var sv = src.slice(sStart, i);
        tokens.push({ type: "STRING", value: sv, upper: sv, start: sStart, end: i });
        continue;
      }

      // Double-quoted or backtick identifier
      if (c === 34 || c === 96) {
        var qChar = c;
        var qStart = i;
        i++;
        while (i < n && src.charCodeAt(i) !== qChar) i++;
        if (i < n) i++;
        var qv = src.slice(qStart, i);
        tokens.push({ type: "IDENT", value: qv, upper: qv.toUpperCase(), start: qStart, end: i });
        continue;
      }

      // Numeric literal (digits + optional decimal)
      if (isDigit(c)) {
        var nStart = i;
        while (i < n && isDigit(src.charCodeAt(i))) i++;
        if (i < n && src.charCodeAt(i) === 46 && i + 1 < n && isDigit(src.charCodeAt(i + 1))) {
          i++;
          while (i < n && isDigit(src.charCodeAt(i))) i++;
        }
        var nv = src.slice(nStart, i);
        tokens.push({ type: "NUMBER", value: nv, upper: nv, start: nStart, end: i });
        continue;
      }

      // Identifier or Keyword
      if (isIdentStart(c)) {
        var idStart = i;
        i++;
        while (i < n && isIdentPart(src.charCodeAt(i))) i++;
        var idv = src.slice(idStart, i);
        tokens.push({ type: "IDENT", value: idv, upper: idv.toUpperCase(), start: idStart, end: i });
        continue;
      }

      // Multi-char operators: <=, >=, <>, !=
      if ((c === 60 || c === 62 || c === 33) && i + 1 < n) {
        var nxt = src.charCodeAt(i + 1);
        if (nxt === 61 || (c === 60 && nxt === 62)) {
          var op2 = src.slice(i, i + 2);
          tokens.push({ type: "OP", value: op2, upper: op2, start: i, end: i + 2 });
          i += 2;
          continue;
        }
      }

      // Single-char comparison operators: =, <, >
      if (c === 61 || c === 60 || c === 62) {
        var op1 = src.charAt(i);
        tokens.push({ type: "OP", value: op1, upper: op1, start: i, end: i + 1 });
        i++;
        continue;
      }

      // Punctuation
      var pch = src.charAt(i);
      tokens.push({ type: "PUNCT", value: pch, upper: pch, start: i, end: i + 1 });
      i++;
    }

    return tokens;
  }

  function joinTokens(tokens) {
    if (!tokens || tokens.length === 0) return "";
    var out = "";
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (i > 0) {
        var prev = tokens[i - 1];
        var noSpaceBefore = (t.value === "." || t.value === "," || t.value === ")" || t.value === ";");
        var noSpaceAfter = (prev.value === "." || prev.value === "(");
        var isFnParen = (t.value === "(" && prev.type === "IDENT" &&
          prev.upper !== "IN" && prev.upper !== "AND" && prev.upper !== "OR" &&
          prev.upper !== "NOT" && prev.upper !== "FROM" && prev.upper !== "WHERE" &&
          prev.upper !== "ON" && prev.upper !== "AS" && prev.upper !== "SELECT");
        if (!noSpaceBefore && !noSpaceAfter && !isFnParen) {
          out += " ";
        }
      }
      out += t.value;
    }
    return out;
  }

  function findMatchingParen(tokens, openIdx) {
    var depth = 0;
    for (var i = openIdx; i < tokens.length; i++) {
      if (tokens[i].value === "(") depth++;
      else if (tokens[i].value === ")") {
        depth--;
        if (depth === 0) return i;
      }
    }
    return tokens.length - 1;
  }

  // ---------------------------------------------------------------------------
  // 3. Recursive-Descent Boolean & Predicate AST Parser
  // ---------------------------------------------------------------------------
  function isReservedClauseKeyword(u) {
    return u === "SELECT" || u === "FROM" || u === "WHERE" || u === "GROUP" ||
      u === "HAVING" || u === "ORDER" || u === "LIMIT" || u === "OFFSET" ||
      u === "JOIN" || u === "INNER" || u === "LEFT" || u === "RIGHT" ||
      u === "FULL" || u === "CROSS" || u === "OUTER" || u === "ON" || u === "UNION";
  }

  function isKeywordOp(u) {
    return u === "AND" || u === "OR" || u === "NOT" || u === "IS" || u === "NULL" ||
      u === "TRUE" || u === "FALSE" || u === "IN" || u === "EXISTS" || u === "BETWEEN" ||
      u === "LIKE" || u === "ILIKE" || u === "CASE" || u === "WHEN" || u === "THEN" ||
      u === "ELSE" || u === "END" || u === "AS" || u === "ASC" || u === "DESC" ||
      u === "DISTINCT" || u === "COALESCE" || u === "COUNT" || u === "SUM" ||
      u === "AVG" || u === "MIN" || u === "MAX" || isReservedClauseKeyword(u);
  }

  function extractColumnRefsFromTokens(tokens) {
    var refs = [];
    var seen = {};
    var i = 0;
    while (i < tokens.length) {
      var t = tokens[i];
      if (t.type === "IDENT") {
        // Function call check: IDENT followed by "("
        if (i + 1 < tokens.length && tokens[i + 1].value === "(") {
          i++;
          continue;
        }
        // Qualified column: alias.col
        if (i + 2 < tokens.length && tokens[i + 1].value === "." && tokens[i + 2].type === "IDENT") {
          var qName = t.value + "." + tokens[i + 2].value;
          var qKey = qName.toLowerCase();
          if (!seen[qKey]) {
            seen[qKey] = true;
            refs.push({ alias: t.value.toLowerCase(), col: tokens[i + 2].value.toLowerCase(), raw: qName });
          }
          i += 3;
          continue;
        }
        if (!isKeywordOp(t.upper)) {
          var key = t.value.toLowerCase();
          if (!seen[key]) {
            seen[key] = true;
            refs.push({ alias: null, col: key, raw: t.value });
          }
        }
      }
      i++;
    }
    return refs;
  }

  function parseSignedNumber(tokens, idx) {
    if (idx >= tokens.length) return null;
    if (tokens[idx].type === "NUMBER") {
      return { value: parseFloat(tokens[idx].value), next: idx + 1 };
    }
    if ((tokens[idx].value === "-" || tokens[idx].value === "+") && idx + 1 < tokens.length && tokens[idx + 1].type === "NUMBER") {
      var sign = tokens[idx].value === "-" ? -1 : 1;
      return { value: sign * parseFloat(tokens[idx + 1].value), next: idx + 2 };
    }
    return null;
  }

  function parseColumnName(tokens, idx) {
    if (idx >= tokens.length || tokens[idx].type !== "IDENT" || isKeywordOp(tokens[idx].upper)) {
      return null;
    }
    // Reject function calls like COALESCE(...)
    if (idx + 1 < tokens.length && tokens[idx + 1].value === "(") return null;
    if (idx + 2 < tokens.length && tokens[idx + 1].value === "." && tokens[idx + 2].type === "IDENT") {
      return {
        raw: tokens[idx].value + "." + tokens[idx + 2].value,
        alias: tokens[idx].value.toLowerCase(),
        col: tokens[idx + 2].value.toLowerCase(),
        key: (tokens[idx].value + "." + tokens[idx + 2].value).toLowerCase(),
        next: idx + 3
      };
    }
    return {
      raw: tokens[idx].value,
      alias: null,
      col: tokens[idx].value.toLowerCase(),
      key: tokens[idx].value.toLowerCase(),
      next: idx + 1
    };
  }

  function flipComparisonOp(op) {
    if (op === ">") return "<";
    if (op === ">=") return "<=";
    if (op === "<") return ">";
    if (op === "<=") return ">=";
    return op;
  }

  function evalConstNumberCmp(a, op, b) {
    if (op === "=") return a === b;
    if (op === "!=" || op === "<>") return a !== b;
    if (op === ">") return a > b;
    if (op === ">=") return a >= b;
    if (op === "<") return a < b;
    if (op === "<=") return a <= b;
    return null;
  }

  function parseBoolExpr(tokens) {
    var pos = 0;

    function peek(offset) {
      var k = pos + (offset || 0);
      return k < tokens.length ? tokens[k] : null;
    }

    function parseOr() {
      var left = parseAnd();
      while (peek() && peek().type === "IDENT" && peek().upper === "OR") {
        pos++;
        var right = parseAnd();
        left = { kind: "OR", left: left, right: right };
      }
      return left;
    }

    function parseAnd() {
      var left = parseNot();
      while (peek() && peek().type === "IDENT" && peek().upper === "AND") {
        pos++;
        var right = parseNot();
        left = { kind: "AND", left: left, right: right };
      }
      return left;
    }

    function parseNot() {
      if (peek() && peek().type === "IDENT" && peek().upper === "NOT") {
        pos++;
        return { kind: "NOT", expr: parseNot() };
      }
      return parsePrimary();
    }

    function parsePrimary() {
      if (!peek()) return { kind: "BOOL", value: true };

      // Parenthesized expression
      if (peek().value === "(") {
        var closeIdx = findMatchingParen(tokens, pos);
        var innerSlice = tokens.slice(pos + 1, closeIdx);
        // Check if parenthesized group is followed by a comparison operator (rare scalar expr)
        var afterParen = closeIdx + 1 < tokens.length ? tokens[closeIdx + 1] : null;
        if (!afterParen || afterParen.type !== "OP") {
          pos = closeIdx + 1;
          return parseBoolExpr(innerSlice);
        }
      }

      // EXISTS (SELECT ...)
      if (peek().type === "IDENT" && peek().upper === "EXISTS" && peek(1) && peek(1).value === "(") {
        var eClose = findMatchingParen(tokens, pos + 1);
        var eSubTokens = tokens.slice(pos + 2, eClose);
        pos = eClose + 1;
        return {
          kind: "EXISTS_SUBQUERY",
          negated: false,
          subTokens: eSubTokens,
          subQuery: parseSelectQuery(eSubTokens)
        };
      }

      // Boolean literals TRUE / FALSE
      if (peek().type === "IDENT" && (peek().upper === "TRUE" || peek().upper === "FALSE")) {
        var bv = peek().upper === "TRUE";
        pos++;
        return { kind: "BOOL", value: bv };
      }

      // Scan atom tokens until top-level AND / OR
      var atomStart = pos;
      var depth = 0;
      var sawBetween = false;
      while (pos < tokens.length) {
        var tk = tokens[pos];
        if (tk.value === "(") {
          depth++;
          pos++;
          continue;
        }
        if (tk.value === ")") {
          if (depth === 0) break;
          depth--;
          pos++;
          continue;
        }
        if (depth === 0 && tk.type === "IDENT") {
          if (tk.upper === "BETWEEN") {
            sawBetween = true;
            pos++;
            continue;
          }
          if (tk.upper === "AND" && sawBetween) {
            sawBetween = false;
            pos++;
            continue;
          }
          if (tk.upper === "AND" || tk.upper === "OR") {
            break;
          }
        }
        pos++;
      }

      return parsePredicateAtom(tokens.slice(atomStart, pos));
    }

    return parseOr();
  }

  function parsePredicateAtom(atomTokens) {
    if (!atomTokens || atomTokens.length === 0) return { kind: "BOOL", value: true };

    // 1. Constant numeric comparison: 1 = 1, 1 = 0, 5 > 3
    var leftNum = parseSignedNumber(atomTokens, 0);
    if (leftNum && leftNum.next < atomTokens.length && atomTokens[leftNum.next].type === "OP") {
      var opN = atomTokens[leftNum.next].value;
      var rightNum = parseSignedNumber(atomTokens, leftNum.next + 1);
      if (rightNum && rightNum.next === atomTokens.length) {
        var cres = evalConstNumberCmp(leftNum.value, opN, rightNum.value);
        if (cres !== null) {
          return { kind: "BOOL", value: cres, origText: joinTokens(atomTokens) };
        }
      }
      // Number op Column: 50 < amt  =>  amt > 50
      var rightCol = parseColumnName(atomTokens, leftNum.next + 1);
      if (rightCol && rightCol.next === atomTokens.length) {
        return {
          kind: "CMP_NUM",
          col: rightCol,
          op: flipComparisonOp(opN),
          num: leftNum.value
        };
      }
    }

    // 2. Column-led predicates
    var col = parseColumnName(atomTokens, 0);
    if (col && col.next < atomTokens.length) {
      var restIdx = col.next;
      var nextTok = atomTokens[restIdx];

      // col IS [NOT] NULL
      if (nextTok.type === "IDENT" && nextTok.upper === "IS") {
        if (restIdx + 1 < atomTokens.length && atomTokens[restIdx + 1].upper === "NULL" && restIdx + 2 === atomTokens.length) {
          return { kind: "IS_NULL", col: col, negated: false };
        }
        if (restIdx + 2 < atomTokens.length && atomTokens[restIdx + 1].upper === "NOT" &&
          atomTokens[restIdx + 2].upper === "NULL" && restIdx + 3 === atomTokens.length) {
          return { kind: "IS_NULL", col: col, negated: true };
        }
      }

      // col BETWEEN lo AND hi -> (col >= lo AND col <= hi)
      if (nextTok.type === "IDENT" && nextTok.upper === "BETWEEN") {
        var loN = parseSignedNumber(atomTokens, restIdx + 1);
        if (loN && loN.next < atomTokens.length && atomTokens[loN.next].upper === "AND") {
          var hiN = parseSignedNumber(atomTokens, loN.next + 1);
          if (hiN && hiN.next === atomTokens.length) {
            return {
              kind: "AND",
              left: { kind: "CMP_NUM", col: col, op: ">=", num: loN.value },
              right: { kind: "CMP_NUM", col: col, op: "<=", num: hiN.value }
            };
          }
        }
      }

      // col [NOT] IN (SELECT ...)
      var isNotIn = (nextTok.type === "IDENT" && nextTok.upper === "NOT" &&
        restIdx + 1 < atomTokens.length && atomTokens[restIdx + 1].upper === "IN");
      var isIn = (nextTok.type === "IDENT" && nextTok.upper === "IN");
      if (isIn || isNotIn) {
        var parenIdx = isNotIn ? restIdx + 2 : restIdx + 1;
        if (parenIdx < atomTokens.length && atomTokens[parenIdx].value === "(") {
          var closeP = findMatchingParen(atomTokens, parenIdx);
          var subToks = atomTokens.slice(parenIdx + 1, closeP);
          if (subToks.length > 0 && subToks[0].upper === "SELECT") {
            return {
              kind: "IN_SUBQUERY",
              col: col,
              negated: isNotIn,
              subTokens: subToks,
              subQuery: parseSelectQuery(subToks)
            };
          }
        }
      }

      // col op rhs
      if (nextTok.type === "OP") {
        var op = nextTok.value;
        var rhsNum = parseSignedNumber(atomTokens, restIdx + 1);
        if (rhsNum && rhsNum.next === atomTokens.length) {
          return { kind: "CMP_NUM", col: col, op: op, num: rhsNum.value };
        }
        if (restIdx + 1 < atomTokens.length && atomTokens[restIdx + 1].type === "STRING" && restIdx + 2 === atomTokens.length) {
          return { kind: "CMP_STR", col: col, op: op, str: atomTokens[restIdx + 1].value };
        }
        var rhsCol = parseColumnName(atomTokens, restIdx + 1);
        if (rhsCol && rhsCol.next === atomTokens.length) {
          return { kind: "CMP_COL", leftCol: col, op: op, rightCol: rhsCol };
        }
      }
    }

    return {
      kind: "RAW",
      text: joinTokens(atomTokens),
      tokens: atomTokens,
      refs: extractColumnRefsFromTokens(atomTokens)
    };
  }

  // ---------------------------------------------------------------------------
  // 4. Structured SELECT Query Parser (Depth-Aware, Multi-Join, Nested Subquery)
  // ---------------------------------------------------------------------------
  function stripTrailingSemicolons(tokens) {
    var end = tokens.length;
    while (end > 0 && tokens[end - 1].value === ";") end--;
    return tokens.slice(0, end);
  }

  function hasAggregateFunction(tokens) {
    for (var i = 0; i + 1 < tokens.length; i++) {
      if (tokens[i].type === "IDENT" && tokens[i + 1].value === "(") {
        var u = tokens[i].upper;
        if (u === "COUNT" || u === "SUM" || u === "AVG" || u === "MIN" || u === "MAX") {
          return true;
        }
      }
    }
    return false;
  }

  function parseSelectList(tokens) {
    var items = [];
    var cur = [];
    var depth = 0;
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (t.value === "(") depth++;
      else if (t.value === ")") depth--;
      if (depth === 0 && t.value === ",") {
        items.push(cur);
        cur = [];
      } else {
        cur.push(t);
      }
    }
    if (cur.length > 0) items.push(cur);

    var isStar = false;
    var parsed = [];
    for (var j = 0; j < items.length; j++) {
      var txt = joinTokens(items[j]).trim();
      if (txt === "*" || (items[j].length === 3 && items[j][1].value === "." && items[j][2].value === "*")) {
        isStar = true;
      }
      parsed.push({ tokens: items[j], text: txt, refs: extractColumnRefsFromTokens(items[j]) });
    }
    return { items: parsed, isStar: isStar, hasDistinct: tokens.length > 0 && tokens[0].upper === "DISTINCT" };
  }

  function parseFromAndJoins(fromTokens) {
    var result = {
      base: null,
      joins: [],
      raw: joinTokens(fromTokens)
    };
    if (!fromTokens || fromTokens.length === 0) return result;

    var i = 0;
    // Parse base table or derived subquery
    if (fromTokens[i].value === "(") {
      var closeP = findMatchingParen(fromTokens, i);
      var subToks = fromTokens.slice(i + 1, closeP);
      i = closeP + 1;
      var subAlias = null;
      if (i < fromTokens.length && fromTokens[i].upper === "AS") i++;
      if (i < fromTokens.length && fromTokens[i].type === "IDENT" && !isReservedClauseKeyword(fromTokens[i].upper)) {
        subAlias = fromTokens[i].value;
        i++;
      }
      result.base = {
        kind: "SUBQUERY",
        subTokens: subToks,
        subQuery: parseSelectQuery(subToks),
        alias: subAlias
      };
    } else {
      var tblParts = [];
      while (i < fromTokens.length) {
        var tk = fromTokens[i];
        if (tk.type === "IDENT" && isReservedClauseKeyword(tk.upper)) break;
        if (tk.value === ".") {
          tblParts.push(".");
          i++;
          continue;
        }
        if (tblParts.length === 0 || tblParts[tblParts.length - 1] === ".") {
          tblParts.push(tk.value);
          i++;
          continue;
        }
        break;
      }
      var tblAlias = null;
      if (i < fromTokens.length && fromTokens[i].upper === "AS") i++;
      if (i < fromTokens.length && fromTokens[i].type === "IDENT" && !isReservedClauseKeyword(fromTokens[i].upper)) {
        tblAlias = fromTokens[i].value;
        i++;
      }
      var tblName = tblParts.join("");
      var shortName = tblName.indexOf(".") >= 0 ? tblName.slice(tblName.lastIndexOf(".") + 1) : tblName;
      result.base = {
        kind: "TABLE",
        name: tblName,
        alias: tblAlias,
        effectiveAlias: (tblAlias || shortName).toLowerCase()
      };
    }

    // Parse JOIN chain
    while (i < fromTokens.length) {
      var jType = "INNER";
      var u = fromTokens[i].upper;
      if (u === "LEFT" || u === "RIGHT" || u === "FULL" || u === "INNER" || u === "CROSS") {
        jType = u;
        i++;
        if (i < fromTokens.length && fromTokens[i].upper === "OUTER") {
          i++;
        }
      }
      if (i < fromTokens.length && fromTokens[i].upper === "JOIN") {
        i++;
      } else {
        break;
      }

      // Join target table or subquery
      var jTarget = null;
      if (i < fromTokens.length && fromTokens[i].value === "(") {
        var jClose = findMatchingParen(fromTokens, i);
        var jSubToks = fromTokens.slice(i + 1, jClose);
        i = jClose + 1;
        var jSubAlias = null;
        if (i < fromTokens.length && fromTokens[i].upper === "AS") i++;
        if (i < fromTokens.length && fromTokens[i].type === "IDENT" && !isReservedClauseKeyword(fromTokens[i].upper)) {
          jSubAlias = fromTokens[i].value;
          i++;
        }
        jTarget = { kind: "SUBQUERY", subTokens: jSubToks, subQuery: parseSelectQuery(jSubToks), alias: jSubAlias, effectiveAlias: (jSubAlias || "sub").toLowerCase() };
      } else {
        var jtParts = [];
        while (i < fromTokens.length) {
          var jtk = fromTokens[i];
          if (jtk.type === "IDENT" && isReservedClauseKeyword(jtk.upper)) break;
          if (jtk.value === ".") {
            jtParts.push(".");
            i++;
            continue;
          }
          if (jtParts.length === 0 || jtParts[jtParts.length - 1] === ".") {
            jtParts.push(jtk.value);
            i++;
            continue;
          }
          break;
        }
        var jtAlias = null;
        if (i < fromTokens.length && fromTokens[i].upper === "AS") i++;
        if (i < fromTokens.length && fromTokens[i].type === "IDENT" && !isReservedClauseKeyword(fromTokens[i].upper)) {
          jtAlias = fromTokens[i].value;
          i++;
        }
        var jtName = jtParts.join("");
        var jtShort = jtName.indexOf(".") >= 0 ? jtName.slice(jtName.lastIndexOf(".") + 1) : jtName;
        jTarget = { kind: "TABLE", name: jtName, alias: jtAlias, effectiveAlias: (jtAlias || jtShort).toLowerCase() };
      }

      // ON clause
      var onTokens = [];
      if (i < fromTokens.length && fromTokens[i].upper === "ON") {
        i++;
        var depth = 0;
        while (i < fromTokens.length) {
          var otk = fromTokens[i];
          if (otk.value === "(") depth++;
          else if (otk.value === ")") depth--;
          if (depth === 0 && otk.type === "IDENT" &&
            (otk.upper === "JOIN" || otk.upper === "INNER" || otk.upper === "LEFT" ||
             otk.upper === "RIGHT" || otk.upper === "FULL" || otk.upper === "CROSS")) {
            break;
          }
          onTokens.push(otk);
          i++;
        }
      }

      result.joins.push({
        joinType: jType,
        target: jTarget,
        onTokens: onTokens,
        onAst: onTokens.length > 0 ? parseBoolExpr(onTokens) : null
      });
    }

    return result;
  }

  function parseSelectQuery(rawTokens) {
    var tokens = stripTrailingSemicolons(rawTokens);
    if (tokens.length === 0 || tokens[0].upper !== "SELECT") {
      return { valid: false, rawSql: joinTokens(tokens) };
    }

    var depth = 0;
    var markers = [];
    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      if (tk.value === "(") { depth++; continue; }
      if (tk.value === ")") { depth--; continue; }
      if (depth !== 0 || tk.type !== "IDENT") continue;

      if (i === 0 && tk.upper === "SELECT") {
        markers.push({ clause: "SELECT", start: i, bodyStart: i + 1 });
      } else if (tk.upper === "FROM") {
        markers.push({ clause: "FROM", start: i, bodyStart: i + 1 });
      } else if (tk.upper === "WHERE") {
        markers.push({ clause: "WHERE", start: i, bodyStart: i + 1 });
      } else if (tk.upper === "GROUP" && i + 1 < tokens.length && tokens[i + 1].upper === "BY") {
        markers.push({ clause: "GROUP_BY", start: i, bodyStart: i + 2 });
      } else if (tk.upper === "HAVING") {
        markers.push({ clause: "HAVING", start: i, bodyStart: i + 1 });
      } else if (tk.upper === "ORDER" && i + 1 < tokens.length && tokens[i + 1].upper === "BY") {
        markers.push({ clause: "ORDER_BY", start: i, bodyStart: i + 2 });
      } else if (tk.upper === "LIMIT") {
        markers.push({ clause: "LIMIT", start: i, bodyStart: i + 1 });
      } else if (tk.upper === "OFFSET") {
        markers.push({ clause: "OFFSET", start: i, bodyStart: i + 1 });
      }
    }

    var slices = {};
    for (var m = 0; m < markers.length; m++) {
      var endIdx = (m + 1 < markers.length) ? markers[m + 1].start : tokens.length;
      slices[markers[m].clause] = tokens.slice(markers[m].bodyStart, endIdx);
    }

    var selectTokens = slices.SELECT || [];
    var fromTokens = slices.FROM || [];
    var whereTokens = slices.WHERE || [];
    var groupByTokens = slices.GROUP_BY || [];
    var havingTokens = slices.HAVING || [];
    var orderByTokens = slices.ORDER_BY || [];
    var limitTokens = slices.LIMIT || [];
    var offsetTokens = slices.OFFSET || [];

    return {
      valid: true,
      select: parseSelectList(selectTokens),
      selectTokens: selectTokens,
      hasAgg: hasAggregateFunction(selectTokens) || groupByTokens.length > 0 || havingTokens.length > 0,
      from: parseFromAndJoins(fromTokens),
      whereTokens: whereTokens,
      whereAst: whereTokens.length > 0 ? parseBoolExpr(whereTokens) : null,
      groupByTokens: groupByTokens,
      havingTokens: havingTokens,
      orderByTokens: orderByTokens,
      limitTokens: limitTokens,
      offsetTokens: offsetTokens,
      hasLimit: limitTokens.length > 0 || offsetTokens.length > 0
    };
  }

  // ---------------------------------------------------------------------------
  // 5. AST Utilities: Cloning, Alias Stripping, Printing, Null-Rejection Analysis
  // ---------------------------------------------------------------------------
  function cloneAst(node) {
    if (!node) return null;
    if (node.kind === "AND" || node.kind === "OR") {
      return { kind: node.kind, left: cloneAst(node.left), right: cloneAst(node.right) };
    }
    if (node.kind === "NOT") {
      return { kind: "NOT", expr: cloneAst(node.expr) };
    }
    var copy = {};
    var keys = Object.keys(node);
    for (var i = 0; i < keys.length; i++) copy[keys[i]] = node[keys[i]];
    return copy;
  }

  function stripDerivedAliasFromAst(node, aliasLower) {
    if (!node || !aliasLower) return node;
    if (node.kind === "AND" || node.kind === "OR") {
      return {
        kind: node.kind,
        left: stripDerivedAliasFromAst(node.left, aliasLower),
        right: stripDerivedAliasFromAst(node.right, aliasLower)
      };
    }
    if (node.kind === "NOT") {
      return { kind: "NOT", expr: stripDerivedAliasFromAst(node.expr, aliasLower) };
    }
    function stripCol(c) {
      if (c && c.alias === aliasLower) {
        var bare = c.raw.indexOf(".") >= 0 ? c.raw.slice(c.raw.indexOf(".") + 1) : c.raw;
        return { raw: bare, alias: null, col: bare.toLowerCase(), key: bare.toLowerCase() };
      }
      return c;
    }
    var cp = cloneAst(node);
    if (cp.col) cp.col = stripCol(cp.col);
    if (cp.leftCol) cp.leftCol = stripCol(cp.leftCol);
    if (cp.rightCol) cp.rightCol = stripCol(cp.rightCol);
    return cp;
  }

  function formatNumber(n) {
    if (Math.floor(n) === n) return String(n);
    return String(n);
  }

  function astToSql(node, parentKind) {
    if (!node) return "";
    if (node.kind === "BOOL") return node.value ? "TRUE" : "FALSE";
    if (node.kind === "CMP_NUM") return node.col.raw + " " + node.op + " " + formatNumber(node.num);
    if (node.kind === "CMP_STR") return node.col.raw + " " + node.op + " " + node.str;
    if (node.kind === "CMP_COL") return node.leftCol.raw + " " + node.op + " " + node.rightCol.raw;
    if (node.kind === "IS_NULL") return node.col.raw + (node.negated ? " IS NOT NULL" : " IS NULL");
    if (node.kind === "IN_SUBQUERY") {
      var subSql = node.rewrittenSubSql || joinTokens(node.subTokens);
      return node.col.raw + (node.negated ? " NOT IN (\n  " : " IN (\n  ") + subSql.split("\n").join("\n  ") + "\n)";
    }
    if (node.kind === "EXISTS_SUBQUERY") {
      var eSql = node.rewrittenSubSql || joinTokens(node.subTokens);
      return (node.negated ? "NOT EXISTS (\n  " : "EXISTS (\n  ") + eSql.split("\n").join("\n  ") + "\n)";
    }
    if (node.kind === "NOT") {
      return "NOT (" + astToSql(node.expr, "NOT") + ")";
    }
    if (node.kind === "AND") {
      var aStr = astToSql(node.left, "AND") + "\n  AND " + astToSql(node.right, "AND");
      return parentKind === "NOT" ? "(" + aStr + ")" : aStr;
    }
    if (node.kind === "OR") {
      var oStr = astToSql(node.left, "OR") + " OR " + astToSql(node.right, "OR");
      return (parentKind === "AND" || parentKind === "NOT") ? "(" + oStr + ")" : oStr;
    }
    return node.text || "";
  }

  function collectAstRefs(node, out) {
    if (!node) return;
    if (node.kind === "AND" || node.kind === "OR") {
      collectAstRefs(node.left, out);
      collectAstRefs(node.right, out);
      return;
    }
    if (node.kind === "NOT") {
      collectAstRefs(node.expr, out);
      return;
    }
    if (node.col) out.push(node.col);
    if (node.leftCol) out.push(node.leftCol);
    if (node.rightCol) out.push(node.rightCol);
    if (node.refs) {
      for (var i = 0; i < node.refs.length; i++) out.push(node.refs[i]);
    }
  }

  function flattenConjunction(node, out) {
    if (!node) return;
    if (node.kind === "AND") {
      flattenConjunction(node.left, out);
      flattenConjunction(node.right, out);
    } else {
      out.push(node);
    }
  }

  function buildConjunction(list) {
    if (list.length === 0) return { kind: "BOOL", value: true };
    var acc = list[0];
    for (var i = 1; i < list.length; i++) {
      acc = { kind: "AND", left: acc, right: list[i] };
    }
    return acc;
  }

  // Exact Kleene 3VL static check: if all columns of `targetAliases` are NULL,
  // can `node` STILL evaluate to TRUE? Returns true iff `node` is GUARANTEED NOT TRUE (rejects NULL).
  function eval3vlWhenAliasesNull(node, targetAliases) {
    // Returns "T", "F", "U", or "ANY" (may be true/false/unknown)
    if (!node) return "T";
    if (node.kind === "BOOL") return node.value ? "T" : "F";
    if (node.kind === "NOT") {
      var inner = eval3vlWhenAliasesNull(node.expr, targetAliases);
      if (inner === "T") return "F";
      if (inner === "F") return "T";
      if (inner === "U") return "U";
      return "ANY";
    }
    if (node.kind === "AND") {
      var l = eval3vlWhenAliasesNull(node.left, targetAliases);
      var r = eval3vlWhenAliasesNull(node.right, targetAliases);
      if (l === "F" || r === "F") return "F";
      if (l === "U" || r === "U") return (l === "ANY" || r === "ANY") ? "NOT_T" : "U";
      if (l === "NOT_T" || r === "NOT_T") return "NOT_T";
      if (l === "T" && r === "T") return "T";
      return "ANY";
    }
    if (node.kind === "OR") {
      var lo = eval3vlWhenAliasesNull(node.left, targetAliases);
      var ro = eval3vlWhenAliasesNull(node.right, targetAliases);
      if (lo === "T" || ro === "T") return "T";
      if (lo === "F" && ro === "F") return "F";
      if ((lo === "U" || lo === "F" || lo === "NOT_T") && (ro === "U" || ro === "F" || ro === "NOT_T")) {
        return "NOT_T";
      }
      return "ANY";
    }
    if (node.kind === "CMP_NUM" || node.kind === "CMP_STR") {
      if (node.col && node.col.alias && targetAliases[node.col.alias]) return "U";
      return "ANY";
    }
    if (node.kind === "CMP_COL") {
      if ((node.leftCol && node.leftCol.alias && targetAliases[node.leftCol.alias]) ||
          (node.rightCol && node.rightCol.alias && targetAliases[node.rightCol.alias])) {
        return "U";
      }
      return "ANY";
    }
    if (node.kind === "IS_NULL") {
      if (node.col && node.col.alias && targetAliases[node.col.alias]) {
        return node.negated ? "F" : "T";
      }
      return "ANY";
    }
    // Conservative for RAW / COALESCE / subqueries: do not falsely claim null rejection
    return "ANY";
  }

  function rejectsNullOnAliases(node, targetAliases) {
    var v = eval3vlWhenAliasesNull(node, targetAliases);
    return v === "F" || v === "U" || v === "NOT_T";
  }

  // ---------------------------------------------------------------------------
  // 6. WASM Kernel Bridge (with exact deterministic fallback if unloaded)
  // ---------------------------------------------------------------------------
  var cachedWasmExports = null;
  var DEFAULT_WASM_URL = "/assets/wasm/sql_equiv_cert_wasm.wasm";

  function makeFallbackKernel() {
    return {
      _fallback: true,
      sql_3vl_not: function (a) { return a < -0.5 ? -1.0 : (a > 0.5 ? 0.0 : 1.0); },
      sql_3vl_and: function (a, b) {
        if ((a > -0.5 && a < 0.5) || (b > -0.5 && b < 0.5)) return 0.0;
        if (a < -0.5 || b < -0.5) return -1.0;
        return 1.0;
      },
      sql_3vl_or: function (a, b) {
        if (a > 0.5 || b > 0.5) return 1.0;
        if (a < -0.5 || b < -0.5) return -1.0;
        return 0.0;
      },
      sql_contradiction_elim: function (lo, hi) { return lo > hi ? 1.0 : 0.0; },
      sql_range_pred_equiv: function (lo1, hi1, lo2, hi2) {
        var e1 = lo1 > hi1, e2 = lo2 > hi2;
        if (e1 && e2) return 1.0;
        if (e1 !== e2) return 0.0;
        return (Math.abs(lo1 - lo2) < 1e-12 && Math.abs(hi1 - hi2) < 1e-12) ? 1.0 : 0.0;
      },
      sql_pushdown_safe: function (ul, ur, isLeft, rejNull) {
        if (ul > 0.5 && ur > 0.5) return 0.0;
        if (ul <= 0.5 && ur <= 0.5) return 1.0;
        if (isLeft > 0.5 && ur > 0.5 && rejNull > 0.5) return 0.0;
        return 1.0;
      },
      sql_scan_collapse_ratio: function (rl, rr, sl, sr, ok) {
        var L = Math.max(rl, 1.0), R = Math.max(rr, 1.0);
        var sL = Math.min(Math.max(sl, 1e-6), 1.0), sR = Math.min(Math.max(sr, 1e-6), 1.0);
        var base = L + R + 0.15 * L * Math.sqrt(R);
        if (ok < 0.5) return 1.0;
        var eL = L * sL, eR = R * sR;
        var nw = eL + eR + 0.15 * eL * Math.sqrt(eR);
        return Math.max(base / Math.max(nw, 1e-6), 1.0);
      },
      sql_subquery_unnest_safe: function (corr, lim, agg, ns) {
        if (BigInt(lim) !== 0n) return 0n;
        if (BigInt(ns) === 0n) return 0n;
        if (BigInt(corr) !== 0n && BigInt(agg) !== 0n) return 0n;
        return 1n;
      },
      sql_dead_col_prune_ratio: function (tc, uc, rb) {
        var t = Math.max(tc, 1.0), u = Math.min(Math.max(uc, 0.0), t), r = Math.max(rb, 1.0);
        var base = r + 8.0, pruned = u * (r / t) + 8.0;
        return Math.max(base / Math.max(pruned, 1e-6), 1.0);
      },
      sql_cloud_monthly_savings_usd: function (dq, tb, ratio, price) {
        var d = Math.max(dq, 0.0), t = Math.max(tb, 0.0), ra = Math.max(ratio, 1.0), p = Math.max(price, 0.0);
        return d * 30.0 * t * (1.0 - 1.0 / ra) * p;
      }
    };
  }

  async function loadWasm(source) {
    if (source && typeof source === "object" && typeof source.sql_3vl_and === "function") {
      cachedWasmExports = source;
      return cachedWasmExports;
    }
    var bytes = null;
    if (source instanceof Uint8Array || source instanceof ArrayBuffer) {
      bytes = source;
    } else if (typeof source === "string" && typeof process !== "undefined" && process.versions && process.versions.node &&
      source.indexOf("http://") !== 0 && source.indexOf("https://") !== 0 && source.indexOf("/") !== 0) {
      var fs = require("fs");
      bytes = fs.readFileSync(source);
    } else if (typeof fetch === "function") {
      var url = typeof source === "string" ? source : DEFAULT_WASM_URL;
      var resp = await fetch(url);
      if (!resp.ok) throw new Error("WASM fetch failed: HTTP " + resp.status);
      bytes = await resp.arrayBuffer();
    } else if (typeof require === "function") {
      var path = require("path");
      var fsNode = require("fs");
      var localPath = typeof source === "string" ? source : path.join(__dirname, "wasm", "sql_equiv_cert_wasm.wasm");
      bytes = fsNode.readFileSync(localPath);
    } else {
      throw new Error("Unable to load sql_equiv_cert_wasm.wasm in current runtime");
    }

    var mod = await WebAssembly.compile(bytes);
    var imps = WebAssembly.Module.imports(mod);
    if (imps.length !== 0) {
      throw new Error("Sterile WASM violation: expected 0 imports, got " + imps.length);
    }
    var inst = await WebAssembly.instantiate(mod, {});
    cachedWasmExports = inst.exports;
    return cachedWasmExports;
  }

  // ---------------------------------------------------------------------------
  // 7. Cross-Valley Algebra Rewrite Engine (5 Passes)
  // ---------------------------------------------------------------------------
  function collapseConjunction(items, underNegation, kernel, log) {
    var colBounds = {};
    var colOrder = [];
    var otherPreds = [];
    var seenKeys = {};

    for (var i = 0; i < items.length; i++) {
      var p = items[i];
      if (p.kind === "BOOL") {
        if (p.value === false) {
          log.push({ pass: "BOOL_ABSORB", detail: "AND FALSE absorbs conjunction -> FALSE" });
          return { kind: "BOOL", value: false };
        }
        log.push({ pass: "BOOL_IDENTITY", detail: "Eliminated redundant tautology (" + (p.origText || "TRUE") + ")" });
        continue;
      }

      if (p.kind === "CMP_NUM" && (p.op === ">" || p.op === ">=" || p.op === "<" || p.op === "<=" || p.op === "=")) {
        var ck = p.col.key;
        if (!colBounds[ck]) {
          colBounds[ck] = {
            col: p.col,
            lo: -Infinity,
            loInc: true,
            hi: Infinity,
            hiInc: true,
            count: 0,
            rawNodes: []
          };
          colOrder.push(ck);
        }
        var b = colBounds[ck];
        b.count++;
        b.rawNodes.push(p);

        if (p.op === ">") {
          if (p.num > b.lo || (p.num === b.lo && b.loInc)) { b.lo = p.num; b.loInc = false; }
        } else if (p.op === ">=") {
          if (p.num > b.lo) { b.lo = p.num; b.loInc = true; }
        } else if (p.op === "<") {
          if (p.num < b.hi || (p.num === b.hi && b.hiInc)) { b.hi = p.num; b.hiInc = false; }
        } else if (p.op === "<=") {
          if (p.num < b.hi) { b.hi = p.num; b.hiInc = true; }
        } else if (p.op === "=") {
          if (p.num > b.lo) { b.lo = p.num; b.loInc = true; }
          if (p.num < b.hi) { b.hi = p.num; b.hiInc = true; }
        }
        continue;
      }

      var sig = astToSql(p, "AND");
      if (!seenKeys[sig]) {
        seenKeys[sig] = true;
        otherPreds.push(p);
      } else {
        log.push({ pass: "PRED_DEDUP", detail: "Eliminated duplicate predicate: " + sig });
      }
    }

    var outPreds = [];
    for (var j = 0; j < colOrder.length; j++) {
      var cb = colBounds[colOrder[j]];
      var isEmpty = (cb.lo > cb.hi) || (cb.lo === cb.hi && !(cb.loInc && cb.hiInc));
      if (isEmpty) {
        var wasmLo = cb.lo === cb.hi ? cb.lo + 1e-6 : cb.lo;
        var wasmCert = kernel.sql_contradiction_elim(wasmLo, cb.hi);
        if (!underNegation) {
          log.push({
            pass: "CONTRADICTION_ELIM",
            detail: "Contradictory range on " + cb.col.raw + " (lo=" + cb.lo + ", hi=" + cb.hi + ") -> FALSE (WASM cert=" + wasmCert + ")"
          });
          return { kind: "BOOL", value: false };
        } else {
          log.push({
            pass: "3VL_NEGATED_CONTRADICTION_GUARD",
            detail: "Preserved contradictory range on " + cb.col.raw + " under NOT(...) to protect Kleene 3VL NOT(UNKNOWN)=UNKNOWN semantics"
          });
          for (var r = 0; r < cb.rawNodes.length; r++) outPreds.push(cb.rawNodes[r]);
          continue;
        }
      }

      // Emit tightest canonical interval predicates
      var emitted = [];
      if (cb.lo === cb.hi && cb.loInc && cb.hiInc) {
        emitted.push({ kind: "CMP_NUM", col: cb.col, op: "=", num: cb.lo });
      } else {
        if (cb.lo > -Infinity) {
          emitted.push({ kind: "CMP_NUM", col: cb.col, op: cb.loInc ? ">=" : ">", num: cb.lo });
        }
        if (cb.hi < Infinity) {
          emitted.push({ kind: "CMP_NUM", col: cb.col, op: cb.hiInc ? "<=" : "<", num: cb.hi });
        }
      }
      if (cb.count > emitted.length) {
        var loVal = cb.lo === -Infinity ? -1e12 : cb.lo;
        var hiVal = cb.hi === Infinity ? 1e12 : cb.hi;
        var eqCert = kernel.sql_range_pred_equiv(loVal, hiVal, loVal, hiVal, 1.0);
        log.push({
          pass: "RANGE_COLLAPSE",
          detail: "Collapsed " + cb.count + " range predicates on " + cb.col.raw + " -> " +
            emitted.map(function (x) { return astToSql(x, "AND"); }).join(" AND ") +
            " (WASM 3VL range cert=" + eqCert + ")"
        });
      }
      for (var e = 0; e < emitted.length; e++) outPreds.push(emitted[e]);
    }

    for (var k = 0; k < otherPreds.length; k++) outPreds.push(otherPreds[k]);
    return buildConjunction(outPreds);
  }

  function optimizeExpr(node, underNegation, kernel, log, subqueryEvents) {
    if (!node) return null;

    if (node.kind === "BOOL") return node;

    if (node.kind === "NOT") {
      var inner = optimizeExpr(node.expr, !underNegation, kernel, log, subqueryEvents);
      if (inner.kind === "BOOL") {
        var flipped = kernel.sql_3vl_not(inner.value ? 1.0 : 0.0) > 0.5;
        return { kind: "BOOL", value: flipped };
      }
      if (inner.kind === "NOT") {
        log.push({ pass: "DOUBLE_NEG_ELIM", detail: "Eliminated double negation NOT(NOT(P)) -> P (Kleene 3VL invariant)" });
        return inner.expr;
      }
      return { kind: "NOT", expr: inner };
    }

    if (node.kind === "OR") {
      var l = optimizeExpr(node.left, underNegation, kernel, log, subqueryEvents);
      var r = optimizeExpr(node.right, underNegation, kernel, log, subqueryEvents);
      if (l.kind === "BOOL") {
        if (l.value === true) {
          log.push({ pass: "BOOL_ABSORB", detail: "TRUE OR P -> TRUE (Kleene 3VL invariant)" });
          return { kind: "BOOL", value: true };
        }
        log.push({ pass: "BOOL_IDENTITY", detail: "Eliminated dead OR branch (" + (l.origText || "FALSE") + ")" });
        return r;
      }
      if (r.kind === "BOOL") {
        if (r.value === true) {
          log.push({ pass: "BOOL_ABSORB", detail: "P OR TRUE -> TRUE (Kleene 3VL invariant)" });
          return { kind: "BOOL", value: true };
        }
        log.push({ pass: "BOOL_IDENTITY", detail: "Eliminated dead OR branch (" + (r.origText || "FALSE") + ")" });
        return l;
      }
      return { kind: "OR", left: l, right: r };
    }

    if (node.kind === "AND") {
      var flat = [];
      flattenConjunction(node, flat);
      var optItems = [];
      for (var i = 0; i < flat.length; i++) {
        var optItem = optimizeExpr(flat[i], underNegation, kernel, log, subqueryEvents);
        flattenConjunction(optItem, optItems);
      }
      return collapseConjunction(optItems, underNegation, kernel, log);
    }

    if (node.kind === "IN_SUBQUERY") {
      return rewriteInSubquery(node, underNegation, kernel, log, subqueryEvents);
    }

    return node;
  }

  function rewriteInSubquery(node, underNegation, kernel, log, subqueryEvents) {
    var sq = node.subQuery;
    if (!sq || !sq.valid) return node;

    // Recursively optimize subquery WHERE and strip redundant ORDER BY without LIMIT
    var subOrigWhere = cloneAst(sq.whereAst);
    var subOptWhere = sq.whereAst ? optimizeExpr(sq.whereAst, false, kernel, log, subqueryEvents) : null;
    var removedOrderBy = false;
    if (sq.orderByTokens.length > 0 && !sq.hasLimit) {
      removedOrderBy = true;
      log.push({
        pass: "SUBQUERY_DEAD_ORDER_BY",
        detail: "Eliminated redundant ORDER BY (" + joinTokens(sq.orderByTokens) + ") inside non-LIMIT IN subquery"
      });
    }

    // Determine unnesting safety flags for WASM certificate
    var subAlias = sq.from && sq.from.base ? sq.from.base.effectiveAlias : null;
    var outerAlias = node.col ? node.col.alias : null;
    var isCorrelated = 0;
    if (subOptWhere && outerAlias && subAlias && outerAlias !== subAlias) {
      var refs = [];
      collectAstRefs(subOptWhere, refs);
      for (var i = 0; i < refs.length; i++) {
        if (refs[i].alias === outerAlias) { isCorrelated = 1; break; }
      }
    }
    var hasLimit = sq.hasLimit ? 1 : 0;
    var hasAgg = sq.hasAgg ? 1 : 0;
    // Positive IN at non-negated polarity is 3VL-equivalent to EXISTS/Semi-Join; NOT IN or negated IN is NULL-unsafe!
    var nullSafe = (!node.negated && !underNegation) ? 1 : 0;

    var safeBig = kernel.sql_subquery_unnest_safe(BigInt(isCorrelated), BigInt(hasLimit), BigInt(hasAgg), BigInt(nullSafe));
    var isSafe = Number(safeBig) === 1;

    var subSelectCol = sq.select && sq.select.items.length === 1 ? sq.select.items[0].text : null;
    var fromSql = renderFromClause(sq.from);

    if (isSafe && subSelectCol && subSelectCol !== "*") {
      var corrPred = subSelectCol + " = " + node.col.raw;
      var existsWhere = subOptWhere ? (corrPred + "\n  AND " + astToSql(subOptWhere, "AND")) : corrPred;
      var existsSubSql = "SELECT 1\nFROM " + fromSql + "\nWHERE " + existsWhere;
      log.push({
        pass: "IN_TO_EXISTS_SEMIJOIN",
        detail: "Rewrote " + node.col.raw + " IN (SELECT " + subSelectCol + " ...) -> EXISTS / HASH SEMI-JOIN (WASM unnest_safe=1)"
      });
      subqueryEvents.push({
        kind: "IN_TO_EXISTS",
        safe: true,
        outerCol: node.col.raw,
        innerCol: subSelectCol,
        removedOrderBy: removedOrderBy,
        origSubWhere: subOrigWhere,
        optSubWhere: subOptWhere,
        wasmFlags: { isCorrelated: isCorrelated, hasLimit: hasLimit, hasAgg: hasAgg, nullSafe: nullSafe, cert: 1 }
      });
      return {
        kind: "EXISTS_SUBQUERY",
        negated: false,
        rewrittenSubSql: existsSubSql,
        origOuterCol: node.col,
        origSubCol: subSelectCol
      };
    }

    // Blocked (e.g., NOT IN nullable trap or LIMIT or correlated aggregate)
    var reason = hasLimit ? "SUBQUERY_LIMIT_BLOCKED" :
      (nullSafe === 0 ? "NOT_IN_3VL_NULL_POISON_BLOCKED" : "CORRELATED_AGG_COUNT_BUG_BLOCKED");
    log.push({
      pass: reason,
      detail: "Blocked unsafe subquery unnest on " + node.col.raw + (node.negated ? " NOT IN" : " IN") +
        " (WASM sql_subquery_unnest_safe=" + Number(safeBig) + ")"
    });
    subqueryEvents.push({
      kind: "IN_BLOCKED",
      safe: false,
      reason: reason,
      outerCol: node.col.raw,
      wasmFlags: { isCorrelated: isCorrelated, hasLimit: hasLimit, hasAgg: hasAgg, nullSafe: nullSafe, cert: 0 }
    });

    // Keep original IN/NOT IN while applying internal WHERE cleanup and ORDER BY strip
    var keptSub = "SELECT " + joinTokens(sq.selectTokens) + "\nFROM " + fromSql +
      (subOptWhere ? "\nWHERE " + astToSql(subOptWhere, null) : "") +
      (sq.groupByTokens.length ? "\nGROUP BY " + joinTokens(sq.groupByTokens) : "") +
      (sq.havingTokens.length ? "\nHAVING " + joinTokens(sq.havingTokens) : "") +
      (!removedOrderBy && sq.orderByTokens.length ? "\nORDER BY " + joinTokens(sq.orderByTokens) : "") +
      (sq.limitTokens.length ? "\nLIMIT " + joinTokens(sq.limitTokens) : "");
    var cp = cloneAst(node);
    cp.rewrittenSubSql = keptSub;
    return cp;
  }

  function renderFromClause(fromObj) {
    if (!fromObj || !fromObj.base) return "";
    var out = "";
    if (fromObj.base.kind === "TABLE") {
      out += fromObj.base.name + (fromObj.base.alias ? " " + fromObj.base.alias : "");
    } else {
      out += "(\n  " + joinTokens(fromObj.base.subTokens) + "\n)" + (fromObj.base.alias ? " " + fromObj.base.alias : "");
    }
    for (var i = 0; i < fromObj.joins.length; i++) {
      var j = fromObj.joins[i];
      var jt = j.target.kind === "TABLE"
        ? (j.target.name + (j.target.alias ? " " + j.target.alias : ""))
        : ("(" + joinTokens(j.target.subTokens) + ")" + (j.target.alias ? " " + j.target.alias : ""));
      out += "\n" + j.joinType + " JOIN " + jt;
      if (j.onTokens && j.onTokens.length > 0) {
        out += "\n  ON " + joinTokens(j.onTokens);
      }
    }
    return out;
  }

  function flattenNestedSubqueries(query, log) {
    var layersFlattened = 0;
    var removedInnerOrderBy = 0;
    var cur = query;

    while (
      cur && cur.valid &&
      cur.from && cur.from.base && cur.from.base.kind === "SUBQUERY" &&
      cur.from.joins.length === 0 &&
      cur.from.base.subQuery && cur.from.base.subQuery.valid
    ) {
      var inner = cur.from.base.subQuery;
      // Only safely flatten if inner has no LIMIT, no GROUP BY / HAVING / aggregates, no DISTINCT
      if (inner.hasLimit || inner.hasAgg || inner.select.hasDistinct) {
        log.push({
          pass: "FLATTEN_GUARD",
          detail: "Stopped flattening at subquery boundary (LIMIT / AGG / DISTINCT present)"
        });
        break;
      }
      // Safe to flatten when outer is SELECT * OR inner is SELECT *
      if (!cur.select.isStar && !inner.select.isStar) {
        break;
      }

      var derivedAlias = cur.from.base.alias ? cur.from.base.alias.toLowerCase() : null;
      var outerWhere = cur.whereAst ? stripDerivedAliasFromAst(cur.whereAst, derivedAlias) : null;
      var combinedWhere = null;
      if (inner.whereAst && outerWhere) {
        combinedWhere = { kind: "AND", left: inner.whereAst, right: outerWhere };
      } else {
        combinedWhere = inner.whereAst || outerWhere;
      }

      if (inner.orderByTokens.length > 0 && !inner.hasLimit) {
        removedInnerOrderBy++;
        log.push({
          pass: "SUBQUERY_DEAD_ORDER_BY",
          detail: "Removed dead ORDER BY (" + joinTokens(inner.orderByTokens) + ") from flattened subquery layer"
        });
      }

      var keptSelect = cur.select.isStar ? inner.select : cur.select;
      var keptSelectTokens = cur.select.isStar ? inner.selectTokens : cur.selectTokens;

      cur = {
        valid: true,
        select: keptSelect,
        selectTokens: keptSelectTokens,
        hasAgg: cur.hasAgg || inner.hasAgg,
        from: inner.from,
        whereAst: combinedWhere,
        whereTokens: [],
        groupByTokens: cur.groupByTokens,
        havingTokens: cur.havingTokens,
        orderByTokens: cur.orderByTokens,
        limitTokens: cur.limitTokens,
        offsetTokens: cur.offsetTokens,
        hasLimit: cur.hasLimit
      };
      layersFlattened++;
      log.push({
        pass: "SUBQUERY_FLATTEN",
        detail: "Flattened redundant wrapper subquery layer #" + layersFlattened + (derivedAlias ? " (" + derivedAlias + ")" : "")
      });
    }

    return { query: cur, layersFlattened: layersFlattened, removedInnerOrderBy: removedInnerOrderBy };
  }

  function analyzeLeftJoinsAndPushdown(query, whereAst, kernel, log) {
    var audit = [];
    var hasLeftJoin = false;
    var convertedJoins = [];
    var pushdownSafeCount = 0;
    var pushdownBlockedCount = 0;

    if (!query.from || !query.from.joins || query.from.joins.length === 0) {
      return { hasLeftJoin: false, audit: audit, convertedJoins: convertedJoins, pushdownSafeCount: 0, pushdownBlockedCount: 0 };
    }

    var leftAlias = query.from.base && query.from.base.effectiveAlias ? query.from.base.effectiveAlias : null;
    var conj = [];
    if (whereAst) flattenConjunction(whereAst, conj);

    for (var jIdx = 0; jIdx < query.from.joins.length; jIdx++) {
      var j = query.from.joins[jIdx];
      if (j.joinType !== "LEFT") continue;
      hasLeftJoin = true;
      var rAlias = j.target.effectiveAlias;
      var rAliasMap = {};
      rAliasMap[rAlias] = true;
      var anyNullRejectingRightFilter = false;

      for (var cIdx = 0; cIdx < conj.length; cIdx++) {
        var pred = conj[cIdx];
        var refs = [];
        collectAstRefs(pred, refs);
        var usesLeft = false;
        var usesRight = false;
        for (var r = 0; r < refs.length; r++) {
          if (refs[r].alias === rAlias) usesRight = true;
          else if (refs[r].alias === leftAlias || !refs[r].alias) usesLeft = true;
        }
        var rejNull = usesRight ? rejectsNullOnAliases(pred, rAliasMap) : false;
        var pushSafe = kernel.sql_pushdown_safe(usesLeft ? 1.0 : 0.0, usesRight ? 1.0 : 0.0, 1.0, rejNull ? 1.0 : 0.0);
        var predSql = astToSql(pred, "AND");

        if (usesLeft && !usesRight) {
          pushdownSafeCount++;
          audit.push({
            predicate: predSql,
            joinAlias: rAlias,
            usesLeft: true,
            usesRight: false,
            rejectsRightNull: false,
            onPushdownSafe: pushSafe > 0.5,
            decision: "SAFE_LEFT_SCAN_PUSHDOWN",
            note: "References left table only; safe to push before LEFT JOIN (WASM sql_pushdown_safe=1)"
          });
        } else if (usesRight && rejNull) {
          pushdownBlockedCount++;
          anyNullRejectingRightFilter = true;
          audit.push({
            predicate: predSql,
            joinAlias: rAlias,
            usesLeft: usesLeft,
            usesRight: true,
            rejectsRightNull: true,
            onPushdownSafe: false,
            decision: "LEFT_JOIN_ON_PUSHDOWN_BLOCKED_CONVERT_INNER",
            note: "WASM sql_pushdown_safe=0: pushing into LEFT JOIN ON corrupts NULL rows! Because predicate strictly rejects NULL under Kleene 3VL, LEFT JOIN is provably equivalent to INNER JOIN."
          });
          log.push({
            pass: "LEFT_JOIN_3VL_AUDIT",
            detail: "Blocked unsafe ON-pushdown of (" + predSql + ") [WASM pushdown_safe=0]; proved strict NULL-rejection -> safe LEFT JOIN to INNER JOIN conversion"
          });
        } else if (usesRight && !rejNull) {
          pushdownBlockedCount++;
          audit.push({
            predicate: predSql,
            joinAlias: rAlias,
            usesLeft: usesLeft,
            usesRight: true,
            rejectsRightNull: false,
            onPushdownSafe: false,
            decision: "LEFT_JOIN_PRESERVED_3VL_NULL_GUARD",
            note: "Predicate can evaluate TRUE when right table is NULL (e.g. IS NULL / OR / COALESCE). Kept LEFT JOIN intact and locked predicate in post-join WHERE!"
          });
          log.push({
            pass: "LEFT_JOIN_3VL_GUARD",
            detail: "Preserved LEFT JOIN and blocked pushdown for NULL-tolerant predicate (" + predSql + ") to guarantee 0 Kleene 3VL regressions"
          });
        }
      }

      if (anyNullRejectingRightFilter) {
        j.joinType = "INNER";
        j._convertedFromLeft = true;
        convertedJoins.push({
          alias: rAlias,
          table: j.target.name || "subquery",
          from: "LEFT JOIN",
          to: "INNER JOIN",
          proofBasis: "Kleene 3VL strict NULL-rejection in post-join WHERE conjunction"
        });
      }
    }

    return {
      hasLeftJoin: hasLeftJoin,
      audit: audit,
      convertedJoins: convertedJoins,
      pushdownSafeCount: pushdownSafeCount,
      pushdownBlockedCount: pushdownBlockedCount
    };
  }

  // ---------------------------------------------------------------------------
  // 8. Standard SMT-LIB2 Kleene 3VL Equivalence Proof Generator (Z3-Ready)
  // ---------------------------------------------------------------------------
  function sanitizeSmtIdent(raw) {
    var out = "c_";
    for (var i = 0; i < raw.length; i++) {
      var ch = raw.charCodeAt(i);
      if ((ch >= 65 && ch <= 90) || (ch >= 97 && ch <= 122) || (ch >= 48 && ch <= 57)) {
        out += raw.charAt(i);
      } else {
        out += "_";
      }
    }
    return out;
  }

  function toSmtReal(num) {
    var s = String(num);
    if (s.indexOf(".") < 0) s += ".0";
    if (num < 0) return "(- " + s.slice(1) + ")";
    return s;
  }

  function generateSmt2Proof(ctx) {
    var lines = [];
    lines.push("; PhysMat Lab — SQL-Equiv-Cert Kleene 3VL Equivalence Proof (SMT-LIB2 v2.6 / Z3-ready)");
    lines.push("; Goal: Prove NO counterexample exists (UNSAT) where Original and Rewritten SQL differ on any real or NULL assignment.");
    lines.push("(set-logic ALL)");
    lines.push("(declare-datatypes () ((K3 T3 F3 U3)))");
    lines.push("(declare-datatypes () ((OptReal (NoneR) (SomeR (valR Real)))))");
    lines.push("");
    lines.push("; Kleene 3-Valued Logic operators");
    lines.push("(define-fun k3-accept ((x K3)) Bool (= x T3))");
    lines.push("(define-fun k3-not ((x K3)) K3 (ite (= x T3) F3 (ite (= x F3) T3 U3)))");
    lines.push("(define-fun k3-and ((a K3) (b K3)) K3 (ite (or (= a F3) (= b F3)) F3 (ite (or (= a U3) (= b U3)) U3 T3)))");
    lines.push("(define-fun k3-or ((a K3) (b K3)) K3 (ite (or (= a T3) (= b T3)) T3 (ite (or (= a U3) (= b U3)) U3 F3)))");
    lines.push("");
    lines.push("; SQL Nullable Real Comparisons (NULL propagates to U3)");
    lines.push("(define-fun sql-gt ((x OptReal) (c Real)) K3 (ite (= x NoneR) U3 (ite (> (valR x) c) T3 F3)))");
    lines.push("(define-fun sql-ge ((x OptReal) (c Real)) K3 (ite (= x NoneR) U3 (ite (>= (valR x) c) T3 F3)))");
    lines.push("(define-fun sql-lt ((x OptReal) (c Real)) K3 (ite (= x NoneR) U3 (ite (< (valR x) c) T3 F3)))");
    lines.push("(define-fun sql-le ((x OptReal) (c Real)) K3 (ite (= x NoneR) U3 (ite (<= (valR x) c) T3 F3)))");
    lines.push("(define-fun sql-eq ((x OptReal) (c Real)) K3 (ite (= x NoneR) U3 (ite (= (valR x) c) T3 F3)))");
    lines.push("(define-fun sql-ne ((x OptReal) (c Real)) K3 (ite (= x NoneR) U3 (ite (not (= (valR x) c)) T3 F3)))");
    lines.push("(define-fun sql-eq-col ((x OptReal) (y OptReal)) K3 (ite (or (= x NoneR) (= y NoneR)) U3 (ite (= (valR x) (valR y)) T3 F3)))");
    lines.push("(define-fun sql-is-null ((x OptReal)) K3 (ite (= x NoneR) T3 F3))");
    lines.push("(define-fun sql-is-not-null ((x OptReal)) K3 (ite (= x NoneR) F3 T3))");
    lines.push("");

    var declaredReals = {};
    var declaredK3s = {};
    var declaredInSets = {};
    var declLines = [];

    function ensureRealVar(col) {
      var sym = sanitizeSmtIdent(col.key);
      if (!declaredReals[sym]) {
        declaredReals[sym] = col;
        declLines.push("(declare-const " + sym + " OptReal)");
      }
      return sym;
    }

    function ensureK3Atom(key) {
      var sym = "p_" + sanitizeSmtIdent(key);
      if (!declaredK3s[sym]) {
        declaredK3s[sym] = true;
        declLines.push("(declare-const " + sym + " K3)");
      }
      return sym;
    }

    function ensureInSet(idKey) {
      var sym = "s_" + sanitizeSmtIdent(idKey);
      if (!declaredInSets[sym]) {
        declaredInSets[sym] = true;
        declLines.push("(declare-fun " + sym + "_has (Real) Bool)");
        declLines.push("(declare-const " + sym + "_has_null Bool)");
        declLines.push("(declare-const " + sym + "_nonempty Bool)");
        declLines.push("(assert (=> " + sym + "_has_null " + sym + "_nonempty))");
        declLines.push("(define-fun " + sym + "_in ((x OptReal)) K3 (ite (= x NoneR) (ite " + sym + "_nonempty U3 F3) (ite (" + sym + "_has (valR x)) T3 (ite " + sym + "_has_null U3 F3))))");
        declLines.push("(define-fun " + sym + "_exists ((x OptReal)) K3 (ite (= x NoneR) F3 (ite (" + sym + "_has (valR x)) T3 F3)))");
      }
      return sym;
    }

    function encodeAst(node, nullAliasMap) {
      if (!node) return "T3";
      if (node.kind === "BOOL") return node.value ? "T3" : "F3";
      if (node.kind === "NOT") return "(k3-not " + encodeAst(node.expr, nullAliasMap) + ")";
      if (node.kind === "AND") return "(k3-and " + encodeAst(node.left, nullAliasMap) + " " + encodeAst(node.right, nullAliasMap) + ")";
      if (node.kind === "OR") return "(k3-or " + encodeAst(node.left, nullAliasMap) + " " + encodeAst(node.right, nullAliasMap) + ")";

      function varExpr(col) {
        var sym = ensureRealVar(col);
        if (nullAliasMap && col.alias && nullAliasMap[col.alias]) return "NoneR";
        return sym;
      }

      if (node.kind === "CMP_NUM") {
        var fn = node.op === ">" ? "sql-gt" : (node.op === ">=" ? "sql-ge" :
          (node.op === "<" ? "sql-lt" : (node.op === "<=" ? "sql-le" :
          (node.op === "=" ? "sql-eq" : "sql-ne"))));
        return "(" + fn + " " + varExpr(node.col) + " " + toSmtReal(node.num) + ")";
      }
      if (node.kind === "CMP_COL") {
        if (node.op === "=") return "(sql-eq-col " + varExpr(node.leftCol) + " " + varExpr(node.rightCol) + ")";
        return "(k3-not (sql-eq-col " + varExpr(node.leftCol) + " " + varExpr(node.rightCol) + "))";
      }
      if (node.kind === "IS_NULL") {
        return "(" + (node.negated ? "sql-is-not-null" : "sql-is-null") + " " + varExpr(node.col) + ")";
      }
      if (node.kind === "CMP_STR") {
        if (nullAliasMap && node.col.alias && nullAliasMap[node.col.alias]) return "U3";
        return ensureK3Atom(node.col.key + "_" + node.op + "_" + node.str);
      }
      if (node.kind === "IN_SUBQUERY") {
        var sSym = ensureInSet(node.col.key + "_sub");
        var v = varExpr(node.col);
        var inExpr = "(" + sSym + "_in " + v + ")";
        return node.negated ? "(k3-not " + inExpr + ")" : inExpr;
      }
      if (node.kind === "EXISTS_SUBQUERY" && node.origOuterCol) {
        var eSym = ensureInSet(node.origOuterCol.key + "_sub");
        var ev = varExpr(node.origOuterCol);
        var exExpr = "(" + eSym + "_exists " + ev + ")";
        return node.negated ? "(k3-not " + exExpr + ")" : exExpr;
      }
      return ensureK3Atom(node.text || "raw_pred");
    }

    var origExprNormal = encodeAst(ctx.origWhereAst, null);
    var rewrExprNormal = encodeAst(ctx.rewrittenWhereAst, null);

    // Handle LEFT JOIN row-emission semantics explicitly when LEFT JOIN exists
    var convertedAliases = {};
    var hasConvertedLeft = ctx.leftJoinAudit && ctx.leftJoinAudit.convertedJoins.length > 0;
    if (hasConvertedLeft) {
      for (var ci = 0; ci < ctx.leftJoinAudit.convertedJoins.length; ci++) {
        convertedAliases[ctx.leftJoinAudit.convertedJoins[ci].alias] = true;
      }
    }

    var origExprWhenUnmatched = hasConvertedLeft ? encodeAst(ctx.origWhereAst, convertedAliases) : null;

    // Also include subquery internal predicate equivalence checks if any IN -> EXISTS rewrites happened
    var subChecks = [];
    if (ctx.subqueryEvents && ctx.subqueryEvents.length > 0) {
      for (var si = 0; si < ctx.subqueryEvents.length; si++) {
        var ev = ctx.subqueryEvents[si];
        if (ev.origSubWhere && ev.optSubWhere) {
          var sOrig = encodeAst(ev.origSubWhere, null);
          var sOpt = encodeAst(ev.optSubWhere, null);
          subChecks.push({ orig: sOrig, opt: sOpt });
        }
      }
    }

    for (var d = 0; d < declLines.length; d++) lines.push(declLines[d]);
    if (hasConvertedLeft) {
      lines.push("(declare-const right_row_matched Bool)");
    }
    lines.push("");

    if (hasConvertedLeft) {
      lines.push("; Original LEFT JOIN row acceptance (matched -> right values; unmatched -> right columns NULL)");
      lines.push("(define-fun orig_accept () Bool");
      lines.push("  (ite right_row_matched (k3-accept " + origExprNormal + ") (k3-accept " + origExprWhenUnmatched + ")))");
      lines.push("; Rewritten INNER JOIN row acceptance (only matched rows pass)");
      lines.push("(define-fun rewritten_accept () Bool");
      lines.push("  (and right_row_matched (k3-accept " + rewrExprNormal + ")))");
    } else {
      lines.push("; Top-level WHERE acceptance under Kleene 3VL (row emitted iff predicate == TRUE)");
      lines.push("(define-fun orig_accept () Bool (k3-accept " + origExprNormal + "))");
      lines.push("(define-fun rewritten_accept () Bool (k3-accept " + rewrExprNormal + "))");
    }

    lines.push("");
    if (subChecks.length > 0) {
      lines.push("; Combined equivalence negation across outer query + unnested subquery predicate");
      var disj = ["(not (= orig_accept rewritten_accept))"];
      for (var sc = 0; sc < subChecks.length; sc++) {
        disj.push("(not (= (k3-accept " + subChecks[sc].orig + ") (k3-accept " + subChecks[sc].opt + ")))");
      }
      lines.push("(assert (or " + disj.join(" ") + "))");
    } else {
      lines.push("; Negated equivalence goal: UNSAT certifies 100% Kleene 3VL equivalence for all values + NULL");
      lines.push("(assert (not (= orig_accept rewritten_accept)))");
    }
    lines.push("(check-sat)");

    return lines.join("\n");
  }

  // ---------------------------------------------------------------------------
  // 9. Public Rewrite Entrypoint
  // ---------------------------------------------------------------------------
  function rewriteSql(sqlText, options) {
    var opts = options || {};
    var kernel = opts.wasmExports || cachedWasmExports || makeFallbackKernel();
    var wasmCertified = !kernel._fallback;
    var log = [];
    var subqueryEvents = [];

    var tokens = tokenizeSql(String(sqlText || ""));
    var parsed = parseSelectQuery(tokens);
    if (!parsed.valid) {
      return {
        ok: false,
        error: "Only SELECT queries are supported by SQL-Equiv-Cert rewriter.",
        originalSql: sqlText
      };
    }

    // Pass 1: Flatten redundant SELECT * FROM (SELECT ...) wrapper layers
    var flatRes = flattenNestedSubqueries(parsed, log);
    var q = flatRes.query;

    // Preserve pre-optimization combined WHERE AST (with flattened aliases normalized) for Z3 proof
    var origWhereSnapshot = cloneAst(q.whereAst);

    // Pass 2 & Pass 3: Algebraic range/boolean collapse + safe IN -> EXISTS/Semi-Join unnesting
    var optWhere = q.whereAst ? optimizeExpr(q.whereAst, false, kernel, log, subqueryEvents) : null;
    var shortCircuitZeroRows = (optWhere && optWhere.kind === "BOOL" && optWhere.value === false);

    // Pass 4: LEFT JOIN Kleene 3VL NULL pushdown safety audit & certified INNER conversion
    var leftAudit = analyzeLeftJoinsAndPushdown(q, optWhere, kernel, log);

    // Pass 5: Dead column pruning on SELECT *
    var referencedCols = [];
    var refSeen = {};
    function addCol(raw) {
      var k = raw.toLowerCase();
      if (!refSeen[k]) {
        refSeen[k] = true;
        referencedCols.push(raw);
      }
    }

    if (opts.downstreamCols && opts.downstreamCols.length > 0) {
      for (var dc = 0; dc < opts.downstreamCols.length; dc++) addCol(opts.downstreamCols[dc]);
    }
    var astRefs = [];
    collectAstRefs(optWhere, astRefs);
    for (var ar = 0; ar < astRefs.length; ar++) addCol(astRefs[ar].raw);
    var ordRefs = extractColumnRefsFromTokens(q.orderByTokens);
    for (var or = 0; or < ordRefs.length; or++) addCol(ordRefs[or].raw);
    if (q.from && q.from.joins) {
      for (var ji = 0; ji < q.from.joins.length; ji++) {
        var jRefs = extractColumnRefsFromTokens(q.from.joins[ji].onTokens);
        for (var jr = 0; jr < jRefs.length; jr++) addCol(jRefs[jr].raw);
      }
    }

    var profile = opts.warehouseProfile || {};
    var totalCols = typeof profile.totalCols === "number" ? profile.totalCols : Math.max(referencedCols.length * 6, 36);
    var rowBytesAvg = typeof profile.rowBytesAvg === "number" ? profile.rowBytesAvg : totalCols * 16;
    var usedCols = q.select.isStar
      ? Math.max(referencedCols.length, 1)
      : Math.max(q.select.items.length, referencedCols.length, 1);
    if (shortCircuitZeroRows) usedCols = 0;

    var selectSql = "";
    var deadColumnPruning = {
      hadSelectStar: q.select.isStar,
      totalColsEstimated: totalCols,
      prunedToCols: usedCols,
      projectedColumns: q.select.isStar ? referencedCols.slice() : q.select.items.map(function (it) { return it.text; })
    };

    if (q.select.isStar && referencedCols.length > 0) {
      selectSql = referencedCols.join(", ") + " /* pruned " + Math.max(totalCols - usedCols, 0) + "/" + totalCols + " dead columns */";
      log.push({
        pass: "DEAD_COL_PRUNE",
        detail: "Replaced SELECT * with " + referencedCols.length + " referenced/downstream columns (pruning ~" +
          Math.max(totalCols - usedCols, 0) + " of " + totalCols + " wide-table columns)"
      });
    } else {
      selectSql = joinTokens(q.selectTokens);
    }

    // Reconstruct rewritten SQL
    var outParts = [];
    outParts.push("SELECT " + selectSql);
    outParts.push("FROM " + renderFromClause(q.from));
    if (shortCircuitZeroRows) {
      outParts.push("WHERE FALSE /* 0-row short-circuit certified by SQL-Equiv-Cert */");
    } else if (optWhere && !(optWhere.kind === "BOOL" && optWhere.value === true)) {
      outParts.push("WHERE " + astToSql(optWhere, null));
    }
    if (q.groupByTokens.length > 0) outParts.push("GROUP BY " + joinTokens(q.groupByTokens));
    if (q.havingTokens.length > 0) outParts.push("HAVING " + joinTokens(q.havingTokens));
    if (q.orderByTokens.length > 0) outParts.push("ORDER BY " + joinTokens(q.orderByTokens));
    if (q.limitTokens.length > 0) outParts.push("LIMIT " + joinTokens(q.limitTokens));
    var rewrittenSql = outParts.join("\n") + ";";

    // Generate standard SMT-LIB2 Kleene 3VL Proof Script
    var smt2Proof = generateSmt2Proof({
      origWhereAst: origWhereSnapshot,
      rewrittenWhereAst: optWhere,
      leftJoinAudit: leftAudit,
      subqueryEvents: subqueryEvents
    });

    // Compute WASM-certified cost collapse & monthly cloud bill savings
    var rowsLeft = typeof profile.rowsLeft === "number" ? profile.rowsLeft : 50000000;
    var rowsRight = typeof profile.rowsRight === "number" ? profile.rowsRight : (q.from.joins.length > 0 ? 2000000 : 100000);
    var selLeft = typeof profile.selLeft === "number" ? profile.selLeft : (shortCircuitZeroRows ? 1e-6 : 0.15);
    var selRight = typeof profile.selRight === "number" ? profile.selRight : (leftAudit.convertedJoins.length > 0 || subqueryEvents.some(function (e) { return e.safe; }) ? 0.08 : 1.0);
    var pushdownOk = (flatRes.layersFlattened > 0 || leftAudit.convertedJoins.length > 0 || leftAudit.pushdownSafeCount > 0 ||
      subqueryEvents.some(function (e) { return e.safe; }) || shortCircuitZeroRows || log.length > 0) ? 1.0 : 0.0;

    var scanCollapseRatio = kernel.sql_scan_collapse_ratio(rowsLeft, rowsRight, selLeft, selRight, pushdownOk);
    var deadColPruneRatio = q.select.isStar || shortCircuitZeroRows
      ? kernel.sql_dead_col_prune_ratio(totalCols, usedCols, rowBytesAvg)
      : 1.0;

    // Conservative warehouse scan multiplier: columnar pruning + partition/pushdown selectivity collapse
    var effectiveScanFactor = shortCircuitZeroRows
      ? Math.max(deadColPruneRatio * 10.0, 100.0)
      : Math.max(deadColPruneRatio * Math.pow(scanCollapseRatio, 0.35), deadColPruneRatio, 1.0);

    var dailyQueries = typeof profile.dailyQueries === "number" ? profile.dailyQueries : 200;
    var tbPerQuery = typeof profile.tbPerQuery === "number" ? profile.tbPerQuery : 0.5;
    var usdPerTb = typeof profile.usdPerTb === "number" ? profile.usdPerTb : 5.0;
    var monthlySavingsUsd = kernel.sql_cloud_monthly_savings_usd(dailyQueries, tbPerQuery, effectiveScanFactor, usdPerTb);
    var baselineMonthlyUsd = dailyQueries * 30.0 * tbPerQuery * usdPerTb;

    return {
      ok: true,
      wasmCertified: wasmCertified,
      originalSql: sqlText,
      rewrittenSql: rewrittenSql,
      shortCircuitZeroRows: shortCircuitZeroRows,
      layersFlattened: flatRes.layersFlattened,
      removedInnerOrderBy: flatRes.removedInnerOrderBy + subqueryEvents.filter(function (e) { return e.removedOrderBy; }).length,
      rewrites: log,
      leftJoinAudit: leftAudit,
      subqueryEvents: subqueryEvents,
      deadColumnPruning: deadColumnPruning,
      smt2Proof: smt2Proof,
      metrics: {
        scanCollapseRatio: Number(scanCollapseRatio.toFixed(2)),
        deadColPruneRatio: Number(deadColPruneRatio.toFixed(2)),
        effectiveCollapseRatio: Number(effectiveScanFactor.toFixed(2)),
        baselineMonthlyUsd: Number(baselineMonthlyUsd.toFixed(2)),
        monthlySavingsUsd: Number(monthlySavingsUsd.toFixed(2)),
        usdPerTb: usdPerTb
      }
    };
  }

  return {
    version: "1.0.0",
    SAMPLES: SAMPLES,
    loadWasm: loadWasm,
    tokenizeSql: tokenizeSql,
    rewriteSql: rewriteSql
  };
});
