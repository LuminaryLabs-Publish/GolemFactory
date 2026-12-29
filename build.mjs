import {build} from 'esbuild'
import fs from 'node:fs'
const config={bundle:true,loader:{'.nexus':'json'},target:'es2022',logLevel:'warning',legalComments:'none'}
const build1=await build({...config,entryPoints:['src/main.js'],outfile:'stage/index.js',external:['node:*'],platform:'browser',format:'iife',minify:true,metafile:true})
fs.writeFileSync('artifacts/modules.json',JSON.stringify(build1.metafile,null,2))
fs.cpSync('src/rules','stage/rules',{recursive:true})
if(fs.existsSync('qa.mjs'))await build({...config,entryPoints:['qa.mjs'],outfile:'artifacts/qa-bundle.mjs',platform:'node',format:'esm'})
