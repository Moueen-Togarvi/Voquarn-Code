import { chromium } from "@playwright/test"
import {toolsCatalog,groups} from "../src/lib/tools-catalog"
import assert from "node:assert/strict"
import {mkdtemp} from "node:fs/promises"
import {tmpdir} from "node:os"
import {join} from "node:path"
async function main(){
const out=await mkdtemp(join(tmpdir(),"voquarn-check-"))
console.log("Snapshots:",out)
const baseURL=process.env.TOOLS_TEST_ORIGIN||"http://127.0.0.1:3000"
assert.match(baseURL,/^http:\/\/(127\.0\.0\.1|localhost):\d+$/)
const browser=await chromium.launch({channel:"chrome",headless:true})
try{
const context=await browser.newContext({baseURL,viewport:{width:1366,height:850},permissions:["clipboard-read","clipboard-write"]})
await context.route("**/*",route=>route.request().url().startsWith(baseURL)?route.continue():route.abort())
const page=await context.newPage()
page.on("pageerror",e=>console.log("Page error",e.message.slice(0,180)))
page.setDefaultTimeout(6500)
const go=async(path:string)=>{const r=await page.goto(path,{waitUntil:"domcontentloaded",timeout:75000});assert.equal(r?.status(),200);await page.locator("h1").first().waitFor()}
const only=process.argv.slice(2).map(Number)
if(!only.length||only.includes(0)){
await go("/tools")
await page.getByLabel("Search tools").fill("image compressor")
await page.locator("article").first().waitFor()
await page.getByLabel("Search tools").fill("")
await page.screenshot({path:join(out,"directory.png")})
for(const group of groups){await go("/tools/"+group);assert.equal(await page.locator(".vt-card").count(),toolsCatalog.filter(t=>t.category===group).length)}
console.log("OK directory + categories")}
const failed:number[]=[]
for(const {id,path,name,mode} of toolsCatalog.filter(t=>!only.length||only.includes(t.id))){
try{
await go(path)
const box=page.locator(".vt-work")
await box.locator("button,input").first().waitFor({state:"attached"})
assert.ok((await page.locator("h1").first().innerText()).includes(name))
assert.ok((await page.locator("link[rel=canonical]").getAttribute("href"))?.endsWith(path))
const primary=box.locator("button.primary").first()
const result=box.locator("pre").first()
if(id<=20){
if(mode==="page")await box.getByText("Load example").click()
await primary.click();await result.waitFor()
assert.ok((await result.innerText()).length>2)
}else if(id<=40){
const card=box.locator(".vt-print")
await card.waitFor()
const before=await card.innerText()
if(id<38)await box.locator("input[type=number]").first().fill(id<=26?"18":"37")
else await box.locator('input').first().fill("Workshop")
assert.notEqual(await card.innerText(),before)
}else if(id<=65){
if(![58,60].includes(id))await box.getByText("Sample",{exact:true}).click()
if(id===63)await box.locator("textarea").fill("Changes")
await primary.click()
await box.getByRole("button",{name:"Copy",exact:true}).first().or(box.getByRole("alert")).first().waitFor({timeout:20000})
assert.equal(await box.getByRole("alert").count(),0)
assert.ok((await result.innerText()).length)
}else if(id<=80){
if(![68,69].includes(id))await box.getByText("Show code").click()
await result.waitFor();assert.ok((await result.innerText()).length>3)
assert.ok(await box.locator("iframe").isVisible())
}else if(id<=92||id===99){
const type=id===84?"image/jpeg":"image/png"
const base64=await page.evaluate(m=>{const c=document.createElement("canvas");c.width=360;c.height=120;const ctx=c.getContext("2d")!;ctx.fillStyle="white";ctx.fillRect(0,0,360,120);ctx.fillStyle="black";ctx.font="bold 44px Arial";ctx.fillText("HELLO 123",40,75);return c.toDataURL(m).split(",")[1]},type)
await box.locator('input[type=file]').setInputFiles({name:id===84?"test.jpg":"test.png",mimeType:type,buffer:Buffer.from(base64,"base64")})
await box.getByLabel("Remove images").waitFor()
if(id===82||id===83)await box.getByLabel("Width (px)").fill("180")
await primary.click()
const download=box.getByText(/^Download /).first()
await download.or(box.getByRole("alert")).first().waitFor({timeout:45000})
if(await box.getByRole("alert").count())throw Error(await box.getByRole("alert").innerText())
if(id===92)assert.match(await result.innerText(),/HELLO/i)
if(id===81||id===91)await page.screenshot({path:join(out,id+".png")})
const [item]=await Promise.all([page.waitForEvent("download"),download.click()])
assert.equal(await item.failure(),null)
if(![88,89,92].includes(id)){const actual=await box.locator("img").last().evaluate((img:HTMLImageElement)=>[img.naturalWidth,img.naturalHeight]);assert.deepEqual(actual,({82:[180,60],83:[180,120],87:[32,32],91:[1080,360],99:[1080,1080]} as Record<number,number[]>)[id]||[360,120])}
}else if(id===93){await box.locator("img").waitFor();assert.ok(await box.getByText("Download PNG").isVisible())}
else{if([97,98].includes(id))await box.locator("textarea").fill("One two three")
await result.waitFor();assert.ok(await result.innerText())}
if([12,21,41,67,81,93].includes(id))await page.screenshot({path:join(out,"tool"+id+".png")})
await page.setViewportSize({width:390,height:844})
const overflow=await box.evaluate(el=>el.scrollWidth>el.clientWidth+3)
if(overflow)throw Error("Mobile overflow")
console.log("PASS",id,path)
}catch(e){failed.push(id);console.log("FAIL",id,String(e).slice(0,280),await page.locator(".vt-work [role=alert]").allTextContents().catch(()=>[]))}
finally{await page.setViewportSize({width:1366,height:850})}
}
console.log("Failed IDs",JSON.stringify(failed))
if(failed.length)process.exitCode=1
}finally{await browser.close()}}
main().catch(e=>{console.error(e);process.exitCode=1})
