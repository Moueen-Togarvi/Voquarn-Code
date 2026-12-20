import test from "node:test"
import assert from "node:assert/strict"
import {analyze,density} from "../src/components/tools/analyze"
import {calculations,calculate} from "../src/components/tools/calculations"
import {processCode} from "../src/components/tools/process-code"
import {options,samples} from "../src/components/tools/samples"
import {groups,toolsCatalog,related} from "../src/lib/tools-catalog"
import {publicURL} from "../src/lib/public-page"
test("unique IDs, URLs, category totals, and related tools",()=>{
assert.deepEqual(groups.map(g=>toolsCatalog.filter(t=>t.category===g).length),[20,20,25,15,12,8])
assert.equal(new Set(toolsCatalog.map(t=>t.slug)).size,100)
toolsCatalog.forEach((t,i)=>{assert.equal(t.id,i+1);assert.match(t.slug,/^[a-z0-9-]+$/);assert.equal(related(t).length,3)})})
test("page sources and limitations",()=>{
const doc='<html><title>Test</title><h1>Start</h1><h3>Gap</h3><img><img alt=""><input><script type="application/ld+json">bad</script></html>'
assert.match(analyze(2,doc),/Title: Test/)
assert.match(analyze(13,doc),/accessible name/)
assert.match(analyze(17,doc),/skipped level/)
assert.match(analyze(18,doc),/1 missing alt · 1 empty/)
assert.match(analyze(20,doc),/invalid JSON/)
assert.match(density("دنیا Hello دنیا","دنیا"),/66.67%/)
assert.throws(()=>analyze(12,""))
for(const address of ["file:///tmp/file","http://localhost","http://127.0.0.1","http://[::1]","https://name:secret@example.org"])assert.throws(()=>publicURL(address))
})
test("calculator fixtures and invalid numbers",()=>{
const expected=["200%","USD 33,886.69","USD 2,166.67","USD 24,000","USD 40","USD 500","5%","12 months","67 units","40%","USD 47.1"]
for(let id=27;id<=37;id++){
const input=calculations[id][3].map(String)
assert.equal(calculate(id,input,"USD"),expected[id-27],String(id))
input[0]=""
assert.equal(calculate(id,input,"USD"),null)}
assert.equal(calculate(34,["100","10","15"],"USD"),"No net cash burn")
assert.equal(calculate(31,["50","100","0"],"USD"),null)})
const run=(id:number,input=samples(id),option=options(id)[0]||"")=>processCode({id,input,option,extra:id===50?"[a-z]+":"new"})
for(let id=41;id<=65;id++)test(toolsCatalog[id-1].name,async()=>{
const output=await run(id)
assert.ok(output?.trim())
if(id===48||id===62)assert.equal(await run(id,output,"Decode"),samples(id))
if(id===49)assert.match(output,/Voquarn/)
if(id===59)assert.equal(output.length,64)
if(id===54)assert.equal(output,"<p id='sample'>Hello</p>")
if(id===61)assert.match(output,/2023-11-14/)
if([41,42,43,44,46,47,49,50].includes(id))JSON.parse(id===42||id===43?"{}":output)
if([41,42,43,45,47,49,60,61].includes(id))await assert.rejects(run(id,"invalid"))
})
