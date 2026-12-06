import { defineConfig } from "vitest/config";
import path from "node:path";
export default defineConfig({
 resolve:{alias:{"@":path.resolve(__dirname,"../..")}},
 test:{root:path.resolve(__dirname,"../.."),environment:"node",include:[process.env.VERIFICATION_RUNNER_FILE ?? "__no_authorized_runner__.test.ts"],setupFiles:["scripts/verification/bootstrap.ts"],fileParallelism:false,maxWorkers:1},
});
