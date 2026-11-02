import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
const root=process.cwd();
const ignored=new Set(["node_modules",".next",".git"]);
// PioneerTemplate intentionally catalogs Bulin 47. Keep checking for unrelated
// starter residue, public R2 development hosts, production IDs and secrets.
const forbidden=[/kevin\s+wai/i,/igfollowerexporter/i,/\.r2\.dev/i,/PROD_[A-Za-z0-9]{10,}/,/G-[A-Z0-9]{8,}/];
const keyNames=/^(BAILIAN_API_KEY|DATABASE_URL|DATABASE_URL_UNPOOLED|NEON_AUTH_COOKIE_SECRET|R2_SECRET_ACCESS_KEY|SEEAPI_API_KEY|WAFFO_PRIVATE_KEY)=\S+/m;
const findings=[];
async function walk(dir){for(const name of await readdir(dir)){if(ignored.has(name))continue;if(name.startsWith(".env")&&name!==".env.example")continue;const file=path.join(dir,name);if(file.endsWith("scripts/check-template-clean.mjs"))continue;const info=await stat(file);if(info.isDirectory())await walk(file);else if(info.size<2_000_000){let text;try{text=await readFile(file,"utf8");}catch{continue;}for(const rule of forbidden)if(rule.test(text))findings.push(`${path.relative(root,file)}: ${rule}`);if(path.basename(file)!==".env.example"&&keyNames.test(text))findings.push(`${path.relative(root,file)}: possible secret value`);}}}
await walk(root);
if(findings.length){console.error(findings.join("\n"));process.exit(1);}console.log("Template clean check passed.");
