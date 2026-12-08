import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const source = resolve(root, "node_modules/mathlive");
const destination = resolve(root, "public/mathlive/0.111.4");

await mkdir(destination, { recursive: true });
await cp(resolve(source, "mathlive.min.js"), resolve(destination, "mathlive.min.js"));
await cp(resolve(source, "fonts"), resolve(destination, "fonts"), { recursive: true });
await cp(resolve(source, "sounds"), resolve(destination, "sounds"), { recursive: true });

const license = await readFile(resolve(source, "LICENSE.txt"), "utf8").catch(() => "MathLive is distributed under the MIT License.");
await writeFile(resolve(destination, "LICENSE.txt"), license, "utf8");
process.stdout.write("MathLive 0.111.4 runtime, fonts and sounds copied to public/mathlive/0.111.4\\n");
