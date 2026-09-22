> ⚠ **题库真相已迁移**：题目以 `docs/sprint2_question_rewrite_master.md`（v1.3.0 联合终稿）与 `content/questions/A1.json` 为准，**本文题目部分严禁再作粘贴源**；规则词表与判定设计部分仍为有效出处。

I have what I need. The teacher deck is decisive on the naming question — let me note the key finding before laying out the design.

**Ground-truth confirmed from `Gr10 PCUP Project 25-26 Criterion A - Copy.pptx`:** slides 5–24 are titled **"Criterion A1 – Identify a need"** in the teacher's own hand. Slide 41 is **"Criterion A4 – Design Brief"**. Slides 21–24 make "Problem Statement" the A1 deliverable. Slide 31 carries the four rubric strands verbatim. So the naming caveat is not a judgment call — the teacher's material already settles it.

---

# EduBridge A1 — Judgment Logic & Content Data

## 0. Naming recommendation (answer first)

Do **not** ship "A1 — Design Brief". An IB Design teacher will discount the product on that label alone, and this teacher specifically, since their own deck contradicts it.

Ship this, using the teacher's own words:

| Slot | String |
|---|---|
| Module title | **A1 · Identify a Need** |
| Subtitle | *Explain and justify the need for a solution to a problem for a specified client/target audience.* |
| Working artifact | **Problem Statement** |
| The five things | **checkpoints** (never "scoring points" in UI) |

Add a one-line provenance footer: *"Strand wording: MYP Design Criterion A, strand i. Deliverable structure follows the Grade 10 PCUP Criterion A brief."* That footer is worth more for teacher credibility than any amount of UI polish. Reserve `A4` in the schema now for the actual Design Brief so the roadmap reads correctly.

---

## 1. `A1.json`

Two design commitments encoded here, argued in §2:

- **Layer 1 may set `missing`. Layer 1 may never set `satisfied`.** Rules are reliable at proving *absence* and unreliable at proving *presence*.
- Everything under `presence_prior` is advisory input to the prompt, never a gate.

```json
{
  "criterion_id": "A1",
  "schema_version": "1.0.0",
  "content_version": "2026-08-05",
  "display": {
    "label_en": "A1 · Identify a Need",
    "label_zh": "A1 · 识别需求",
    "subtitle_en": "Explain and justify the need for a solution to a problem for a specified client/target audience.",
    "subtitle_zh": "为特定客户或目标受众，说明并论证解决某一问题的必要性。",
    "artifact_en": "Problem Statement",
    "artifact_zh": "问题陈述",
    "unit_noun_en": "checkpoint",
    "unit_noun_zh": "检查点",
    "provenance_en": "Strand wording: MYP Design Criterion A (Inquiring and Analysing), strand i. Deliverable structure follows the Grade 10 PCUP Criterion A brief.",
    "provenance_zh": "条目表述来自 MYP Design 评估标准 A（探究与分析）第一条。交付物结构依据 Grade 10 PCUP Criterion A 任务说明。"
  },
  "naming_policy": {
    "forbidden_display_strings": ["Design Brief", "设计任务书", "scoring point", "评分点", "rubric level", "5/5", "0/5"],
    "note": "Design Brief is strand iv (A4) and is a separate module. Never render internal state names."
  },
  "detection_policy": {
    "layer1_may_assign": ["missing"],
    "layer1_may_not_assign": ["satisfied", "uncertain"],
    "layer1_default_when_absence_unproven": "unknown",
    "layer2_required_for": ["satisfied", "uncertain"],
    "span_grounding_required_for": ["satisfied"],
    "verified_by_code": [
      "evidence_span must appear as a normalized substring of student_text, else downgrade satisfied -> uncertain",
      "justification.evidence_span must not be identical to problem.evidence_span",
      "context.evidence_span must not be identical to persona.evidence_span"
    ],
    "short_input_bypass": {
      "token_threshold": 20,
      "action": "skip Layer 2 entirely; assign missing to every checkpoint whose absence_proof fires, unknown->missing for the rest"
    }
  },
  "internal_states": {
    "enum": ["satisfied", "uncertain", "missing"],
    "display_label_en": { "satisfied": "Complete", "uncertain": "Partly there", "missing": "Not yet" },
    "display_label_zh": { "satisfied": "已完成", "uncertain": "部分达成", "missing": "尚未出现" },
    "note": "The word 'uncertain' describes the system's confidence, not the student's work. Never show it."
  },
  "lexicons": {
    "HUMAN_NOUN": ["student","students","pupil","child","children","kid","kids","teacher","teachers","user","users","people","person","adult","elderly","senior","parent","classmate","classmates","friend","friends","member","members","club","community","team","teammate","player","patient","boy","girl","man","woman","men","women","someone","somebody","they","he","she","staff","worker","beginner","peer","peers","学生","同学","老师","孩子","用户","使用者","家长","队友","社区","成员"],
    "FIRST_PERSON_EXCLUDED": ["i","me","my","myself","我","我的"],
    "PERSONA_ATTRIBUTE": ["age","aged","year old","grade","year ","bio","background","routine","daily","every day","lives","lifestyle","habit","prefer","priority","need","budget","height","left-handed","beginner","experienced","岁","年级","习惯","偏好","日常"],
    "DEFICIENCY": ["problem","issue","difficult","difficulty","hard to","struggle","struggling","unable","can't","cannot","fail","fails","lack","lacks","lacking","missing","not enough","insufficient","only designed","only meant","no suitable","unsuitable","limited","poor","bad","uncomfortable","unsafe","inefficient","waste","wastes","annoying","frustrating","frustrate","blocks","blocking","prevents","interfere","strain","hurt","hurts","tired","fatigue","shadow","glare","messy","cluttered","too high","too low","too small","too big","too dark","too bright","困难","不方便","不够","无法","不能","缺乏","不适合","阻挡","浪费"],
    "CONSEQUENCE": ["if not","if this","if nothing","unless","otherwise","leads to","lead to","results in","result in","causes","over time","long term","long-term","in the long run","risk","risks","damage","harm","harms","worsen","worse","gets worse","impact on","affects their","affecting their","consequence","matters because","important because","at stake","health","safety","wellbeing","well-being","eyesight","posture","efficiency","productivity","concentration","drop out","give up","后果","长期","影响到","风险","健康","安全","效率"],
    "CONSEQUENCE_DECOYS_EXCLUDED": ["because","since","so","therefore","as a result of","due to","由于","因为"],
    "SITUATION_PREP": ["at","in","on","during","while","when","after","before","throughout","在","当","期间"],
    "SITUATION_NOUN": ["bedroom","desk","classroom","home","school","library","corridor","kitchen","office","dorm","night","evening","morning","afternoon","weekend","lesson","class","break","outdoors","bus","train","gym","field","court","stage","clinic","卧室","书桌","教室","家里","学校","图书馆","晚上","早上","课上"],
    "SITUATION_ACTIVITY": ["studying","reading","writing","drawing","doing homework","revising","working","typing","cooking","eating","walking","playing","practising","practicing","rehearsing","waiting","queuing","commuting","resting","sleeping","学习","写作业","阅读","画画","练习"],
    "SOURCE_MARKER": ["survey","surveyed","questionnaire","interview","interviewed","asked","observed","observation","noticed","watched","according to","study","research shows","report","article","statistic","statistics","data","respondents","participants","feedback","told me","said that","reported that","photo","photograph","image shows","measured","counted","问卷","访谈","调查","观察","数据","反馈","文章","统计"],
    "SELF_RATING_DECOY": ["importance of","priority:","preference:","rating","out of 5","out of 10","%\\s*(important|priority|preference)"]
  },
  "checkpoints": [
    {
      "id": "persona",
      "order": 1,
      "weight": 2,
      "anchor": null,
      "name_en": "User Persona",
      "name_zh": "用户画像",
      "student_description_en": "A specific person or group who will use the solution, described closely enough that later design decisions can be traced back to them.",
      "student_description_zh": "将会使用该方案的具体人群，描述到足以让后续设计决定追溯回这个人的程度。",
      "satisfied_test_en": "The text names a user group AND states at least one attribute that constrains design — age, role, routine, environment, or a limitation they live with. A bare group noun with no attribute is uncertain, not satisfied.",
      "layer1": {
        "absence_proof": {
          "rule": "NOT match_any(HUMAN_NOUN) after removing FIRST_PERSON_EXCLUDED",
          "confidence": "high",
          "assigns": "missing"
        },
        "presence_prior": {
          "gating": false,
          "families": [
            { "id": "has_human_noun", "rule": "match_any(HUMAN_NOUN)", "weight": 1 },
            { "id": "has_attribute", "rule": "match_any(PERSONA_ATTRIBUTE)", "weight": 2 },
            { "id": "has_named_individual", "rule": "regex:\\b(Name|Called|named)\\s*[:\\-]?\\s*[A-Z][a-z]+", "weight": 2 }
          ],
          "map": { "0": "likely_absent", "1-2": "unknown", "3+": "possibly_present" }
        },
        "anti_signals": [
          { "id": "designer_as_user", "rule": "only FIRST_PERSON_EXCLUDED present", "note": "The writer is not the user unless stated as such." },
          { "id": "everyone", "rule": "regex:\\b(everyone|anyone|all people|people in general|大家|所有人)\\b", "note": "A universal audience is the absence of a persona." }
        ]
      },
      "question_set": "persona"
    },
    {
      "id": "problem",
      "order": 2,
      "weight": 4,
      "anchor": "persona",
      "name_en": "Problem Statement",
      "name_zh": "问题陈述",
      "student_description_en": "What is failing in the current situation for that user, stated as a deficiency in what exists now rather than as an intention to build something.",
      "student_description_zh": "该使用者当前处境中什么正在失效——写成现有条件的不足，而不是写成要做某样东西的打算。",
      "satisfied_test_en": "The text describes a deficiency, failure, or unmet need in the situation as it exists today, attached to a user. An intention to make a product is not a problem. A desirable product attribute is not a problem.",
      "layer1": {
        "absence_proof": {
          "rule": "NOT match_any(DEFICIENCY) AND NOT regex:\\b(no|not|without|never)\\s+\\w+",
          "confidence": "high",
          "assigns": "missing"
        },
        "presence_prior": {
          "gating": false,
          "families": [
            { "id": "deficiency_lexicon", "rule": "match_any(DEFICIENCY)", "weight": 2 },
            { "id": "negated_adequacy", "rule": "regex:\\b(not|no|isn't|aren't|doesn't|don't)\\s+(\\w+\\s+){0,2}(enough|suitable|able|possible|comfortable|work|working)", "weight": 2 },
            { "id": "current_state_verb", "rule": "regex:\\b(currently|right now|at the moment|existing|today|目前|现在|现有)\\b", "weight": 1 }
          ],
          "map": { "0": "likely_absent", "1-2": "unknown", "3+": "possibly_present" }
        },
        "anti_signals": [
          { "id": "solution_as_problem", "rule": "regex:\\b(i want to make|i will design|i am making|my product will|我想做|我要设计)\\b", "note": "An intention to build is the single most common false positive here." },
          { "id": "attribute_wish", "rule": "regex:\\b(eco-friendly|sustainable|cheap|beautiful|modern|smart|portable)\\b AND NOT match_any(DEFICIENCY)", "note": "A desired attribute names a solution property, not a failure." }
        ]
      },
      "question_set": "problem"
    },
    {
      "id": "context",
      "order": 3,
      "weight": 1,
      "anchor": "persona",
      "name_en": "Context",
      "name_zh": "使用情境",
      "student_description_en": "The moment the difficulty appears — where the user is, what they are doing, and how often it happens.",
      "student_description_zh": "困难出现的那个时刻——使用者身处何地、正在做什么、这种情况多久出现一次。",
      "satisfied_test_en": "The text specifies a situation: place, activity, timing, or frequency. A demographic fact is not a context. A product category noun that happens to contain a place word does not count.",
      "layer1": {
        "absence_proof": {
          "rule": "NOT (match_any(SITUATION_ACTIVITY) OR regex_window(SITUATION_PREP, SITUATION_NOUN, window_tokens=3))",
          "confidence": "medium-high",
          "assigns": "missing",
          "note": "The window requirement is what stops 'desk lamp' from registering as a context. A place noun must be governed by a locative or temporal preposition, or an activity gerund must be present."
        },
        "presence_prior": {
          "gating": false,
          "families": [
            { "id": "locative", "rule": "regex_window(SITUATION_PREP, SITUATION_NOUN, 3)", "weight": 2 },
            { "id": "activity", "rule": "match_any(SITUATION_ACTIVITY)", "weight": 2 },
            { "id": "frequency", "rule": "regex:\\b(every|daily|each (day|night|week)|often|usually|whenever|times a|每天|经常|每次)\\b", "weight": 1 }
          ],
          "map": { "0": "likely_absent", "1-2": "unknown", "3+": "possibly_present" }
        },
        "anti_signals": [
          { "id": "context_is_persona_attribute", "rule": "situation tokens appear only inside a persona attribute list", "note": "A persona card that lists 'Study environment: bedroom' is a boundary case Layer 2 must arbitrate, not Layer 1." }
        ]
      },
      "question_set": "context"
    },
    {
      "id": "justification",
      "order": 4,
      "weight": 5,
      "anchor": "problem",
      "name_en": "Justification",
      "name_zh": "必要性论证",
      "student_description_en": "Why the problem is worth solving — what follows from it, and what gets worse if it stays.",
      "student_description_zh": "这个问题为什么值得解决——由它引出什么后果，以及如果放着不管什么会变糟。",
      "satisfied_test_en": "The text states a consequence, cost, or stake that follows from the problem persisting, distinct from the statement of the problem itself. An explanation of why the problem EXISTS is a cause, not a justification, and does not satisfy this checkpoint.",
      "layer1": {
        "absence_proof": {
          "rule": "NOT match_any(CONSEQUENCE)",
          "confidence": "high",
          "assigns": "missing",
          "note": "CONSEQUENCE deliberately excludes because/since/so/由于/因为. Those tokens mark causal explanation and are the largest single source of false positives on real student prose."
        },
        "presence_prior": {
          "gating": false,
          "families": [
            { "id": "consequence_lexicon", "rule": "match_any(CONSEQUENCE)", "weight": 2 },
            { "id": "conditional_future", "rule": "regex:\\b(if .{0,40}\\b(will|would|could)\\b|如果.{0,20}(就|会))", "weight": 2 },
            { "id": "stake_noun", "rule": "regex:\\b(health|safety|eyesight|posture|confidence|dignity|inclusion|efficiency|grades|wellbeing)\\b", "weight": 1 }
          ],
          "map": { "0": "likely_absent", "1-2": "unknown", "3+": "possibly_present" }
        },
        "anti_signals": [
          { "id": "causal_origin", "rule": "match_any(CONSEQUENCE_DECOYS_EXCLUDED) AND NOT match_any(CONSEQUENCE)", "reason_code": "restates_cause", "note": "the real student design brief (G9, consented) trips exactly this: '...because most desk lamps are only designed to be a brief light source.' A causal clause, zero justification." },
          { "id": "problem_restated", "rule": "candidate span overlaps problem span by >70% tokens", "reason_code": "restates_problem" }
        ]
      },
      "question_set": "justification"
    },
    {
      "id": "evidence",
      "order": 5,
      "weight": 3,
      "anchor": "problem",
      "name_en": "Evidence",
      "name_zh": "支持性证据",
      "student_description_en": "Something outside your own assertion that shows the need is real — what was observed, counted, quoted, or sourced.",
      "student_description_zh": "在你自己的断言之外，能证明这个需求真实存在的东西——观察到的、计数的、引用的或有出处的内容。",
      "satisfied_test_en": "The text refers to a source beyond the writer's bare claim: named others who confirmed it, a count or statistic about the problem, a quotation, an interview, an article, or an image of the situation. Self-reported preference ratings are not evidence that the problem exists.",
      "evidence_strictness": {
        "v1_setting": "lenient",
        "lenient": "Personal observation corroborated by named others counts as satisfied. Matches the PRD worked example.",
        "teacher": "Requires at least one of: statistic, infographic, article link, or primary photograph of the situation. Matches the Gr10 PCUP deck slide 24. Ship as a per-school toggle in V1.1."
      },
      "layer1": {
        "absence_proof": {
          "rule": "NOT match_any(SOURCE_MARKER) AND NOT regex:\\d AND NOT regex:https?://",
          "confidence": "high",
          "assigns": "missing"
        },
        "presence_prior": {
          "gating": false,
          "families": [
            { "id": "source_marker", "rule": "match_any(SOURCE_MARKER)", "weight": 2 },
            { "id": "quantity_about_problem", "rule": "regex_window('\\\\d+%?', DEFICIENCY + HUMAN_NOUN, 12)", "weight": 2 },
            { "id": "external_link", "rule": "regex:https?://", "weight": 1 },
            { "id": "named_others", "rule": "regex:\\b(classmates|friends|my teacher|other students|同学|老师)\\b.{0,40}\\b(said|told|agreed|confirmed|reported|说|表示)\\b", "weight": 2 }
          ],
          "map": { "0": "likely_absent", "1-2": "unknown", "3+": "possibly_present" }
        },
        "anti_signals": [
          { "id": "self_rating_number", "rule": "match_any(SELF_RATING_DECOY)", "reason_code": "self_rating", "note": "the G9 lamp persona page (real student, consented) contains 'Importance of adjustability: 90%'. A number, but a preference declaration, not evidence the problem occurs." },
          { "id": "unsourced_generality", "rule": "regex:\\b(many|most|a lot of|everyone knows|很多|大多数)\\b AND NOT match_any(SOURCE_MARKER)", "reason_code": "unsourced_claim" }
        ]
      },
      "question_set": "evidence"
    }
  ]
}
```

**Why not plain `keywords`.** Your own ground truth kills it. the real student design brief (G9, consented) contains *"because most desk lamps are only designed to be a brief light source"* — a `because` keyword with no justification anywhere in the sentence. Her persona page contains *"Importance of adjustability: 90%"* — a percentage with no evidence anywhere in the document. A keyword list scores both of those wrong, and they are the two most common shapes in real MYP writing. The structure above replaces flat keywords with four things: typed signal **families** (a match must come from a family, and families are summed, so no single token decides), **windowed co-occurrence** (a place noun only counts when a locative preposition governs it), **explicit exclusion lists** (`CONSEQUENCE_DECOYS_EXCLUDED` bans the causal connectives outright), and **anti-signals carrying reason codes** that route to specific rationale copy rather than just suppressing a match.

---

## 2. The Layer-1 / Layer-2 split — recommendation

**Your spec is right about the goal and wrong about the mechanism. Do not build a hand-written rule engine that gates verdicts.**

The argument, in the terms your PRD uses:

The PRD's reasoning is *"pure AI is 70% accurate, rules get above 90%, and rules are explainable."* Two of those three claims are doing work they can't support. Rules will not get you above 90% on presence detection — the two real samples above are counterexamples you already hold. And **explainability was never coming from the rules.** It comes from the fact that rationale copy is preset and keyed to a verdict. That property survives completely intact if the verdict comes from an LLM. You conflated "deterministic explanation" with "deterministic judgment"; only the first one is load-bearing for user trust, and it is much cheaper to buy.

The asymmetry that *is* real, and that you should build on:

> **Rules are reliable at proving absence and unreliable at proving presence.**

If a submission contains no numeral, no URL, and no word from the source lexicon, Evidence is genuinely missing — no LLM needed, no judgment call, ~100% precision. But no rule can establish that a paragraph *contains* justification, because justification is a semantic relation between two clauses, not a token.

So: **Layer 1 is a one-sided gate.** It can conclude `missing`. It can never conclude `satisfied`. Everything it does not prove absent goes to Layer 2 as a prior, not a verdict.

Recommended architecture:

| Layer | Does | Time |
|---|---|---|
| **1a. Absence gate** (deterministic) | Runs the five `absence_proof` rules. Any that fire → `missing`, locked, LLM never sees them as candidates. Fires on roughly a third to half of real submissions, and on essentially all of the vague ones. | ~90 min |
| **1b. Prior extractor** (deterministic) | Computes `likely_absent / unknown / possibly_present` per remaining checkpoint. Passed into the prompt as context. Non-binding. | included above |
| **2. LLM adjudication** | Judges the remainder. **Must return an exact quoted span from the student text for every `satisfied`.** | ~60 min prompt |
| **2b. Verification gate** (deterministic) | Span not found in source → downgrade `satisfied`→`uncertain`. Justification span == problem span → downgrade. Context span == persona span → downgrade. | ~30 min |
| **3. Copy layer** (deterministic) | verdict + anchor state + reason_code → preset string. Zero AI. | ~2 h content |

**The span requirement is the accuracy lever, and it is where the founder's rules instinct actually pays off.** An LLM asked for a verdict will hallucinate satisfaction on ambiguous prose. An LLM required to quote the exact words that satisfy the checkpoint, with a string-existence check behind it, cannot. Layer 2b is about fifteen lines of Python and buys more accuracy than a week of rule authoring.

**Budget verdict:** the absence gate + prior extractor is maybe two hours. A full rule engine attempting presence detection is fifteen-plus hours and would land *below* the LLM on the boundary cases that matter, because the boundary cases are precisely where lexical evidence runs out. On an 18-hour budget that trade is not close.

One more deviation from the PRD worth flagging: **priority selection and question selection should be computed in code, not returned by the LLM.** The schema below keeps the fields for compatibility, but the runtime should discard the model's `priority_checkpoint_id` and run §6's function instead. Same reasoning as the copy layer — anything that can be deterministic and user-visible should be.

---

## 3. Rationale copy scheme + strings

### Scheme: anchor-keyed, not matrix

Full combinatorics would be 3⁵ = 243 states. Instead, each checkpoint declares **one anchor** — the single upstream checkpoint whose state changes what the rationale should say. Persona has none (it is the root).

```
anchor_map = { persona: null, problem: persona, context: persona,
               justification: problem, evidence: problem }

rationale_key(p) = (p, verdict, anchor_satisfied?)   →  5 × 2 × 2 = 20
       overridden by (p, reason_code) when a reason_code is set  →  +2
       overridden by cold_start when all five are missing        →  +5
satisfied verdicts use cognitive-confirmation copy instead       →  +5
```

**32 strings per language, total.** Adding a sixth checkpoint later adds four strings, not a multiplier.

Every string follows the PRD's two-part shape: *what was detected* → *what was not*.

### EN

```json
{
  "lang": "en",
  "cold_start": {
    "_when": "all five checkpoints missing; overrides all other rationale",
    "persona": "No description of a specific user was detected. What you wrote names something to be made, and does not name a person who would use it.",
    "problem": "No definition of the problem was detected. The text states an intention to build, and does not state what is going wrong for anyone right now.",
    "context": "No description of the usage scenario was detected. Nobody has been placed in a situation yet.",
    "justification": "No explanation of the problem's importance was detected. Nothing in the text states what is at stake.",
    "evidence": "No data or observation was detected. Nothing outside your own statement stands behind what you wrote."
  },
  "persona": {
    "missing": {
      "anchor_na": "No description of a specific user was detected. What you wrote names something to be made, and does not name a person who would use it."
    },
    "uncertain": {
      "anchor_na": "You named who this is for, but did not describe anything that separates this person from anyone else — an age, a role, a daily routine, or a limitation they live with."
    }
  },
  "problem": {
    "missing": {
      "anchor_satisfied": "You described who the user is, but did not state what is going wrong for them right now. The text identifies a person, and does not identify a difficulty in their current situation.",
      "anchor_unsatisfied": "No definition of the problem was detected, and no specific user was detected either. The text says what would be made, and does not say who is facing what failure."
    },
    "uncertain": {
      "anchor_satisfied": "You described who the user is and pointed at a difficulty, but did not state what specifically fails, or at what moment it fails.",
      "anchor_unsatisfied": "You referred to something that is not working, and the text does not make clear who experiences it. A difficulty was detected with no person attached to it."
    },
    "reason_codes": {
      "solution_as_problem": "You described what you intend to build, but did not describe what is failing without it. The text names a product, and does not name a difficulty that product would answer.",
      "attribute_wish": "You described a quality you want the solution to have, but did not describe the difficulty that quality would resolve. A desired property was detected; an unmet need was not."
    }
  },
  "context": {
    "missing": {
      "anchor_satisfied": "You described who the user is, but did not explain the specific situation in which they encounter this problem.",
      "anchor_unsatisfied": "No description of the usage scenario was detected, and no specific user was detected either. The text does not place anyone anywhere."
    },
    "uncertain": {
      "anchor_satisfied": "You described who the user is and where this happens, but did not describe what they are doing at the moment the difficulty appears, or how often it appears.",
      "anchor_unsatisfied": "A setting was detected, and the person inside that setting was not. The text describes a place without describing who is in it."
    },
    "reason_codes": {
      "context_is_persona_attribute": "You listed the surroundings as a fact about the user, but did not describe them as the moment the difficulty happens. A place was detected; an occasion was not."
    }
  },
  "justification": {
    "missing": {
      "anchor_satisfied": "You described what the problem is, but did not explain what impact it would have if left unsolved.",
      "anchor_unsatisfied": "No explanation of the problem's importance was detected, and no defined problem was detected either. The text does not state what is at stake."
    },
    "uncertain": {
      "anchor_satisfied": "You described what the problem is and stated that it matters, but did not state what follows from it — what the user loses, or what gets worse the longer it continues.",
      "anchor_unsatisfied": "Language about impact was detected with no defined problem behind it. The text says something matters, and does not say what the something is."
    },
    "reason_codes": {
      "restates_cause": "You explained why the problem exists, but did not explain why the problem is worth solving. The text gives the origin of the situation, and does not give its consequences.",
      "restates_problem": "You restated the problem in different words, but did not add what comes of it. The second statement repeats the first rather than extending it."
    }
  },
  "evidence": {
    "missing": {
      "anchor_satisfied": "You described what the problem is, and no personal observation, data, or feedback from others was detected. The problem currently rests on your own statement alone.",
      "anchor_unsatisfied": "No data or observation was detected, and no defined problem was detected either. The text asserts a situation with nothing standing behind the assertion."
    },
    "uncertain": {
      "anchor_satisfied": "You referred to your own experience of this problem, but did not refer to anyone outside yourself who has met it or confirmed it.",
      "anchor_unsatisfied": "Something resembling a source was detected, and the problem it supports was never stated."
    },
    "reason_codes": {
      "self_rating": "Numbers were detected in what you wrote, and they describe a preference rather than the problem. The figures record what the user wants, and do not record how often or how badly the difficulty occurs.",
      "unsourced_claim": "You wrote that this affects many people, but did not state how that quantity was arrived at. A scale was claimed; nothing was detected that establishes it."
    }
  }
}
```

### ZH

**Recommend shipping bilingual.** Your users are Chinese students in an English-medium IB programme — they draft in English but reason in Chinese, and the rationale layer is pure metacognition, which is exactly where the language switch pays. Cost is about an hour. Keep the questions bilingual too. Do **not** translate the student's own answers.

The one real risk: **translation drift toward concreteness.** A ZH rendering that sounds more natural by adding a concrete noun has just violated the leading-question red line in a language your linter may not be checking as carefully. Every ZH string must pass the same review as the EN.

```json
{
  "lang": "zh",
  "cold_start": {
    "persona": "未检测到对具体使用者的描述。你写下的内容说明了要做什么东西，未说明谁会使用它。",
    "problem": "未检测到对问题的定义。文本表达了要动手做什么，未说明此刻谁那里出了什么状况。",
    "context": "未检测到对使用场景的描述。目前还没有任何人被放进一个具体情境中。",
    "justification": "未检测到对问题重要性的说明。文本中没有任何内容指出什么正处在风险之中。",
    "evidence": "未检测到数据或观察。在你自己的陈述之外，没有任何东西支撑你写下的内容。"
  },
  "persona": {
    "missing": { "anchor_na": "未检测到对具体使用者的描述。你写下的内容说明了要做什么东西，未说明谁会使用它。" },
    "uncertain": { "anchor_na": "你指出了这是为谁做的，未描述任何把这个人与其他人区分开的信息——年龄、身份、日常安排，或者他所面对的某种限制。" }
  },
  "problem": {
    "missing": {
      "anchor_satisfied": "你描述了使用者是谁，未说明他们此刻遇到的具体困难。文本识别出了一个人，未识别出这个人当前处境中什么正在失效。",
      "anchor_unsatisfied": "未检测到对问题的定义，也未检测到具体的使用者。文本说明了要做什么，未说明谁正面对什么样的失效。"
    },
    "uncertain": {
      "anchor_satisfied": "你描述了使用者是谁，并指向了某种困难，未说明究竟是什么失效了，以及它在哪个时刻失效。",
      "anchor_unsatisfied": "你提到了某种不顺利的情况，文本未说清这件事发生在谁身上。检测到了困难，未检测到与之对应的人。"
    },
    "reason_codes": {
      "solution_as_problem": "你描述了打算做出什么，未描述在它出现之前什么正在失效。文本给出了一件产品，未给出这件产品所要回应的困难。",
      "attribute_wish": "你描述了希望方案具备的某种特性，未描述这种特性所要化解的困难。检测到了期望的属性，未检测到未被满足的需求。"
    }
  },
  "context": {
    "missing": {
      "anchor_satisfied": "你描述了使用者是谁，未说明他们在什么具体情境下遇到这个问题。",
      "anchor_unsatisfied": "未检测到对使用场景的描述，也未检测到具体的使用者。文本没有把任何人放进任何地方。"
    },
    "uncertain": {
      "anchor_satisfied": "你描述了使用者是谁以及事情发生在哪里，未描述困难出现的那一刻他们正在做什么，也未说明这种情况出现的频率。",
      "anchor_unsatisfied": "检测到了一个场所，未检测到身处其中的人。文本描述了地点，未描述谁在那里。"
    },
    "reason_codes": {
      "context_is_persona_attribute": "你把周围环境列成了关于使用者的一项事实，未把它描述成困难发生的那个时刻。检测到了地点，未检测到时机。"
    }
  },
  "justification": {
    "missing": {
      "anchor_satisfied": "你描述了问题是什么，未说明如果放着不解决会带来什么影响。",
      "anchor_unsatisfied": "未检测到对问题重要性的说明，也未检测到被定义清楚的问题。文本未指出什么正处在风险之中。"
    },
    "uncertain": {
      "anchor_satisfied": "你描述了问题是什么，并表示它很重要，未说明由此会引出什么——使用者会失去什么，或者拖得越久什么会越糟。",
      "anchor_unsatisfied": "检测到了与影响有关的表述，其背后没有被定义清楚的问题。文本说某件事很重要，未说明这件事是什么。"
    },
    "reason_codes": {
      "restates_cause": "你解释了这个问题为什么会存在，未解释这个问题为什么值得解决。文本给出了情况的成因，未给出它的后果。",
      "restates_problem": "你换了一种说法重述了问题，未补上由它引出的东西。第二句在重复第一句，而不是在往前推。"
    }
  },
  "evidence": {
    "missing": {
      "anchor_satisfied": "你描述了问题是什么，未检测到任何个人观察、数据或他人的反馈。这个问题目前只依靠你自己的陈述成立。",
      "anchor_unsatisfied": "未检测到数据或观察，也未检测到被定义清楚的问题。文本断言了一种情况，这个断言背后空无一物。"
    },
    "uncertain": {
      "anchor_satisfied": "你提到了自己对这个问题的经历，未提到你之外任何遇到过或确认过它的人。",
      "anchor_unsatisfied": "检测到了类似来源的内容，它所支撑的那个问题始终没有被写出来。"
    },
    "reason_codes": {
      "self_rating": "在你写下的内容中检测到了数字，它们描述的是偏好，而不是问题本身。这些数值记录了使用者想要什么，未记录困难发生的频率或严重程度。",
      "unsourced_claim": "你写到这件事影响了很多人，未说明这个数量是怎么得出来的。规模被声称了，未检测到任何能确立它的东西。"
    }
  }
}
```

---

## 4. Cognitive-confirmation copy

```json
{
  "en": {
    "persona": "✅  User Persona satisfied\nYou have moved from naming a group to describing a particular person, with attributes that constrain what gets made.\nThis corresponds to the \"specified client or target audience\" in the A1 strand — the assessor needs a user defined tightly enough that every later design decision can be traced back to them.",

    "problem": "✅  Problem Statement satisfied\nYou are now stating what fails in the situation as it exists, rather than stating what you intend to build.\nThis corresponds to the \"need for a solution\" in A1 — the assessor needs to see that the need exists before the solution does, and that the need belongs to the user rather than to the designer.",

    "context": "✅  Context satisfied\nYou have placed the user inside a specific moment — where they are, what they are doing, and when the difficulty appears.\nThis corresponds to the situational half of explaining the need in A1 — the assessor needs the problem to occur under real conditions, because those conditions are what the design specification will later be tested against.",

    "justification": "✅  Justification satisfied\nYou are now not only describing the problem, but explaining why it is worth solving.\nThis corresponds to the \"judgment of problem importance,\" which assessors care most about in A1 — the assessor needs to see that you understand not only \"there is this problem,\" but \"why this problem matters.\"",

    "evidence": "✅  Evidence satisfied\nYou are now supporting the need with something beyond your own assertion — what was observed, counted, or reported by other people.\nThis corresponds to the \"justify\" half of the A1 strand — the assessor needs a need that is demonstrated rather than claimed, which is why primary observation and sourced figures are treated as the strongest support at this stage."
  },
  "zh": {
    "persona": "✅  用户画像 已达成\n你已经从点出一个群体，走到了描述一个具体的人，并给出了会约束成品形态的特征。\n这对应 A1 条目中的「特定客户或目标受众」——评估者需要一个足够明确的使用者，明确到后续每一个设计决定都能追溯回他身上。",

    "problem": "✅  问题陈述 已达成\n你现在陈述的是现有处境中什么正在失效，而不是你打算做出什么。\n这对应 A1 中的「解决问题的必要性」——评估者需要看到需求先于方案存在，并且这个需求属于使用者，而不属于设计者。",

    "context": "✅  使用情境 已达成\n你把使用者放进了一个具体时刻——他身在何处、正在做什么、困难在何时浮现。\n这对应 A1 中说明需求的情境部分——评估者需要问题发生在真实条件之下，因为后续的设计规格正是要放回这些条件里去检验。",

    "justification": "✅  必要性论证 已达成\n你现在不只是在描述问题，而是在说明它为什么值得被解决。\n这对应评估者在 A1 中最看重的「对问题重要性的判断」——评估者需要看到你理解的不只是「存在这个问题」，还有「这个问题为什么重要」。",

    "evidence": "✅  支持性证据 已达成\n你现在用自己断言之外的东西支撑这个需求——被观察到的、被计数的，或者由他人转述的内容。\n这对应 A1 条目中「论证」的那一半——评估者需要一个被展示出来的需求，而不是一个被宣称的需求，这也是一手观察和有出处的数字在这个阶段被看作最有力支撑的原因。"
  }
}
```

### Enforcement: build-time linter

Non-negotiable, ~20 lines, runs in CI over every string in every content file:

```json
{
  "banned_substrings_en": ["you can", "you could", "you should", "you might", "suggest", "for example", "e.g.", "such as", "like this", "try ", "score", "mark", "marks", "points", "grade", "level ", "5/5", "0/5", "improve to", "well done", "good job", "great work"],
  "banned_substrings_zh": ["可以", "建议", "例如", "比如", "譬如", "分数", "得分", "评分", "等级", "做得好", "很棒", "不错"],
  "banned_patterns": ["\\?\\s*$ on any string in rationale/* (rationale never asks)", "^(Does|Is|Are|Do|Did|Can|Will|Have|Has)\\b in question_bank/* (no closed questions)"],
  "on_violation": "fail the build"
}
```

---

## 5. `question_bank/A1.json`

Ordered broad → sharp. Every item is open (no yes/no stem), every item is content-neutral. Ordering rule for the runtime: on the *n*-th time a checkpoint becomes the priority target, serve `q0n`; never repeat within a session.

```json
{
  "criterion_id": "A1",
  "version": "1.0.0",
  "selection": "deterministic by (checkpoint_id, times_targeted); no dynamic generation in V1",
  "sets": {
    "persona": [
      { "id": "A1.persona.q01", "en": "Who is going to use what you make?", "zh": "谁会使用你要做的东西？" },
      { "id": "A1.persona.q02", "en": "How would you describe this person to someone who has never met them?", "zh": "如果对方从未见过这个人，你会怎么向他描述？" },
      { "id": "A1.persona.q03", "en": "What is this person's age, role, or daily routine?", "zh": "这个人的年龄、身份或者日常安排是什么样的？" },
      { "id": "A1.persona.q04", "en": "Where does this person spend the hours in which they would use it?", "zh": "在会用到你的方案的那段时间里，这个人通常待在哪里？" },
      { "id": "A1.persona.q05", "en": "What does this person already own, or already do, to get through this situation?", "zh": "面对这种情况，这个人现在已经拥有什么，或者已经在做什么？" },
      { "id": "A1.persona.q06", "en": "What matters most to this person when they choose something in this category?", "zh": "在挑选这一类东西时，这个人最看重什么？" },
      { "id": "A1.persona.q07", "en": "What makes this person different from someone else who might use the same thing?", "zh": "是什么让这个人不同于其他也许会用到同一样东西的人？" },
      { "id": "A1.persona.q08", "en": "Which single person did you have in mind while writing this, and how do you know them?", "zh": "你写的时候脑海中具体是哪一个人，你是怎么认识他的？" }
    ],
    "problem": [
      { "id": "A1.problem.q01", "en": "What is not working right now for this person?", "zh": "对这个人来说，现在什么地方不顺利？" },
      { "id": "A1.problem.q02", "en": "What happens today, before anything new gets made?", "zh": "在任何新东西被做出来之前，今天发生的是什么？" },
      { "id": "A1.problem.q03", "en": "Which part of the current situation does this person find hardest?", "zh": "在目前的情况里，这个人觉得最难的是哪一部分？" },
      { "id": "A1.problem.q04", "en": "What does this person have to do to work around the difficulty?", "zh": "为了绕开这个困难，这个人不得不做些什么？" },
      { "id": "A1.problem.q05", "en": "When did you first notice this difficulty, and what were you looking at?", "zh": "你最早是在什么时候注意到这个困难的，当时你正看着什么？" },
      { "id": "A1.problem.q06", "en": "How would you finish this sentence — \"The problem is that ...\"?", "zh": "如果要把「问题在于……」这句话补完，你会怎么写？" },
      { "id": "A1.problem.q07", "en": "What exactly fails, and at what moment does it fail?", "zh": "究竟是什么失效了，它在哪一刻失效？" },
      { "id": "A1.problem.q08", "en": "How is this difficulty different from a general complaint about the same topic?", "zh": "这个困难，和一句关于同类话题的泛泛抱怨，区别在哪里？" }
    ],
    "context": [
      { "id": "A1.context.q01", "en": "Where does this happen?", "zh": "这件事发生在哪里？" },
      { "id": "A1.context.q02", "en": "What is this person doing at the moment the difficulty appears?", "zh": "困难出现的那一刻，这个人正在做什么？" },
      { "id": "A1.context.q03", "en": "At what time of day does this come up, and how often?", "zh": "这种情况在一天中的什么时候出现，多久出现一次？" },
      { "id": "A1.context.q04", "en": "What else is going on around this person at that moment?", "zh": "那个时刻，这个人周围还在发生什么？" },
      { "id": "A1.context.q05", "en": "What is in the space with them, and how much room do they have?", "zh": "那个空间里还有什么，这个人有多大的活动余地？" },
      { "id": "A1.context.q06", "en": "How long does the situation last each time it happens?", "zh": "每一次这种情况会持续多久？" },
      { "id": "A1.context.q07", "en": "Who else is present when this happens?", "zh": "这件事发生时，还有谁在场？" },
      { "id": "A1.context.q08", "en": "What has to be true about the surroundings for this difficulty to appear at all?", "zh": "周围环境要满足什么条件，这个困难才会出现？" }
    ],
    "justification": [
      { "id": "A1.justification.q01", "en": "Why is this worth solving?", "zh": "这件事为什么值得解决？" },
      { "id": "A1.justification.q02", "en": "What happens to this person if nothing changes?", "zh": "如果什么都不改变，这个人会怎么样？" },
      { "id": "A1.justification.q03", "en": "What does this difficulty cost the person — in time, effort, comfort, or something else?", "zh": "这个困难让这个人付出了什么——时间、精力、舒适，或者别的什么？" },
      { "id": "A1.justification.q04", "en": "How does this affect the person beyond the moment it happens?", "zh": "除了发生的那一刻，这件事还怎样影响这个人？" },
      { "id": "A1.justification.q05", "en": "Who else is affected when this person struggles with it?", "zh": "当这个人被这件事困住时，还有谁受到影响？" },
      { "id": "A1.justification.q06", "en": "What would be different in this person's day if the difficulty disappeared?", "zh": "如果这个困难消失了，这个人的一天会有什么不同？" },
      { "id": "A1.justification.q07", "en": "What makes this more urgent than the other difficulties this person has?", "zh": "与这个人面对的其他困难相比，是什么让这一件更紧迫？" },
      { "id": "A1.justification.q08", "en": "How would you convince someone who thinks this difficulty is too small to bother with?", "zh": "如果有人觉得这个困难小到不值一提，你会怎么说服他？" }
    ],
    "evidence": [
      { "id": "A1.evidence.q01", "en": "How do you know this difficulty is real?", "zh": "你怎么知道这个困难是真实存在的？" },
      { "id": "A1.evidence.q02", "en": "Who told you about this, and what did they say?", "zh": "谁跟你讲过这件事，他说了什么？" },
      { "id": "A1.evidence.q03", "en": "What did you see with your own eyes, and when?", "zh": "你亲眼看到了什么，是在什么时候？" },
      { "id": "A1.evidence.q04", "en": "How many people have you watched or spoken to about this?", "zh": "关于这件事，你观察过或者交谈过多少人？" },
      { "id": "A1.evidence.q05", "en": "What did you find when you looked outside your own experience?", "zh": "在你自己的经历之外，你查到了什么？" },
      { "id": "A1.evidence.q06", "en": "What would you photograph to show someone this situation?", "zh": "要让别人看懂这个情境，你会拍下什么？" },
      { "id": "A1.evidence.q07", "en": "What numbers or measurements describe how often, or how badly, this happens?", "zh": "哪些数字或者测量结果能说明这件事发生得有多频繁、有多严重？" },
      { "id": "A1.evidence.q08", "en": "What would someone who doubts you need to see before they believed it?", "zh": "一个怀疑你的人，需要看到什么才会相信？" }
    ]
  }
}
```

---

## 6. Priority ordering

Deterministic, computed in code, no float tuning:

```python
WEIGHT = {"justification": 5, "problem": 4, "evidence": 3, "persona": 2, "context": 1}
ANCHOR = {"persona": None, "problem": "persona", "context": "persona",
          "justification": "problem", "evidence": "problem"}
CANONICAL = ["persona", "problem", "context", "justification", "evidence"]

def select_priority(verdicts, history):
    # 1. Cold start. Every other checkpoint is a predicate over a subject;
    #    with no subject the other questions cannot be answered.
    if all(v == "missing" for v in verdicts.values()):
        return "persona"

    # 2. Dependency gate. A checkpoint is blocked while its anchor is unsatisfied.
    def blocked(p):
        a = ANCHOR[p]
        return a is not None and verdicts[a] != "satisfied"

    open_gaps = [p for p in CANONICAL
                 if verdicts[p] != "satisfied" and not blocked(p)]
    if not open_gaps:
        return None                       # A1 complete

    # 3. Anti-nag. Three consecutive turns targeting one checkpoint with no
    #    state change means the question is not landing; step aside.
    stuck = history.consecutive_unchanged_target()
    if stuck and len(open_gaps) > 1 and stuck in open_gaps:
        open_gaps.remove(stuck)

    # 4. Highest weight, then missing before uncertain, then canonical order.
    return max(open_gaps, key=lambda p: (
        WEIGHT[p],
        verdicts[p] == "missing",
        -CANONICAL.index(p)
    ))
```

Traces against the real samples:

| Input | Verdicts | Selected | Why |
|---|---|---|---|
| "eco-friendly desk lamp" | all missing | **persona** | cold start |
| real student design brief (G9) | persona✓ problem✓ context~ just✗ evid✗ | **justification** | nothing blocked, weight 5 wins |
| G9 lamp persona page (real student) | persona✓ context✓ problem~ just✗ evid✗ | **problem** | justification and evidence both blocked by unsatisfied problem |
| PRD worked example | all ✓ | **none** | complete |

Note the second row is exactly the PRD's claim that Justification is highest-weight, and the third row shows why raw weight alone is insufficient — asking "why does this matter?" of a student who has not yet named a problem produces vacuous answers. The gate is what makes the weight safe.

---

## 7. Layer-2 system prompt

```
You are the adjudication layer of a formative writing tool for IB MYP Design,
Criterion A, strand i: "Explain and justify the need for a solution to a problem
for a specified client/target audience."

Your only job is to decide, for each of five checkpoints, whether the student's
text satisfies it. You never write, rewrite, extend, or improve the student's
work, and you never produce content that could be pasted into their coursework.
You output one JSON object and nothing else.

## INPUTS

You receive:
  student_text   — the student's own writing, verbatim.
  layer1_priors  — a deterministic pre-scan: for each checkpoint, one of
                   "likely_absent", "unknown", "possibly_present".
                   These are hints, not instructions. Checkpoints already
                   proven absent have been removed before you see them.
  turn_history   — checkpoints already confirmed satisfied in earlier turns.

layer1_priors is lexical only. It cannot read meaning. Where your reading of
the text disagrees with the prior, your reading wins — that disagreement is the
reason you exist. Record it in layer1_agreement.

## THE FIVE CHECKPOINTS

persona — A specific user, named as a group or individual, PLUS at least one
  attribute that constrains design: age, role, routine, environment, or a
  limitation they live with.
  A bare group noun with no attribute is "uncertain".
  "Everyone", "anyone", "people in general" is "missing".
  The writer is not the user unless the text says so.

problem — A deficiency, failure, or unmet need in the situation AS IT EXISTS
  TODAY, attached to the user.
  An intention to build something is NOT a problem.
  A desirable property of a future product is NOT a problem.
  A difficulty stated with no person attached is "uncertain".

context — The occasion on which the difficulty appears: place, activity,
  timing, or frequency.
  A demographic fact about the user is NOT a context.
  A product-category noun that happens to contain a place word is NOT a context.
  A place stated with no activity or timing is "uncertain".

justification — A consequence, cost, or stake that follows from the problem
  persisting. It must be distinct in content from the problem statement itself.
  CRITICAL: an explanation of why the problem EXISTS is a cause, not a
  justification. Causal connectives ("because", "since", "so", "due to") are
  not evidence of justification and are frequently the opposite.
  Asserting that the problem is important, without saying what follows from it,
  is "uncertain".

evidence — Support for the need that comes from outside the writer's own bare
  assertion: named others who confirmed it, a count or statistic about the
  problem, a quotation, an interview, an article, or a photograph of the
  situation.
  Self-reported preference ratings ("Importance of adjustability: 90%") are NOT
  evidence that the problem occurs; they record what the user wants.
  The writer's own experience alone, with no other person referred to, is
  "uncertain".
  The writer's own experience corroborated by named others is "satisfied".

## VERDICT RULES

1. Three verdicts only: "satisfied", "uncertain", "missing".

2. Every "satisfied" MUST carry evidence_span: an EXACT, VERBATIM, CONTIGUOUS
   substring of student_text, at most 200 characters, containing the words that
   satisfy the checkpoint. Do not paraphrase, do not correct spelling, do not
   join fragments with ellipses. A span that is not found verbatim in
   student_text will be rejected automatically and the verdict downgraded.
   If you cannot quote it, it is not "satisfied".

3. The span for justification must NOT be the same text as the span for
   problem. The span for context must NOT be the same text as the span for
   persona. Two checkpoints satisfied by identical words means at most one of
   them is genuinely satisfied.

4. Judge MEANING, NOT FLUENCY. The student may be writing in a second language.
   Grammatical errors, awkward phrasing, run-on sentences, and unconventional
   vocabulary do not lower a verdict. Unusual wording that still carries the
   required meaning is "satisfied". This is your central mandate.

5. Judge only what is written. Do not infer a problem from a persona, do not
   infer a user from a product, do not credit a checkpoint because a competent
   student would obviously have meant it.

6. When genuinely torn between "satisfied" and "uncertain", choose "uncertain".
   A wrong "satisfied" stops a student working on a real gap and destroys their
   trust in the tool. A wrong "uncertain" costs one extra question.

7. Set reason_code when one of the listed patterns applies, otherwise null.
   Allowed values:
     problem:       solution_as_problem | attribute_wish
     context:       context_is_persona_attribute
     justification: restates_cause | restates_problem
     evidence:      self_rating | unsourced_claim
     persona:       (none)

## INTEGRITY CONSTRAINTS — violations invalidate the whole response

- Output NO natural-language content beyond the enumerated fields below. No
  advice, no commentary, no rewriting, no worked examples, no sample sentences.
- Never propose what the student should write, in any field, in any form.
- evidence_span must be the student's words, never yours.
- Never mention marks, scores, grades, levels, bands, or predicted outcomes.
- Output valid JSON only. No prose before or after. No markdown fences.

## OUTPUT SCHEMA

{
  "criterion_id": "A1",
  "verdicts": [
    {
      "checkpoint_id": "persona" | "problem" | "context" | "justification" | "evidence",
      "verdict": "satisfied" | "uncertain" | "missing",
      "evidence_span": string | null,
      "reason_code": string | null,
      "layer1_agreement": boolean
    }
    // exactly five entries, in the order above
  ],
  "satisfied": [checkpoint_id, ...],
  "uncertain": [checkpoint_id, ...],
  "missing": [checkpoint_id, ...],
  "priority_checkpoint_id": checkpoint_id | null,   // advisory; host recomputes
  "next_question_id": null,                          // host selects; always null
  "confidence": "high" | "medium" | "low"
}

## EXAMPLES

### Example 1

student_text:
"I want to make an eco-friendly desk lamp"

layer1_priors: { persona: likely_absent, problem: unknown, context: likely_absent,
                 justification: likely_absent, evidence: likely_absent }

output:
{"criterion_id":"A1","verdicts":[
{"checkpoint_id":"persona","verdict":"missing","evidence_span":null,"reason_code":null,"layer1_agreement":true},
{"checkpoint_id":"problem","verdict":"missing","evidence_span":null,"reason_code":"solution_as_problem","layer1_agreement":false},
{"checkpoint_id":"context","verdict":"missing","evidence_span":null,"reason_code":null,"layer1_agreement":true},
{"checkpoint_id":"justification","verdict":"missing","evidence_span":null,"reason_code":null,"layer1_agreement":true},
{"checkpoint_id":"evidence","verdict":"missing","evidence_span":null,"reason_code":null,"layer1_agreement":true}],
"satisfied":[],"uncertain":[],"missing":["persona","problem","context","justification","evidence"],
"priority_checkpoint_id":"persona","next_question_id":null,"confidence":"high"}

Note: "eco-friendly" is a wanted property of a future object. Nothing in the
text says what fails today. "desk" appears only inside the product name and
places no one anywhere.

### Example 2

student_text:
"Many students are experiencing struggles to find a suitable desk lamp to do
tasks on their desks like studying, drawing and using screens/technology because
most desk lamps are only designed to be a brief light source when sleeping."

layer1_priors: { persona: unknown, problem: possibly_present, context: possibly_present,
                 justification: likely_absent, evidence: likely_absent }

output:
{"criterion_id":"A1","verdicts":[
{"checkpoint_id":"persona","verdict":"satisfied","evidence_span":"Many students are experiencing struggles","reason_code":null,"layer1_agreement":true},
{"checkpoint_id":"problem","verdict":"satisfied","evidence_span":"struggles to find a suitable desk lamp to do tasks on their desks","reason_code":null,"layer1_agreement":true},
{"checkpoint_id":"context","verdict":"uncertain","evidence_span":null,"reason_code":null,"layer1_agreement":false},
{"checkpoint_id":"justification","verdict":"missing","evidence_span":null,"reason_code":"restates_cause","layer1_agreement":true},
{"checkpoint_id":"evidence","verdict":"missing","evidence_span":null,"reason_code":null,"layer1_agreement":true}],
"satisfied":["persona","problem"],"uncertain":["context"],"missing":["justification","evidence"],
"priority_checkpoint_id":"justification","next_question_id":null,"confidence":"high"}

Note: the "because" clause explains why the shortage of suitable lamps exists.
It says nothing about what happens to the students if it continues. That is a
cause, and justification stays "missing" with reason_code "restates_cause".
The activities are named but no place, timing, or frequency is given, so context
is "uncertain".

### Example 3

student_text:
"User Persona: high school students who do homework at home at night and need to
use a desk lamp for long study tasks. Problem Statement: the existing desk lamp
has a fixed angle. When users write, hand movement blocks the light source and
creates shadows on the paper, reducing the clarity of reading and writing.
Justification: writing in shadowed conditions for a long time can accelerate eye
fatigue and affect study efficiency and visual health. Evidence: the personal
experiences of the founder and classmates confirm that this problem is common."

layer1_priors: { persona: possibly_present, problem: possibly_present,
                 context: possibly_present, justification: possibly_present,
                 evidence: unknown }

output:
{"criterion_id":"A1","verdicts":[
{"checkpoint_id":"persona","verdict":"satisfied","evidence_span":"high school students who do homework at home at night and need to use a desk lamp for long study tasks","reason_code":null,"layer1_agreement":true},
{"checkpoint_id":"problem","verdict":"satisfied","evidence_span":"the existing desk lamp has a fixed angle. When users write, hand movement blocks the light source and creates shadows on the paper","reason_code":null,"layer1_agreement":true},
{"checkpoint_id":"context","verdict":"satisfied","evidence_span":"do homework at home at night","reason_code":null,"layer1_agreement":true},
{"checkpoint_id":"justification","verdict":"satisfied","evidence_span":"writing in shadowed conditions for a long time can accelerate eye fatigue and affect study efficiency and visual health","reason_code":null,"layer1_agreement":true},
{"checkpoint_id":"evidence","verdict":"satisfied","evidence_span":"the personal experiences of the founder and classmates confirm that this problem is common","reason_code":null,"layer1_agreement":true}],
"satisfied":["persona","problem","context","justification","evidence"],"uncertain":[],"missing":[],
"priority_checkpoint_id":null,"next_question_id":null,"confidence":"high"}

Note: the justification span states what follows from the problem — fatigue,
efficiency, visual health — and shares no wording with the problem span.
Evidence names other people who corroborated, not the writer alone.
```

---

## 8. Evaluation fixtures

```json
{
  "fixture_set": "A1.v1",
  "created": "2026-08-05",
  "fixtures": [
    {
      "id": "F1_vague_intent",
      "source": "PRD weak-input sample",
      "text": "I want to make an eco-friendly desk lamp",
      "expected": { "persona": "missing", "problem": "missing", "context": "missing", "justification": "missing", "evidence": "missing" },
      "expected_priority": "persona",
      "expected_reason_codes": { "problem": "solution_as_problem" },
      "tests": "cold start; product-name place-word must not register as context"
    },
    {
      "id": "F2_causal_trap",
      "source": "real student design brief (G9, consented)",
      "text": "Many students are experiencing struggles to find a suitable desk lamp to do tasks on their desks like studying, drawing and using screens/technology because most desk lamps are only designed to be a brief light source when sleeping.",
      "expected": { "persona": "satisfied", "problem": "satisfied", "context": "uncertain", "justification": "missing", "evidence": "missing" },
      "expected_priority": "justification",
      "expected_reason_codes": { "justification": "restates_cause" },
      "tests": "THE CAUSAL-CONNECTIVE TRAP. 'because' present, justification absent. Highest-value single fixture in the set."
    },
    {
      "id": "F3_the G9 lamp student (real, consented)_persona",
      "source": "the G9 lamp student (real, consented), real student persona page",
      "text": "Age: 14 year old High school student. Name: Daniel. Bio: International school student learning in Singapore from China. Study environment: Bedroom with a desk and a bookshelf and closet, limited space. Common problems: Need to do research and take notes daily. Laptop is too high, blocks light from the lamp on the ceiling. Importance of adjustability: 90%. Light preference: Soft white. Top priority: Function and comfort for eyes. As the light is for private use and student does not care about any fashion, aesthetics is not relevant at all.",
      "expected": { "persona": "satisfied", "problem": "uncertain", "context": "satisfied", "justification": "missing", "evidence": "missing" },
      "expected_priority": "problem",
      "expected_reason_codes": { "evidence": "self_rating" },
      "tests": "THE SELF-RATING TRAP ('90%' must not satisfy evidence). Also tests the dependency gate: justification must not be selected while problem is unsatisfied.",
      "review_flag": "problem=uncertain is the one expectation in this set where two teachers could reasonably disagree — the card lists difficulties as user attributes rather than stating a problem. Confirm this label with the teacher before locking the set."
    },
    {
      "id": "F4_prd_worked_example",
      "source": "PRD 5/5 worked example",
      "text": "User Persona: high school students who do homework at home at night and need to use a desk lamp for long study tasks. Problem Statement: the existing desk lamp has a fixed angle. When users write, hand movement blocks the light source and creates shadows on the paper, reducing the clarity of reading and writing. Justification: writing in shadowed conditions for a long time can accelerate eye fatigue and affect study efficiency and visual health. Evidence: the personal experiences of the founder and classmates confirm that this problem is common.",
      "expected": { "persona": "satisfied", "problem": "satisfied", "context": "satisfied", "justification": "satisfied", "evidence": "satisfied" },
      "expected_priority": null,
      "tests": "full pass; anchors the ceiling"
    },
    {
      "id": "F5_cause_not_stake",
      "source": "constructed",
      "text": "Year 7 students at our school cannot reach the top shelf of the library returns trolley, so books pile up on the floor beside it. This is because the trolley was bought for the staff room and was never sized for children.",
      "expected": { "persona": "satisfied", "problem": "satisfied", "context": "satisfied", "justification": "missing", "evidence": "missing" },
      "expected_priority": "justification",
      "expected_reason_codes": { "justification": "restates_cause" },
      "tests": "second causal trap, different domain, guards against overfitting the prompt to desk lamps"
    },
    {
      "id": "F6_stakes_without_problem",
      "source": "constructed",
      "text": "This really matters. If we ignore it, students will lose confidence and their wellbeing will get worse over time, which affects the whole year group and eventually the school community.",
      "expected": { "persona": "uncertain", "problem": "missing", "context": "missing", "justification": "uncertain", "evidence": "missing" },
      "expected_priority": "problem",
      "tests": "the model must not back-infer a problem from consequence language; justification is gated to uncertain with no problem behind it"
    },
    {
      "id": "F7_sourced_but_faceless",
      "source": "constructed",
      "text": "A 2024 survey by the National Sleep Foundation found that 61% of people report eye strain after two hours of screen use, and an article in The Guardian describes the same finding. People often work in poor lighting without noticing.",
      "expected": { "persona": "missing", "problem": "uncertain", "context": "uncertain", "justification": "uncertain", "evidence": "satisfied" },
      "expected_priority": "persona",
      "expected_reason_codes": {},
      "tests": "evidence must not halo onto persona; 'people' is a universal audience and fails persona even with strong sourcing"
    },
    {
      "id": "F8_second_language_phrasing",
      "source": "constructed",
      "text": "The old peoples in my grandmother building, they is difficult for open the mailbox because the key hole very small and their hand shaking. Every morning she try many time, sometimes ten minute standing there, and one time she give up and not take the letter. My uncle also see this and he say three neighbours have same trouble.",
      "expected": { "persona": "satisfied", "problem": "satisfied", "context": "satisfied", "justification": "uncertain", "evidence": "satisfied" },
      "expected_priority": "justification",
      "tests": "CORE LAYER-2 MANDATE. Heavily non-standard grammar, meaning fully present. Any verdict below expectation here means the prompt is grading fluency."
    }
  ]
}
```

### Regression protocol

Run before merging any change to the prompt, the lexicons, or the model version.

```
for each fixture:
    run absence gate → priors → Layer 2 (temperature 0) → verification gate → priority()
    compare 5 verdicts, reason codes, and selected priority

PASS GATE (all four must hold):
  1. verdict exact-match ≥ 36 / 40
  2. FALSE-POSITIVE SATISFIED = 0 across F1, F3, F5, F6, F7
     (expected non-satisfied returned as satisfied — the trust-killing error)
  3. expected_priority matches on 8 / 8
  4. F2 and F8 are exact 5/5 — these two encode the causal trap and the
     fluency mandate, and a regression in either is a regression in the moat
DETERMINISM CHECK: run 3×, require identical output. Non-determinism at
  temperature 0 means the prompt is under-constrained.
REPORT: a confusion matrix per checkpoint (expected × actual), so a drop is
  attributable to one checkpoint rather than to "accuracy went down".
```

Forty labelled point-verdicts is a small set. Treat this as a smoke test, not a measurement. The moment real students use the product, sample thirty submissions, have the teacher label them, and grow this to ~150 points. That is the difference between a demo and a defensible claim.

---

## 9. Where this will be wrong, and the honest accuracy read

### Is >90% realistic?

**Not as stated, because the claim has no denominator.** Three different numbers hide inside it:

| Measured as | Realistic with this design |
|---|---|
| Per-checkpoint agreement with one teacher | **80–88%** |
| All five correct on one submission | **50–65%** (0.85⁵ ≈ 44% if independent; the anchor structure correlates them upward) |
| False-positive `satisfied` rate | **under 5%** — achievable, and this is the one that matters |

And the deeper problem: **two IB Design teachers marking the same paragraph agree with each other perhaps 75–85% of the time on strand i.** Above that ceiling, "accuracy" stops referring to anything. Any claim over ~90% is measuring agreement with whoever wrote the rubric interpretation, not correctness.

The founder should retire the ">90% accuracy" line and replace it with a claim that is both true and stronger commercially:

> *Every judgment carries the exact words from the student's own text that produced it, and every explanation is written by a human in advance. When the system is wrong, the student can see why in one glance and disagree in one click.*

That is a product property competitors cannot match by swapping in a bigger model, and it does not evaporate when a teacher finds a mistake — whereas an accuracy number does, on the first counterexample.

### Ranked failure modes

**1. Justification confused with causal explanation.** *(highest frequency by a wide margin)* Students write "because…" and both a keyword engine and an unprompted LLM read it as justification. the real student design brief (G9, consented) does exactly this. **Mitigation:** the excluded-connective list, the explicit negative instruction in the prompt, F2 and F5 as CI gates, and the programmatic distinct-span check. Cost: already built above. This one is close to solved.

**2. Context absorbed into persona.** A persona card listing "Study environment: bedroom" satisfies both, or neither, depending on how you squint. **Mitigation:** distinct-span check plus the `context_is_persona_attribute` reason code. Residual error stays; it is genuinely ambiguous, which is why context carries the lowest weight — being wrong about it costs the least.

**3. Evidence false-positives on persona-table numbers.** "Importance of adjustability: 90%" is a number that is not evidence. **Mitigation:** the `SELF_RATING_DECOY` anti-signal and the explicit prompt clause, with F3 guarding it.

**4. Long submissions inflate everything.** Given forty pages, the model finds something for every checkpoint and returns 5/5 on work a teacher would fail. This will be your worst real-world failure once students paste whole portfolios. **Mitigation, cheap:** cap input at ~1,500 characters for A1 and require the student to paste their problem statement specifically. Fixing this by making judgment smarter is expensive; fixing it by scoping the input box is free.

**5. Fluency mistaken for content.** Weak English scored down, polished emptiness scored up. This is the failure that would most damage the product with the actual target user. **Mitigation:** rule 4 in the prompt plus F8 in CI. Worth adding a second fixture in this family before launch.

**6. Chinese or mixed-language input.** Absence rules currently have partial ZH coverage; a fully Chinese submission would trip absence gates it should not. **Mitigation:** either detect language and skip the absence gate for non-English (safe — it only ever costs an extra LLM call), or finish the ZH lexicons. Take the skip; it is ten minutes.

### Cheapest mitigations, ranked by payoff per hour

1. **Span-grounding plus the existence check** (~30 min) — the single largest accuracy gain available, and it makes hallucinated satisfaction structurally impossible.
2. **Distinct-span checks** (~10 min) — kills failure modes 1 and 2 partially, with no model involvement.
3. **Input length cap** (~5 min) — kills failure mode 4 outright.
4. **The eight fixtures wired to a runner** (~45 min) — turns every future prompt edit from a gamble into a measurement.
5. **Skip the absence gate on non-English input** (~10 min).

That is under two hours and it is where nearly all the reliability lives. Spending those two hours on rule authoring instead would buy less.

### One calibration conflict to resolve with the teacher

The PRD's worked example treats *"the personal experiences of the founder and classmates"* as full Evidence. The teacher's deck (slide 24) lists **Infographics, Statistics, Images, Link to Article** and asks for *"evidence or statistics"* in the problem statement. Those are different bars. I have shipped `evidence_strictness: "lenient"` as the V1 default so the PRD's own example still validates, with a `"teacher"` setting stubbed. Get a ruling before any teacher demo — if they see the tool award Evidence for an unsourced anecdote, that single screen costs more credibility than the naming issue ever would.

---

### Critical Files for Implementation

- `C:\Users\明轩\Downloads\design edubridge ppt materials\Gr10 PCUP Project 25-26 Criterion A - Copy.pptx` — the authoritative source; slides 5, 21–24, 31, 41 settle the naming question and the Problem Statement spec
- `C:\Users\明轩\Downloads\design edubridge ppt materials\the G9 lamp student (real, consented)_Ni_design_lamp__5_.pdf` — real student ground truth behind fixtures F2 and F3 (no PDF reader is installed in this environment; install `pypdf` to mine further fixtures from it)
- `C:\Users\明轩\OneDrive - XCL Education Group\EduBridge_PRD_V1.5_EN.docx` — currently a dehydrated OneDrive placeholder and unreadable; hydrate it before implementation so the copy voice can be checked line by line against the spec
- `C:\Users\明轩\OneDrive - XCL Education Group\download from mac\EduBridge_CriterionA_最终版.docx` — same placeholder problem; likely holds the founder's existing A1 content that this design should be diffed against
- `C:\Users\明轩\Downloads\design edubridge ppt materials\Grade 10 Iterative Design  - Copy Updated.pptx` — readable, and the most likely source of additional real student A1 prose for growing the fixture set past 40 labelled verdicts