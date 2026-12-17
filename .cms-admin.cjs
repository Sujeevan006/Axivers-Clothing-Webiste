// Temporary loopback-only test harness. Transpile only the real local admin save and GET modules in isolation.
const ts=require('typescript'),fs=require('fs'),path=require('path'),http=require('http'),os=require('os')
const source=path.resolve('../axivers-admin')
const root=process.argv[2]||fs.mkdtempSync(path.join(os.tmpdir(),'axivers-local-test-'))
process.env.NODE_ENV='development'
process.env.NEXT_PUBLIC_REQUIRE_ADMIN_LOGIN='false'
for(const file of ['lib/login','lib/storefront/content','lib/storefront/local','app/api/content/route']){
 const dest=path.join(root,file+'.js')
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 const src=fs.readFileSync(path.join(source,file+'.ts'),'utf8').replaceAll('@/lib/','../../../lib/')
 fs.writeFileSync(dest,ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText)
}
fs.copyFileSync(path.join(source,'lib/storefront/defaults.json'),path.join(root,'lib/storefront/defaults.json'))
process.chdir(root)
const {GET}=process.argv[3]?{}:require(path.join(root,'app/api/content/route'))
const {readLocal,saveLocal}=require(path.join(root,'lib/storefront/local'))
const {parseContent,defaultContent}=require(path.join(root,'lib/storefront/content'))
if(process.argv[3]){
 const id=process.argv[3],doc=defaultContent(id);doc.revision=readLocal(id).revision
 const s=doc.sections
 if(process.argv[4]==='single'){s.hero.items=s.hero.items.slice(0,1);s.hero.items[0].fields.title='LOCAL EDIT';s.hero.items[0].hidden=['image','secondLine','description','button'];s.wardrobe.enabled=false;s.discovery.enabled=false;}
 if(process.argv[4]==='empty')Object.values(s).forEach(v=>v.enabled=false)
 if(process.argv[4]==='off'){s.header.enabled=false;s.footer.enabled=false}
 if(process.argv[4]==='long'){s.hero.items[0].fields.button='Our new collection of carefully considered everyday essentials available across the island';s.hero.items[0].hidden=['description'];s.benefits.items=s.benefits.items.slice(0,1);s.categories.items=[]}
 const result=saveLocal(id,parseContent(id,doc));console.log('Saved',id,result.revision,root);process.exit(0)
}
http.createServer(async(req,res)=>{if(req.method!=='GET'||!req.url.startsWith('/api/content?'))return res.writeHead(404).end()
 const r=await GET(new Request('http://127.0.0.1:3087'+req.url));res.writeHead(r.status, Object.fromEntries(r.headers));res.end(await r.text())
}).listen(3087,'127.0.0.1',()=>console.log(root))
