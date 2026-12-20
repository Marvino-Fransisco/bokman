import { readHttpOptions } from "@/platform/http/configurations/http.options";
import { createDenyAllAccessChecker } from "@/platform/http/deny-all-access-checker";
import { createApi } from "./api";
import { createRoutes } from "./routes";

const options = readHttpOptions(process.env);

createApi(options.prefix, createDenyAllAccessChecker(), (access) => createRoutes(access)).listen(
  options.port,
);

console.info(`API listening on port ${options.port}`);
