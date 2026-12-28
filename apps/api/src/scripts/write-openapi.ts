import { writeFileSync } from "node:fs";
import { buildOpenApi } from "../openapi.js";

writeFileSync(new URL("../../../../docs/openapi.json", import.meta.url), JSON.stringify(buildOpenApi(), null, 2) + "\n");
