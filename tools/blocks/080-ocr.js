// OCR results are stored one field per number, never one character per
// number, so a scanned key can hold multiple letters on one question.

must(
  "ocr-key-fallback",
  "const Pe=q.data.text.replace(/\\s+/g,\"\").toUpperCase().replace(/[^ABCDE]/g,\"\").substring(0,F);",
  "const Pe=SDN04_PAD(SDN04_KEYIN(q.data.text),F);");

must(
  "ocr-key-toast-a",
  "Ne(`Berhasil membaca ${Pe.length} jawaban!`)",
  "Ne(`Berhasil membaca ${SDN04_SPLIT(Pe,F).filter(function(x){return SDN04_CANON(x)!==\"-\"}).length} nomor!`)");

must(
  "ocr-key-toast-b",
  "Ne(`Berhasil membaca ${pe.length} jawaban!`)",
  "Ne(`Berhasil membaca ${SDN04_SPLIT(pe,F).filter(function(x){return SDN04_CANON(x)!==\"-\"}).length} nomor!`)");
