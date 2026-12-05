import assert from "node:assert/strict";
import test from "node:test";
import { renderMarkdown } from "../core/markdown.mjs";

test("journal comment markers are hidden and legacy expense IDs are not rendered", () => {
  const html = renderMarkdown("### 소비 내역\n\n<!-- journal-expenses:start -->\n| ID | 항목 | 분류 | 금액(원) | 결제수단 |\n|---|---|---|---:|---|\n| 20261205-1552 | 부산→서울 KTX | 교통 | 108400 | 카드 |\n<!-- journal-expenses:end -->\n\n합계 108400원");
  assert.doesNotMatch(html, /journal-expenses|20261205-1552|결제수단/);
  assert.match(html, /expense-table/);
  assert.match(html, /부산→서울 KTX/);
  assert.match(html, /108400/);
  assert.match(html, /합계 108400원/);
});
test("comments between blocks and inline comments are omitted, suffix retained", () => {
  const html = renderMarkdown("첫 문장\n<!-- hidden\nsecret --> ## 제목\n\n앞 <!-- internal --> 뒤");
  assert.doesNotMatch(html, /hidden|secret|internal|&lt;!--/);
  assert.match(html, /첫 문장/);
  assert.match(html, /<h2[^>]*>제목<\/h2>/);
  assert.match(html, /앞  뒤/);
});
test("inline and fenced code show literal comments safely", () => {
  const tick = String.fromCharCode(96);
  const fence = tick.repeat(3);
  const html = renderMarkdown(tick + "<!-- example -->" + tick + "\n\n" + fence + "html\n<!-- fenced -->\n" + fence);
  assert.match(html, /<code>&lt;!-- example --&gt;<\/code>/);
  assert.match(html, /&lt;!-- fenced --&gt;/);
});
test("raw HTML stays escaped and malformed comment does not swallow content", () => {
  const html = renderMarkdown("<script>alert(1)</script>\n\n<!-- unclosed\n\n# 보존");
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /&lt;!-- unclosed/);
  assert.match(html, /보존/);
});
test("compact and unrelated tables keep their intended columns", () => {
  const a = renderMarkdown("| 항목 | 금액(원) |\n|---|---:|\n| 식비 | 1000 |");
  assert.match(a, /expense-table/);
  assert.match(a, /1000/);
  const b = renderMarkdown("| ID | 항목 | 금액(원) |\n|---|---|---:|\n| sample-id | 식비 | 1000 |");
  assert.match(b, /sample-id/);
  assert.doesNotMatch(b, /expense-table/);
});
