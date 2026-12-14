/* Multi-answer helpers for the SDN Klumprit 04 LJK app.
 *
 * Storage format: one field per question number, separated by "-".
 *   "A-B-CD-E--"                -> numbers 1..6, number 3 has answers C and D
 * A field may hold 1..5 letters (sorted, unique) or "-" when unanswered.
 * A key typed by the teacher may also use whitespace separation or "+"
 * ("A B CD E", "ABC D+E"), which SDN04_TOK understands.
 */
var SDN04_LETTERS = ["A", "B", "C", "D", "E"],

  /* Keeps only answer characters; "-" survives as the skip marker. */
  SDN04_SANITIZE = function (s) {
    return String(s || "").toUpperCase().replace(/[^A-E\-\s\+\/]/g, "");
  },

  /* Normalises what a teacher types into the storage alphabet.
   * "A dan C" -> "A+C", "A, B, C" -> "A+B+C", "Semua benar" -> "ABCDE". */
  SDN04_INPUT = function (raw) {
    return SDN04_SANITIZE(
      String(raw || "")
        .toUpperCase()
        .replace(/SEMUA\s+PILIHAN\s+BENAR|SEMUA\s+JAWABAN\s+BENAR|SEMUA\s+BENAR/g, "ABCDE")
        .replace(/\bDAN\b|\bSERTA\b|&/g, "+")
        .replace(/[,.;]/g, "+")
        .replace(/\s*\+\s*/g, "+")
    );
  },

  /* Accepts anything a teacher pastes: a numbered list copied from the key
   * sheet ("1. B  6. A, B, C") or a plain run ("A B CD E"). */
  SDN04_KEYIN = function (raw) {
    var s = String(raw || "");
    if (/\d{1,2}\s*[.):]\s*[A-E]/i.test(s)) {
      var toks = SDN04_TOKENS(s),
        max = 0;
      toks.forEach(function (t) {
        if (t.no && t.no > max) max = t.no;
      });
      var numbered = toks.filter(function (t) {
        return t.no;
      }).length;
      if (max > 0 && numbered >= 2) {
        var rows = Array(max).fill("-");
        toks.forEach(function (t) {
          if (t.no && t.no >= 1 && t.no <= max) rows[t.no - 1] = t.ans;
        });
        return SDN04_JOIN(rows);
      }
    }
    return SDN04_INPUT(s);
  },

  /* Tokenises a raw key/answer string into one entry per number.
   * Accepts "A B CD", "A-B-CD", "ABCCD+E" and numbered pastes
   * ("1. B  6. A, B, C") which are expanded onto their real positions. */
  SDN04_TOK = function (s) {
    var raw0 = String(s || "");
    if (/\d{1,2}\s*[.):]\s*[A-E]/i.test(raw0)) {
      var toks = SDN04_TOKENS(raw0),
        max = 0;
      toks.forEach(function (t) {
        if (t.no && t.no > max) max = t.no;
      });
      if (max > 0) {
        var rows = Array(max).fill("-");
        toks.forEach(function (t) {
          if (t.no && t.no >= 1 && t.no <= max) rows[t.no - 1] = t.ans;
        });
        return rows;
      }
    }
    var raw = SDN04_INPUT(raw0).replace(/\s+/g, " ").trim();
    if (raw === "") return [];
    if (raw.indexOf("-") >= 0) {
      return raw.split("-").map(function (t) {
        return t.replace(/[\s\+\/]/g, "");
      });
    }
    if (/\s/.test(raw)) {
      return raw
        .split(" ")
        .map(function (t) {
          return t.replace(/[\+\/]/g, "").trim();
        })
        .filter(function (t) {
          return t.length > 0;
        });
    }
    var out = [],
      cur = "";
    for (var i = 0; i < raw.length; i++) {
      var c = raw[i];
      if (c === "+" || c === "/") {
        cur += String(raw[i + 1] || "");
        i++;
        continue;
      }
      if (cur) {
        out.push(cur);
        cur = "";
      }
      cur = c;
    }
    if (cur) out.push(cur);
    return out;
  },

SDN04_SORT = function (s) {
    return String(s || "")
      .toUpperCase()
      .split("")
      .filter(function (c) {
        return SDN04_LETTERS.indexOf(c) >= 0;
      })
      .filter(function (c, i, a) {
        return a.indexOf(c) === i;
      })
      .sort()
      .join("");
  },

  /* Canonical form of a single field: "DC" -> "CD", "" -> "-". */
  SDN04_CANON = function (s) {
    var t = SDN04_SORT(s);
    return t === "" ? "-" : t;
  },

  SDN04_OPTIONS = function (s) {
    var c = SDN04_CANON(s);
    return c === "-" ? [] : c.split("");
  },

  SDN04_IS_MULTI = function (s) {
    return SDN04_OPTIONS(s).length > 1;
  },

  SDN04_IS_EMPTY = function (s) {
    return SDN04_CANON(s) === "-";
  },

  SDN04_COUNT = function (s) {
    return SDN04_OPTIONS(s).length;
  },

  /* A number is correct only when the whole answer set matches. */
  SDN04_CHECK = function (k, a) {
    var x = SDN04_CANON(k),
      y = SDN04_CANON(a);
    return x !== "-" && y !== "-" && x === y;
  },

  SDN04_ANS = function (s) {
    var o = SDN04_OPTIONS(s);
    return o.length === 0 ? "–" : o.join("+");
  },

  SDN04_HUMAN = function (s, total) {
    return SDN04_SPLIT(s, total)
      .map(function (x) {
        return SDN04_ANS(x);
      })
      .join(" ");
  },

  SDN04_ROWS = function (s) {
    return SDN04_TOK(s).map(SDN04_CANON);
  },

  SDN04_SPLIT = function (s, total) {
    var r = SDN04_ROWS(s);
    if (r.length > total) r = r.slice(0, total);
    while (r.length < total) r.push("-");
    return r;
  },

  SDN04_KEYLEN = function (s) {
    return SDN04_TOK(s).length;
  },

  /* Compact ("ABC") only when every number holds exactly one letter, otherwise
   * the dash form, so the result always splits back into the same fields.
   * (A compact string with a padded "-" would re-read as one giant field.) */
  SDN04_JOIN = function (rows) {
    var all =
      rows.length > 0 &&
      rows.every(function (x) {
        var c = SDN04_CANON(x);
        return c.length === 1 && c !== "-";
      });
    return rows
      .map(function (x) {
        var c = SDN04_CANON(x);
        return all ? c : c === "-" ? "" : c;
      })
      .join(all ? "" : "-");
  },

  SDN04_PAD = function (s, total) {
    return SDN04_JOIN(SDN04_SPLIT(s, total));
  },

  SDN04_ROW = function (s, i) {
    return SDN04_CANON(SDN04_TOK(s)[i] || "-");
  },

  /* Toggles a letter on one number (multi answer board). */
  SDN04_SET = function (s, total, index, letter) {
    var rows = SDN04_SPLIT(s, total),
      cur = rows[index - 1] || "-";
    if (!letter || letter === "-") cur = "-";
    else {
      var o = SDN04_OPTIONS(cur),
        has = o.indexOf(letter) >= 0;
      cur =
        has && o.length > 1
          ? SDN04_CANON(
              o
                .filter(function (c) {
                  return c !== letter;
                })
                .join("")
            )
          : has
            ? letter
            : SDN04_CANON(cur + letter);
    }
    rows[index - 1] = cur;
    return SDN04_JOIN(rows);
  },

  SDN04_FILLED = function (s, total) {
    var r = SDN04_SPLIT(s, total);
    for (var i = 0; i < total; i++) if (r[i] === "-") return false;
    return true;
  },

  /* True when the raw text clearly separates numbers (space, dash, "+"),
   * i.e. it is safe to pad it out to F numbers while typing. */
  SDN04_IS_MULTI_SRC = function (raw) {
    var t = SDN04_TOK(raw);
    return t.some(function (x) {
      return SDN04_CANON(x).length > 1;
    });
  },

  /* Parses "1. B  6. A, B, C  27. Semua benar" or "A dan C" style keys. */
  SDN04_TOKENS = function (raw) {
    var h = String(raw || "")
        .toUpperCase()
        .replace(/[\r\t]/g, " ")
        .replace(/SEMUA\s+(?:PILIHAN\s+|JAWABAN\s+)?BENAR/g, "ABCDE")
        .replace(/\bDAN\b|\bSERTA\b|&/g, ","),
      out = [],
      rx = /(\d{1,2})\s*[.):\]\-]\s*([A-E](?:[\s,+.\/]*[A-E])*)/g,
      mm;
    while ((mm = rx.exec(h)) !== null) {
      var ans = SDN04_CANON(mm[2]);
      if (ans !== "-") out.push({ no: parseInt(mm[1], 10), ans: ans });
    }
    if (out.length > 0) return out;
    var skip = [
      "KUNCI", "JAWABAN", "MATA", "PELAJARAN", "KELAS", "SEMESTER", "NAMA",
      "SISWA", "SEKOLAH", "NILAI", "GURU", "NIP", "LEMBAR", "KOMPUTER", "LJK",
      "SDN", "KLUMPRIT", "PILIHAN", "GANDA", "UTAMA", "REMEDIAL", "TRYOUT",
      "UJIAN", "SOAL", "NOMOR", "INSTRUKSI", "PETUNJUK", "TAHUN", "AJARAN",
      "TANGGAL", "WAKTU", "URAIAN", "ASESMEN", "SUMATIF", "AKHIR", "DASAR",
      "PENDIDIKAN", "KEBUDAYAAN", "PEMERINTAH", "KABUPATEN", "CILACAP",
      "DINAS", "KECAMATAN", "BENAR", "SALAH", "SEMUA",
    ];
    h.split(/\s+/).forEach(function (w) {
      var letters = w.replace(/[^A-E]/g, ""),
        word = w.replace(/[^A-Z]/g, "");
      if (!letters || skip.indexOf(word) >= 0) return;
      letters.split("").forEach(function (c) {
        out.push({ no: null, ans: c });
      });
    });
    return out;
  },

  /* Builds a full key of `total` numbers from pasted/OCR text. */
  SDN04_OCR = function (raw, total) {
    var rows = Array(total).fill("-"),
      toks = SDN04_TOKENS(raw),
      numbered = 0,
      seq = [];
    toks.forEach(function (t) {
      if (t.no && t.no >= 1 && t.no <= total) {
        rows[t.no - 1] = t.ans;
        numbered++;
      } else if (!t.no && t.ans) seq.push(t.ans);
    });
    if (numbered >= 3 || (total < 5 && numbered >= 1) || seq.length === 0) return rows;
    var letters = seq
        .join("")
        .replace(/[^A-E]/g, "")
        .split(""),
      pad = Array(total).fill("-");
    for (var i = 0; i < total && i < letters.length; i++) pad[i] = letters[i];
    return pad;
  };
