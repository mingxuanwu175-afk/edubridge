const live = new Set(["A1","A2","A3","A4","B1","B2","B3","B4","C1","C4","D1","D2","D3","D4"]);
export function validateLaunch(env, file, manifest) {
  const fail = category => { throw new Error(category); };
  const spec = manifest.families.find(f => f.id === env.VERIFICATION_FAMILY);
  if (!spec || !live.has(spec.board)) fail("unregistered_verification_family");
  if (!["A","B","C"].includes(env.VERIFICATION_STATE)) fail("unregistered_product_state");
  if (file !== spec.runner || env.VERIFICATION_RUNNER_FILE !== spec.runner) fail("single_original_runner_required");
  if (env.BATTLE_RUNS !== "3") fail("three_runs_required");
  if (env.MOCK_MODE !== "0") fail("mock_mode_must_be_explicitly_off");
  if ((env.ANALYSIS_MODEL ?? "claude-sonnet-5") !== "claude-sonnet-5" || (env.ANALYSIS_EFFORT ?? "low") !== "low") fail("operating_point_changed");
  const runKeys = Object.keys(env).filter(k => /^RUN_/.test(k));
  if (runKeys.length !== 1 || runKeys[0] !== spec.flag || env[spec.flag] !== "1") fail("exactly_one_original_run_flag_required");
  if (Object.keys(env).some(k => /SMOKE|LATENCY|IMAGE_FAMILY/.test(k) && env[k] !== undefined && env[k] !== "")) fail("non_target_run_mode");
  if (!/^[a-z0-9][a-z0-9-]{3,90}$/.test(env.VERIFICATION_RUN_ID ?? "")) fail("invalid_verification_run_id");
  if (env.VERIFICATION_CALIBRATION === "1") {
    if (env.VERCEL_ENV === "preview" && (env.VERIFICATION_ZERO_CALL_PROBE !== "1" || env.ANTHROPIC_API_KEY !== "verification-local-probe-dummy")) fail("calibration_must_not_run_as_remote_acceptance");
    if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(env.ANTHROPIC_BASE_URL ?? "")) fail("local_calibration_endpoint_required");
  } else {
    if (env.VERIFICATION_TIMEOUT_PROBE_MS !== undefined) fail("timeout_probe_cannot_be_real_acceptance");
    if (env.VERIFICATION_ZERO_CALL_PROBE !== undefined) fail("zero_probe_cannot_be_real_acceptance");
    if (env.VERCEL_ENV !== "preview") fail("overseas_preview_required");
    if (!env.ANTHROPIC_API_KEY) fail("existing_preview_key_required");
    if (env.ANTHROPIC_BASE_URL !== undefined) fail("unapproved_provider_endpoint");
  }
  return spec;
}

