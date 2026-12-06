import {expect,it} from "vitest";
import {validateLaunch} from "./launch-policy.mjs";
const spec={id:"A3-scan",board:"A3",runner:"test/a3-regression.test.ts",flag:"RUN_A3_REGRESSION"};
const manifest={families:[spec,{id:"C2-scan",board:"C2",runner:"test/c2-regression.test.ts",flag:"RUN_C2_REGRESSION"}]};
const valid=():Record<string,string|undefined>=>({VERIFICATION_FAMILY:"A3-scan",VERIFICATION_STATE:"A",VERIFICATION_RUNNER_FILE:spec.runner,VERIFICATION_RUN_ID:"calibration-001",BATTLE_RUNS:"3",MOCK_MODE:"0",RUN_A3_REGRESSION:"1",VERIFICATION_CALIBRATION:"1",ANTHROPIC_BASE_URL:"http://127.0.0.1:1234"});
it("requires one original authorized file, its actual RUN flag, all three rounds and the fixed operation point",()=>{
 expect(validateLaunch(valid(),spec.runner,manifest)).toBe(spec);
 const change=(delta:Record<string,string|undefined>,message:string)=>{
  const env={...valid(),...delta};for(const k of Object.keys(env))if(env[k]===undefined)delete env[k];
  expect(()=>validateLaunch(env,spec.runner,manifest)).toThrow(message);
 };
 change({RUN_A3_REGRESSION:undefined},"exactly_one_original_run_flag_required");
 change({RUN_A2_REGRESSION:"1"},"exactly_one_original_run_flag_required");
 change({BATTLE_RUNS:"1"},"three_runs_required");
 change({A3_ANSWER_SMOKE:"a"},"non_target_run_mode");
 change({RUN_A3_IMAGE_FAMILY:"BT"},"exactly_one_original_run_flag_required");
 change({MOCK_MODE:"1"},"mock_mode_must_be_explicitly_off");
 change({ANALYSIS_MODEL:"different"},"operating_point_changed");
 change({ANALYSIS_EFFORT:"high"},"operating_point_changed");
 change({VERIFICATION_FAMILY:"C2-scan",VERIFICATION_RUNNER_FILE:"test/c2-regression.test.ts"},"unregistered_verification_family");
 expect(()=>validateLaunch(valid(),"test/a3-answer-regression.test.ts",manifest)).toThrow("single_original_runner_required");
 change({ANTHROPIC_BASE_URL:"https://unapproved.invalid"},"local_calibration_endpoint_required");
 change({VERCEL_ENV:"preview"},"calibration_must_not_run_as_remote_acceptance");
 expect(validateLaunch({...valid(),VERCEL_ENV:"preview",VERIFICATION_ZERO_CALL_PROBE:"1",ANTHROPIC_API_KEY:"verification-local-probe-dummy"},spec.runner,manifest)).toBe(spec);
 change({VERIFICATION_CALIBRATION:undefined,ANTHROPIC_BASE_URL:undefined},"overseas_preview_required");
 const remote:Record<string,string|undefined>={...valid(),VERIFICATION_CALIBRATION:undefined,ANTHROPIC_BASE_URL:undefined,VERCEL_ENV:"preview",ANTHROPIC_API_KEY:"dummy-existing-environment"};
 for(const k of Object.keys(remote))if(remote[k]===undefined)delete remote[k];
 expect(validateLaunch(remote,spec.runner,manifest)).toBe(spec);
});

