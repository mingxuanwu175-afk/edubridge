# A2 fix round 1 · ledger

Order: `docs/A2_fixround1_order.md` (architect, 2026-10-23, third version); design notes `docs/A2_fixround1_design_notes.md`. Line numbers in the order are against `18e069e`, this round's opening base for the recordings and replays of both boards.

## Release (the product owner, in the builder's chat)

On 2026-10-23 at about 09:12 Singapore time, the product owner typed this in the builder's chat. It is the order's section 12 sentence, word for word:

> A2 修复轮 1 第 3 版（你上面复述的那份；暂存区四份文件以工单第二节 0.4 的 sha256 为准）：开始。判定改动 J1、J3、J5 我同意（都只在 A2 开，A1 的判定不变、只跑回归；J3 让判完成时引用的那句回答插在草稿任何位置都算数，包括 4,000 以后、研究计划以外，只要原样、只出现一次）；整段粘贴那条（§7「9. 1」）按架构师提议的做：A2 加三处"判断到哪里"的提示；第〇节第 3 条列的 zod 和数据形状改动我同意；第十一批的字先落地、上线后我统一看，包括 A1 页面上会出现的几句新字（总结页说明的几种说法、"发出这条回答时确认了"、"我的学校不在列表里"那一行、中文冒号的改法）和改写的几处 A2 已上线的字（查资料的确认语、五格"模板原字"那句、本工具看不出那句、标准出处、粘贴提示、引文没找到那句、全部确认后的收尾句、"为什么需要这个答案"的说明、题库里那几处"回答里说清"和 W1-2 的英文题干）；这一轮例外于我 10-09「3 同意」②，可以不等字批完就上线：按工单第十一节的口径都过了，就可以上线；要靠我裁定才算过的，等我说「可以上线」；上线那一刻正在用的会话，重扫时那几格会按草稿重新判，我知道；以后的补充令要是改判定、改学生看得到的字、改 zod 或数据形状、改 A1 的行为（本单写明的那几处以外）、或改上线条件，我另外再打字同意。

It covers the order's release (「开始」) and its five consents:
1. the judgment changes J1, J3 and J5;
2. D12 (U14's three "where the scan stopped" notices);
3. the zod and data-shape changes of section 0 item 3;
4. batch 11 landing first, reviewed after launch, A1's new lines included;
5. go-live under the conditional authorization of section 11.

## Addendum 1 (the product owner, in the builder's chat)

The batch 11 truth check held five lines, and J3 conflicted with a live line on A2's Summary; the builder stopped and reported. The architect answered with addendum 1 (`docs/A2_fixround1_addendum1.md`, committed `373e549`): J3 withdrawn this round (JB is not fired), U14 reduced to the paste-screen line, U11 not done, U2 split into U2a (now) and U2b (with batch 11b), the judgment work reordered to JA then JC, R19–R24 registered. Batch 11b's truth check then held its all-clear closing line as well (R25).

On 2026-10-23 at 11:49 Singapore time, the product owner typed this in the builder's chat, word for word the sentence the architect proposed after that second hold:

> 补充令 1 我同意：J3 这一轮先不做；第十一批之二里"发出这条回答时确认了"那一行先落地、上线后我统一看，收尾句照旧；按补充令第 6 条的口径都过了，就可以上线。

It covers:
1. J3 not done this round (JB withdrawn, not fired);
2. batch 11b's `submit.answer_lit_parts` landing first, reviewed after launch (with U2b), and the all-clear closing line staying as it is live;
3. go-live under addendum 1 item 6: section 11's "every batch passed" with JB counted as withdrawn, not fired.

## Opening (section 2)

- **0.1** (`b479164`): the architect's four documents in one commit. Privacy scan of the added lines: names 0, user paths 0, user name 0, e-mail 0, key-like 0. The three words of the standing rules appear once, in the order's own copy of that block, which is exempt.
- **0.2**: the untracked `AGENTS.md` at the repository root was deleted (the product owner, 2026-10-08:「15. 删」).
  - **What it was.** A copy of `CLAUDE.md` with its title and two mentions of "Claude" replaced by "Codex", written on 2026-10-18 at 11:18. It held nothing of its own.
  - **Not `next dev`.** `node_modules/next/dist/server/lib/generate-agent-files.js` writes an agent file only when neither `AGENTS.md` nor `CLAUDE.md` carries its managed block, and `CLAUDE.md` does.
  - **Checked.** After the deletion, `next dev` served a page, and the full suite passed (2666 passed, 10 skipped). `AGENTS.md` did not come back.
- **0.3**: the local go-live record `18e069e` goes out with this round's first push.
- **0.4**: the four staging files match the order's sha256 byte for byte (all four are CRLF):
  - `copy_batch11_zh.md`;
  - `copy_batch11_en.md`;
  - `A2_question_master.v2a.md`;
  - `A2_question_master.v2b.md`.
- **0.5** (`11e027c`): batch 11, Chinese and English, appended byte for byte to the end of `docs/copy_batches_zh.md` and `docs/copy_batches_en.md`, in its own commit, after the release above. The batch headings and text are unchanged. The question-bank masters are swapped later: v2a with W1, v2b with JC.

## J2, recounted at the opening (section 6)

The order's count, made the same way over every JSON file under `test/results/a2/` (the PARTIAL one included), counting the cells whose `runs[].causes` value is `span_verification_failed`. The count matches.

**Six cells, all of them What Comes First, all in battle 3's broken or interrupted fires:**

| record | run | exam |
|---|---|---|
| `battle3-broken-2/a2-scan-2026-10-16T13-39-43-659Z.json` | 1 | `A2-F27` |
| `battle3-broken-2/a2-scan-2026-10-16T13-39-43-659Z.json` | 2 | `A2-F37` |
| `battle3-broken-4/a2-scan-2026-10-16T19-06-19-998Z.json` | 1 | `A2-F37` |
| `battle3-fire5/a2-scan-2026-10-17T08-44-26-778Z.json` | 2 | `A2-F14` |
| `battle3-fire5/a2-scan-2026-10-17T08-44-26-778Z.json` | 3 | `A2-F5` |
| `partial-20261017/a2-scan-PARTIAL-2026-10-17T05-07-10-137Z.json` | 2 | `A2-F14` |

**The string `span_verification_failed`** appears 12 times in these 4 files: once as the cause and once as the rationale key of each cell.

**The quotes.** Each failed quote joins rank words from the last cell of neighbouring table rows: "High", "Medium", "Low", separated by tabs, and in one case by a newline and a tab. None contains `|`, `¦` or `│`.
