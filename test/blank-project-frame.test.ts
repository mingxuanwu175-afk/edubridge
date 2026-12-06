import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { getContentPack } from "@/content/registry";
import { draftHash, frameIsUsable } from "@/lib/frame";
import { normalizeForSpan } from "@/lib/rules/normalize";
import { applyAnswerGates } from "@/lib/answer-merge";
import { buildAnswerUserPrompt, answerJudgmentUserPrompt, callAnswerJudgment } from "@/lib/ai/answer";
import { mergeVerdicts } from "@/lib/merge";
import { runRules } from "@/lib/rules/engine";
import { POST as analyze } from "@/app/api/analyze/route";
import { POST as answer } from "@/app/api/answer/route";
import { clearVerdictCache } from "@/lib/ai/cache";
import { initialState, reducer, saveSession, loadSession, officialAnswerBody } from "@/hooks/useQuickCheck";
import { FA_DRAFT, FA_FRAME } from "./fixtures/answer-samples";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import { AnalyzeResponseSchema, AnswerResponseSchema, type ProjectFrame } from "@/lib/types";

const { create } = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock("@/lib/ai/client", async (load) => ({
  ...await load<typeof import("@/lib/ai/client")>(),
  getAnthropicClient: () => ({ messages: { create } }),
}));
const pack = getContentPack("A1")!;
const cp = pack.criterion.checkpoints.find(c => c.id === "context")!;
const question = pack.questions.sets[cp.question_set][0];
const ANSWER = "The user works at one small desk before the next lesson.";
const rawAnswer: AnswerVerdict = {
  verdict:"satisfied",reason_code:null,frame_link:"different",evidence_role:"unclear",
  evidence_span:ANSWER,sub_elements:Object.fromEntries((cp.sub_elements??[]).map(s=>[s.id,"present"])),
};
const exchanges = [{ id:"current",question:question.en,text:ANSWER }];
const blankStrings = ["", " ", "\t", "\r\n", "\u00a0", "\u2003", "\u3000", "\ufeff", " \t\u00a0\u2003\u3000\ufeff\r\n"];
function ai(frame: ProjectFrame | null, contextSatisfied = true): AiVerdict {
  return {
    criterion_id:"A1",
    verdicts:pack.criterion.checkpoints.map(c=>({
      checkpoint_id:c.id,verdict:c.id==="context"&&contextSatisfied?"satisfied":"missing",
      evidence_span:c.id==="context"&&contextSatisfied?"on one small desk":null,
      reason_code:null,layer1_agreement:true,frame_link:"different",
      sub_elements:Object.fromEntries((c.sub_elements??[]).map(s=>[s.id,"present"])),
    })),
    project_frame:{user_span:frame?.userSpan??null,problem_span:frame?.problemSpan??null},
    satisfied:[],uncertain:[],missing:[],priority_checkpoint_id:null,next_question_id:null,evidence_role:"unclear",
  };
}
function merged(frame: ProjectFrame | null) {
  return mergeVerdicts({pack,ai:ai(frame),studentText:FA_DRAFT,rules:runRules(pack.criterion,FA_DRAFT),knownStatuses:{}});
}
function gate(frame: ProjectFrame | null, over: Partial<AnswerVerdict>={}) {
  return applyAnswerGates({checkpointId:"context",ai:{...rawAnswer,...over},answers:[{id:"current",text:ANSWER}],draftText:FA_DRAFT,frame,rules:pack.criterion.judgment_rules});
}
const response=(raw: unknown)=>({content:[{type:"text",text:JSON.stringify(raw)}],stop_reason:"end_turn",usage:{output_tokens:1}});
beforeEach(()=>{
  create.mockReset();clearVerdictCache();
  vi.stubEnv("MOCK_MODE","0");vi.stubEnv("ANALYSIS_MODEL","offline-blank-frame");
  vi.spyOn(console,"warn").mockImplementation(()=>{});
  vi.spyOn(console,"error").mockImplementation(()=>{});
});
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();vi.restoreAllMocks();clearVerdictCache()});

describe("normalized blank frame fields have no coherence authority",()=>{
  for(const field of ["problemSpan","userSpan"] as const) {
    it.each(blankStrings.map((value,index)=>({value,index})))(field+" case $index is neutral in scan, answer and prompt",({value})=>{
      expect(normalizeForSpan(value)).toBe("");
      const frame={...FA_FRAME,[field]:value};
      expect(frameIsUsable(frame,FA_DRAFT)).toBe(false);
      const result=merged(frame);
      expect(result.projectFrame).toBeNull();
      expect(result.degraded).toBe(false);
      const baseline=merged(null);
      expect(result.assessments).toEqual(baseline.assessments);
      expect(gate(frame)).toEqual(gate(null));
      expect(gate(frame).status).toBe("satisfied");
      expect(buildAnswerUserPrompt(cp,exchanges,FA_DRAFT,frame)).toBe(buildAnswerUserPrompt(cp,exchanges,FA_DRAFT,null));
      expect(answerJudgmentUserPrompt(pack.criterion,cp,exchanges,FA_DRAFT,frame)).toBe(answerJudgmentUserPrompt(pack.criterion,cp,exchanges,FA_DRAFT,null));
    });
  }
  it("keeps null user, a single character, punctuation and a non-normalized-away character",()=>{
    const frame={...FA_FRAME,userSpan:null};
    expect(frameIsUsable(frame,FA_DRAFT)).toBe(true);
    expect(frameIsUsable({...frame,problemSpan:"t"},FA_DRAFT)).toBe(true);
    expect(frameIsUsable({...frame,problemSpan:"."},FA_DRAFT)).toBe(true);
    const text="A constructed phrase with \u200b and a final sentence.";
    expect(normalizeForSpan("\u200b")).not.toBe("");
    expect(frameIsUsable({userSpan:null,problemSpan:"\u200b",draftHash:draftHash(text)},text)).toBe(true);
  });
  it("keeps stale, non-substring and null-problem host rejection",()=>{
    for(const f of [{...FA_FRAME,draftHash:"outdated"},{...FA_FRAME,problemSpan:"not in the draft"},{...FA_FRAME,problemSpan:null}]) {
      expect(frameIsUsable(f,FA_DRAFT)).toBe(false);
      expect(buildAnswerUserPrompt(cp,exchanges,FA_DRAFT,f)).toContain("project_frame (");
    }
  });
  it("does not repair a missing answer or bypass missing or false evidence",()=>{
    const frame={...FA_FRAME,problemSpan:" "};
    expect(gate(frame,{verdict:"missing",evidence_span:null}).status).toBe("missing");
    for(const span of [null,"Words that are not in the answer"]) {
      const result=gate(frame,{evidence_span:span});
      expect(result.status).toBe("missing");
      expect(result.cause).toBe("span_verification_failed");
      expect(result.span).toBeNull();
    }
  });
  it("keeps valid off-project evidence subject to the original cause priority",()=>{
    const valid=gate(FA_FRAME);
    expect(valid.status).toBe("missing");expect(valid.cause).toBe("coherence_mismatch");
    const badQuote=gate(FA_FRAME,{evidence_span:"not written"});
    expect(badQuote.cause).toBe("span_verification_failed");
  });
  it("the actual SDK wrapper sends the existing no-frame branch",async()=>{
    create.mockResolvedValue(response(rawAnswer));
    await callAnswerJudgment(pack.criterion,cp,exchanges,FA_DRAFT,{...FA_FRAME,problemSpan:"\u3000"});
    expect(create).toHaveBeenCalledTimes(1);
    const request=create.mock.calls[0][0];
    expect(request.messages[0].content).toBe(answerJudgmentUserPrompt(pack.criterion,cp,exchanges,FA_DRAFT,null));
  });
});

it("the real scan route and reducer publish a neutral frame without degrading the completed scan",async()=>{
  create.mockResolvedValue(response(ai({...FA_FRAME,problemSpan:" "})));
  const result=await analyze(new Request("http://localhost/api/analyze",{method:"POST",body:JSON.stringify({criterionId:"A1",text:FA_DRAFT})}));
  expect(result.status).toBe(200);
  const parsed=AnalyzeResponseSchema.parse(await result.json());
  expect(parsed.result.projectFrame).toBeNull();
  expect(parsed.result.degraded).toBe(false);
  const state=reducer({...initialState,seq:1},{type:"SCAN_OK",seq:1,response:parsed});
  expect(state.projectFrame).toBeNull();
  expect(state.views?.en.rows.find(row=>row.pointId==="context")?.status).toBe("satisfied");
});

it("a restored old blank frame reaches the real answer parser and gates without losing prior answers",async()=>{
  const map=new Map<string,string>();
  vi.stubGlobal("sessionStorage",{getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>map.set(k,v),removeItem:(k:string)=>map.delete(k)});
  create.mockResolvedValueOnce(response(ai(null,false)));
  const scanned=await analyze(new Request("http://localhost/api/analyze",{method:"POST",body:JSON.stringify({criterionId:"A1",text:FA_DRAFT})}));
  const payload=AnalyzeResponseSchema.parse(await scanned.json());
  let before=reducer({...initialState,draft:FA_DRAFT,seq:1},{type:"SCAN_OK",seq:1,response:payload});
  before={...before,activePointId:"context",answerDraft:ANSWER,projectFrame:{...FA_FRAME,problemSpan:" "}};
  saveSession(before,"A1");before=loadSession("A1","zh")!;
  const body=officialAnswerBody(before,"A1",false);
  create.mockResolvedValueOnce(response(rawAnswer));
  const res=await answer(new Request("http://localhost/api/answer",{method:"POST",body:JSON.stringify(body)}));
  const reply=AnswerResponseSchema.parse(await res.json());
  expect(reply.degraded).toBe(false);expect(reply.status).toBe("satisfied");
  const waiting=reducer(before,{type:"ANSWER_START",seq:2});
  const after=reducer(waiting,{type:"ANSWER_OK",seq:2,response:reply,answerText:ANSWER});
  expect(after.statuses.context).toBe("satisfied");
  expect(after.generationAttempts).toHaveLength(before.generationAttempts.length+1);
  expect(after.answers.context.at(-1)?.text).toBe(ANSWER);
});

