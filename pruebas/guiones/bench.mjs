import {createRequire} from "node:module"; const S=process.argv[2]; const {chromium}=createRequire(S+"/pw/")("playwright-core");
const b=await chromium.launch({channel:"chrome",headless:true,args:["--enable-gpu","--ignore-gpu-blocklist"]}); const p=await b.newPage(); await p.goto("http://127.0.0.1:8941/bench/"); await p.waitForFunction("window.listo",null,{timeout:30000});
console.log("GPU:",await p.evaluate("gpu"),"| Chrome",b.version()); const L="./pose/pose_landmarker_lite.task";
for(const [m,d] of [[L,"GPU"],[L,"CPU"],["./full.task","GPU"],["./full.task","CPU"],["./heavy.task","GPU"],["./heavy.task","CPU"]]) console.log(JSON.stringify(await p.evaluate(([m,d])=>medir(m,d),[m,d])));
const c=await p.context().newCDPSession(p); await c.send("Emulation.setCPUThrottlingRate",{rate:4}); console.log("con CPU frenada x4:"); for(const [m,d] of [[L,"GPU"],[L,"CPU"]]) console.log(JSON.stringify(await p.evaluate(([m,d])=>medir(m,d),[m,d]))); await b.close();
