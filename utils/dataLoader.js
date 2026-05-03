import fs from "fs"; import path from "path"
export function loadData(file){ return JSON.parse(fs.readFileSync(path.resolve(`data/${file}.json`), "utf8")) }