import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import {
  CHECKPOINT_FUSE,
  SUB_ELEMENT_FAILURE_BUDGET,
  asksFor,
  deadStreak,
  failuresFor,
  fuseBlown,
  selectTarget,
  stopReason,
  type GenerationAttempt,
} from "@/lib/orchestration";

/**
 * S2-J2 three-round orchestration. The work order names five properties to
 * pin; each has a test below, plus the coverage/retry ordering and the
 * generation boundary.
 */

const pack = getContentPack("A1")!;
const persona = pack.criterion.checkpoints.find((c) => c.id === "persona")!;
const context = pack.criterion.checkpoints.find((c) => c.id === "context")!;

const NAMED = "sub:persona.named_user";
const ATTR = "sub:persona.distinguishing_attribute";
const PLACE = "sub:context.place";
const OCCASION = "sub:context.occasion";

const bothOpen = { [NAMED]: "absent", [ATTR]: "absent" } as const;

const att = (
  targetSubId: string | null,
  satisfied = false,
  litUp = false,
  checkpointId = "persona"
): GenerationAttempt => ({ checkpointId, targetSubId, satisfied, litUp });

describe("coverage before retry", () => {
  it("first question goes to the heaviest open sub-element", () => {
    const c = selectTarget(persona, bothOpen, [])!;
    expect(c.subElement.id).toBe(NAMED); // weight 2
    expect(c.phase).toBe("coverage");
    expect(c.rung).toBe(0);
  });

  it("second question goes to the OTHER one, not a sharper version of the first", () => {
    // The whole point of coverage-first: sharpening one gap three times while
    // never mentioning the other is how a student ends up re-answering what
    // they already gave while the real hole is never raised.
    const c = selectTarget(persona, bothOpen, [att(NAMED)])!;
    expect(c.subElement.id).toBe(ATTR);
    expect(c.phase).toBe("coverage");
    expect(c.rung).toBe(0);
  });

  it("only after every open gap is covered does retry begin, at a deeper rung", () => {
    const c = selectTarget(persona, bothOpen, [att(NAMED), att(ATTR)])!;
    expect(c.subElement.id).toBe(NAMED);
    expect(c.phase).toBe("retry");
    expect(c.rung).toBe(1); // one ask already spent on it
  });

  it("a landed sub-element is never covered or retried", () => {
    const c = selectTarget(persona, { [NAMED]: "present", [ATTR]: "absent" }, [])!;
    expect(c.subElement.id).toBe(ATTR);
  });
});

describe("budget: three failures per SUB-ELEMENT, not per checkpoint", () => {
  it("a sub-element at its budget stops — and the other one keeps going", () => {
    // This is the migration in one assertion: the old rule would have stopped
    // the whole checkpoint here.
    // A lit-up attempt is still a FAILURE — it just resets the streak. Three
    // charged to NAMED, one to ATTR, and the streak alive so the fuse is not
    // what stops anything here.
    const attempts = [
      att(NAMED), att(ATTR), att(NAMED, false, true), att(NAMED),
    ];
    expect(failuresFor(attempts, NAMED)).toBe(SUB_ELEMENT_FAILURE_BUDGET);
    expect(fuseBlown(attempts, "persona")).toBe(false);
    const c = selectTarget(persona, bothOpen, attempts)!;
    expect(c.subElement.id).toBe(ATTR);
  });

  it("a SATISFIED answer consumes no budget", () => {
    const attempts = [att(NAMED, true), att(NAMED, true), att(NAMED, true)];
    expect(failuresFor(attempts, NAMED)).toBe(0);
    // Coverage still sends the next question to the gap nobody has asked about
    // yet — being asked is not the same as being charged.
    expect(selectTarget(persona, bothOpen, attempts)!.subElement.id).toBe(ATTR);
    // ...and NAMED remains fully eligible afterwards, its budget untouched.
    const covered = [...attempts, att(ATTR)];
    const next = selectTarget(persona, bothOpen, covered)!;
    expect(next.subElement.id).toBe(NAMED);
    expect(next.phase).toBe("retry");
  });

  it("both sub-elements spent → the checkpoint has nothing left to ask", () => {
    const attempts = [
      // interleaved with lit-ups so the fuse never blows first
      att(NAMED), att(ATTR), att(NAMED, false, true), att(ATTR, false, true),
      att(NAMED), att(ATTR),
    ];
    expect(selectTarget(persona, bothOpen, attempts)).toBeNull();
    expect(stopReason(persona, bothOpen, attempts)).toBe("budget");
  });
});

describe("fuse: three dead attempts in a row on one checkpoint", () => {
  it("blows after three consecutive failures with nothing lighting up", () => {
    const attempts = [att(NAMED), att(ATTR), att(NAMED)];
    expect(deadStreak(attempts, "persona")).toBe(CHECKPOINT_FUSE);
    expect(fuseBlown(attempts, "persona")).toBe(true);
    expect(selectTarget(persona, bothOpen, attempts)).toBeNull();
    expect(stopReason(persona, bothOpen, attempts)).toBe("fuse");
  });

  it("a sub-element lighting up resets the STREAK — earning more road", () => {
    const attempts = [att(NAMED), att(ATTR), att(NAMED, false, true)];
    expect(deadStreak(attempts, "persona")).toBe(0);
    expect(fuseBlown(attempts, "persona")).toBe(false);
  });

  it("...but the failures already charged stay charged", () => {
    // Only the streak resets. Lighting something up buys more attempts on the
    // checkpoint, not a fresh budget for a sub-element already spent.
    const attempts = [att(NAMED), att(NAMED), att(NAMED, false, true)];
    expect(deadStreak(attempts, "persona")).toBe(0);
    expect(failuresFor(attempts, NAMED)).toBe(3);
    expect(selectTarget(persona, bothOpen, attempts)!.subElement.id).toBe(ATTR);
  });

  it("a satisfied answer also ends the streak", () => {
    const attempts = [att(NAMED), att(ATTR), att(NAMED, true)];
    expect(deadStreak(attempts, "persona")).toBe(0);
  });

  it("another checkpoint's failures do not blow this one's fuse", () => {
    const attempts = [
      att("sub:problem.stated_deficiency", false, false, "problem"),
      att("sub:problem.stated_deficiency", false, false, "problem"),
      att("sub:problem.stated_deficiency", false, false, "problem"),
    ];
    expect(fuseBlown(attempts, "problem")).toBe(true);
    expect(fuseBlown(attempts, "persona")).toBe(false);
  });

  it("the fuse stops the checkpoint even with budget left", () => {
    const attempts = [att(NAMED), att(ATTR), att(ATTR)];
    expect(failuresFor(attempts, NAMED)).toBeLessThan(SUB_ELEMENT_FAILURE_BUDGET);
    expect(selectTarget(persona, bothOpen, attempts)).toBeNull();
  });
});

describe("equal-weight sub-elements (context) still order deterministically", () => {
  it("absent before unclear at equal weight, in coverage", () => {
    const c = selectTarget(context, { [PLACE]: "unclear", [OCCASION]: "absent" }, [])!;
    expect(c.subElement.id).toBe(OCCASION);
  });

  it("and symmetrically, so it is not declaration order in disguise", () => {
    const c = selectTarget(context, { [PLACE]: "absent", [OCCASION]: "unclear" }, [])!;
    expect(c.subElement.id).toBe(PLACE);
  });
});

describe("FA-6 behaviour (b): the follow-up pivots to the uncovered half", () => {
  const evidence = pack.criterion.checkpoints.find((c) => c.id === "evidence")!;
  const SOURCE = "sub:evidence.checkable_source";
  const SUPPORTS = "sub:evidence.supports_problem";

  it("pivots to supports_problem even while checkable_source is still unclear", () => {
    // The recalibration's real guarantee. checkable_source outweighs
    // supports_problem (2 vs 1) and is NOT landed when unclear — so weight
    // alone would ask about it again, which is the loop the product owner hit.
    // Coverage outranks weight: it has already been asked, the other half has
    // not, so the question moves on.
    const afterFa6 = [
      { checkpointId: "evidence", targetSubId: SOURCE, satisfied: false, litUp: false },
    ];
    const c = selectTarget(
      evidence,
      { [SOURCE]: "unclear", [SUPPORTS]: "absent" },
      afterFa6
    )!;
    expect(c.subElement.id).toBe(SUPPORTS);
    expect(c.phase).toBe("coverage");
  });

  it("and pivots the same way when it lands as present", () => {
    // Both members of the tolerance set produce the same next question, which
    // is why widening the set costs the design nothing.
    const afterFa6 = [
      { checkpointId: "evidence", targetSubId: SOURCE, satisfied: false, litUp: true },
    ];
    const c = selectTarget(
      evidence,
      { [SOURCE]: "present", [SUPPORTS]: "absent" },
      afterFa6
    )!;
    expect(c.subElement.id).toBe(SUPPORTS);
  });
});

describe("stop semantics", () => {
  it("stopping is never 'no gap' — an all-landed checkpoint stops for a different reason", () => {
    const landed = { [NAMED]: "present", [ATTR]: "present" } as const;
    expect(selectTarget(persona, landed, [])).toBeNull();
    // nothing open, so this is completion, not a stop
    expect(stopReason(persona, landed, [])).toBeNull();
  });

  it("a new generation resets everything — an empty log is a clean slate", () => {
    // The client clears the attempt log on every scan. Stopping is always "for
    // this round"; the gap itself stays open and visible.
    const spent = [att(NAMED), att(ATTR), att(NAMED)];
    expect(selectTarget(persona, bothOpen, spent)).toBeNull();
    expect(selectTarget(persona, bothOpen, [])).not.toBeNull();
  });

  it("both stop reasons are distinguishable internally", () => {
    const fuse = [att(NAMED), att(ATTR), att(NAMED)];
    const budget = [
      att(NAMED), att(ATTR), att(NAMED, false, true), att(ATTR, false, true),
      att(NAMED), att(ATTR),
    ];
    expect(stopReason(persona, bothOpen, fuse)).toBe("fuse");
    expect(stopReason(persona, bothOpen, budget)).toBe("budget");
    // ...and the student sees one sentence true of both (ui.parked.body, after
    // the stopping attempt's own reason — fix round 2, item 9)
  });
});

describe("ask counting", () => {
  it("counts asks separately from failures", () => {
    const attempts = [att(NAMED, true), att(NAMED), att(ATTR)];
    expect(asksFor(attempts, NAMED)).toBe(2);
    expect(failuresFor(attempts, NAMED)).toBe(1);
    expect(asksFor(attempts, ATTR)).toBe(1);
  });

  it("a ladder-only question (no target) charges no sub-element", () => {
    const attempts = [att(null), att(null), att(null)];
    expect(failuresFor(attempts, NAMED)).toBe(0);
    // it still counts toward the checkpoint's fuse — three dead rounds are
    // three dead rounds however the question was chosen
    expect(fuseBlown(attempts, "persona")).toBe(true);
  });
});
