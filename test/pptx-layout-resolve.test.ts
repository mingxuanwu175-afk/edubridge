import { describe, expect, it } from "vitest";
import { CX, CY, defRPr, grp, lvl1, model, para, run, slide, sp, WHITE } from "./fixtures/pptx-layout-slides";
import type { DeckModel } from "@/lib/pptx-layout/read";

/** F15 design §7 L1: each link of each inheritance chain on its own. */

const firstRun = (d: DeckModel, shape = 0) => d.slides[0].shapes[shape].paras[0].runs[0];
const one = (shapes: string[], o = {}) => [slide(shapes, o)];
const BODY = { ph: { type: "body", idx: "1" } };

describe("paragraph default run properties", () => {
  const props = '<a:defRPr sz="800" b="false"><a:solidFill><a:srgbClr val="336699"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="Test EA"/></a:defRPr>';
  const style = lvl1(defRPr({ sz: 2000, b: true, colour: "#112233" }));
  it("resolves each field independently on the actual paragraph, including fields and explicit false", async () => {
    const field='<a:fld id="field"><a:t>Field</a:t></a:fld>';
    const first = '<a:p><a:pPr>'+props+'</a:pPr>'+run("small")+run("override",{sz:2400,b:true})+field+'</a:p>';
    const second = '<a:p>'+run("following")+'<a:endParaRPr sz="600"/></a:p>';
    const d = await model(one([sp([first,second],{lstStyle:style})]), {minorFont:{latin:"Local Latin",ea:""}});
    const [a,b]=d.slides[0].shapes[0].paras;
    expect(a.runs.map(r=>[r.size,r.bold,r.latin,r.ea,r.colour])).toEqual([
      [8,false,"Local Latin","Test EA","#336699"],[24,true,"Local Latin","Test EA","#336699"],[8,false,"Local Latin","Test EA","#336699"],
    ]);
    expect(b.runs[0]).toMatchObject({size:20,bold:true,colour:"#112233"});
  });
  it("keeps explicit unknowns, scales once, and inherits unstated fields", async () => {
    const p = '<a:p><a:pPr><a:defRPr><a:gradFill/><a:latin typeface=""/></a:defRPr></a:pPr>'+run("small",{b:false})+'</a:p>';
    const d=await model(one([sp([p],{lstStyle:style,bodyPr:'<a:normAutofit fontScale="50000"/>'})]));
    expect(firstRun(d)).toMatchObject({size:10,bold:false,latin:null,colour:null});
  });
});

describe("font size", () => {
  it("the run's own sz", async () => {
    expect(firstRun(await model(one([sp([para(run("x", { sz: 1400 }))])]))).size).toBe(14);
  });
  it("the shape's own list style at the paragraph's level", async () => {
    const d = await model(one([sp([para(run("x"), { lvl: 1 })], { lstStyle: `<a:lvl2pPr>${defRPr({ sz: 1100 })}</a:lvl2pPr>` })]));
    expect(firstRun(d).size).toBe(11);
  });
  it("the layout placeholder's list style", async () => {
    const d = await model(one([sp([para(run("x"))], BODY)]), {
      layoutShapes: [sp([], { ...BODY, lstStyle: lvl1(defRPr({ sz: 2400 })) })],
    });
    expect(firstRun(d).size).toBe(24);
  });
  it("the master placeholder's list style, matched by type", async () => {
    const d = await model(one([sp([para(run("x"))], { ph: { type: "title" } })]), {
      masterShapes: [sp([], { ph: { type: "title" }, lstStyle: lvl1(defRPr({ sz: 3600 })) })],
    });
    expect(firstRun(d).size).toBe(36);
  });
  it("the master's titleStyle, bodyStyle and otherStyle by what the shape is", async () => {
    const txStyles = `<p:titleStyle>${lvl1(defRPr({ sz: 4400 }))}</p:titleStyle><p:bodyStyle>${lvl1(defRPr({ sz: 2800 }))}</p:bodyStyle><p:otherStyle>${lvl1(defRPr({ sz: 1800 }))}</p:otherStyle>`;
    const d = await model(one([sp([para(run("t"))], { ph: { type: "ctrTitle" } }), sp([para(run("b"))], { ph: { idx: "1" } }), sp([para(run("o"))])]), { txStyles });
    expect(d.slides[0].shapes.map((s) => s.paras[0].runs[0].size)).toEqual([44, 28, 18]);
  });
  it("defaultTextStyle at the end of the chain", async () => {
    const d = await model(one([sp([para(run("x"))], BODY)]), { defaultTextStyle: lvl1(defRPr({ sz: 1800 })) });
    expect(firstRun(d).size).toBe(18);
  });
  it("a text box whose otherStyle and defaultTextStyle disagree is unknown", async () => {
    const d = await model(one([sp([para(run("x"))])]), { txStyles: `<p:otherStyle>${lvl1(defRPr({ sz: 1800 }))}</p:otherStyle>`, defaultTextStyle: lvl1(defRPr({ sz: 1200 })) });
    expect(firstRun(d).size).toBeNull();
  });
  it("nothing on the chain: unknown", async () => {
    expect(firstRun(await model(one([sp([para(run("x"))])]))).size).toBeNull();
  });
  it("normAutofit fontScale, the shape's own and inherited", async () => {
    const own = await model(one([sp([para(run("x", { sz: 2000 }))], { bodyPr: '<a:normAutofit fontScale="90000"/>' })]));
    expect(firstRun(own).size).toBeCloseTo(18);
    const inherited = await model(one([sp([para(run("x", { sz: 2000 }))], BODY)]), {
      layoutShapes: [sp([], { ...BODY, bodyPr: '<a:normAutofit fontScale="50000"/>' })],
    });
    expect(firstRun(inherited).size).toBeCloseTo(10);
  });
});

describe("font", () => {
  it("+mn-lt and +mj-ea go to the theme", async () => {
    const d = await model(one([sp([para(run("x", { latin: "+mn-lt", ea: "+mj-ea" }))])]), { minorFont: { latin: "Arial", ea: "宋体" }, majorFont: { latin: "Georgia", ea: "黑体" } });
    expect(firstRun(d).latin).toBe("Arial");
    expect(firstRun(d).ea).toBe("黑体");
  });
  it("an empty typeface is unknown", async () => {
    const d = await model(one([sp([para(run("x", { latin: "+mn-lt", ea: "+mn-ea" }))])]));
    expect(firstRun(d).latin).toBe("Calibri");
    expect(firstRun(d).ea).toBeNull();
    expect(firstRun(await model(one([sp([para(run("x", { latin: "" }))])]))).latin).toBeNull();
  });
});

describe("colour", () => {
  it("srgbClr directly", async () => {
    expect(firstRun(await model(one([sp([para(run("x", { colour: "#a0a0a0" }))])]))).colour).toBe("#A0A0A0");
  });
  it("schemeClr through the colour map to the theme", async () => {
    const d = await model(one([sp([para(run("x", { colour: '<a:solidFill><a:schemeClr val="tx1"/></a:solidFill>' }))])]));
    expect(firstRun(d).colour).toBe("#000000");
    const accent = await model(one([sp([para(run("x", { colour: '<a:solidFill><a:schemeClr val="accent1"/></a:solidFill>' }))])]));
    expect(firstRun(accent).colour).toBe("#4472C4");
  });
  it("a slide's clrMapOvr overrides the master's map", async () => {
    const d = await model(
      one([sp([para(run("x", { colour: '<a:solidFill><a:schemeClr val="tx1"/></a:solidFill>' }))])], {
        clrMapOvr: '<p:clrMapOvr><a:overrideClrMapping bg1="dk1" tx1="lt1" bg2="dk2" tx2="lt2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/></p:clrMapOvr>',
      })
    );
    expect(firstRun(d).colour).toBe("#FFFFFF");
  });
  it("sysClr uses lastClr", async () => {
    const d = await model(one([sp([para(run("x", { colour: '<a:solidFill><a:sysClr val="windowText" lastClr="1F1F1F"/></a:solidFill>' }))])]));
    expect(firstRun(d).colour).toBe("#1F1F1F");
  });
  it("any transform (lumMod) is unknown", async () => {
    const d = await model(one([sp([para(run("x", { colour: '<a:solidFill><a:schemeClr val="tx1"><a:lumMod val="75000"/></a:schemeClr></a:solidFill>' }))])]));
    expect(firstRun(d).colour).toBeNull();
  });
  it("a hyperlink is unknown", async () => {
    const d = await model(one([sp([para(run("x", { colour: "#000000", raw: '<a:hlinkClick r:id="rId9"/>' }))])]));
    expect(firstRun(d).colour).toBeNull();
  });
  it("background: the slide's, else the layout's, else the master's; a theme background is unknown", async () => {
    expect((await model(one([], { bg: "#112233" }), { masterBg: WHITE })).slides[0].background).toBe("#112233");
    expect((await model(one([]), { layoutBg: "#445566", masterBg: WHITE })).slides[0].background).toBe("#445566");
    expect((await model(one([]), { masterBg: "#778899" })).slides[0].background).toBe("#778899");
    expect((await model(one([], { bg: '<p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg>' }))).slides[0].background).toBeNull();
    expect((await model(one([]))).slides[0].background).toBeNull();
  });
});

describe("position", () => {
  const at: [number, number, number, number] = [100, 200, 300, 400];
  it("the shape's own xfrm", async () => {
    expect((await model(one([sp([para("x")], { at })]))).slides[0].shapes[0].box).toEqual({ x: 100, y: 200, w: 300, h: 400 });
  });
  it("the layout placeholder's, then the master's", async () => {
    expect((await model(one([sp([para("x")], BODY)]), { layoutShapes: [sp([], { ...BODY, at })] })).slides[0].shapes[0].box).toEqual({ x: 100, y: 200, w: 300, h: 400 });
    expect((await model(one([sp([para("x")], BODY)]), { masterShapes: [sp([], { ph: { type: "body" }, at })] })).slides[0].shapes[0].box).toEqual({ x: 100, y: 200, w: 300, h: 400 });
  });
  it("nothing anywhere: unknown; rotated: unknown", async () => {
    expect((await model(one([sp([para("x")], BODY)]))).slides[0].shapes[0].box).toBeNull();
    expect((await model(one([sp([para("x")], { at, rot: 5400000 })]))).slides[0].shapes[0].box).toBeNull();
  });
  it("a group maps chOff/chExt to off/ext; a rotated group leaves its shapes unknown", async () => {
    const g = { off: [1000, 2000] as [number, number], ext: [2000, 2000] as [number, number], chOff: [0, 0] as [number, number], chExt: [1000, 1000] as [number, number] };
    const d = await model(one([grp([sp([para("x")], { at: [100, 100, 200, 300] })], g)]));
    expect(d.slides[0].shapes[0].box).toEqual({ x: 1200, y: 2200, w: 400, h: 600 });
    const r = await model(one([grp([sp([para("x")], { at: [100, 100, 200, 300] })], { ...g, rot: 60000 })]));
    expect(r.slides[0].shapes[0].box).toBeNull();
  });
  it("the slide size comes from presentation.xml", async () => {
    expect((await model(one([]))).size).toEqual({ cx: CX, cy: CY });
    expect((await model(one([]), { size: null })).size).toBeNull();
  });
});
