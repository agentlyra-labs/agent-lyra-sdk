import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { parseArgs } from 'node:util';
import { ensureVSCodeAgentDiscovery } from '../vscode/workspace.js';
import { setupGraphSnip } from '../intelligence/graph-setup.js';
export async function initStandalone(args) {
 if(args.includes('--help')) { console.log('Usage: agent-lyra init [--mode standalone] [--dir <directory>] [--with-graph]'); return; }
 const {values}=parseArgs({args,options:{mode:{type:'string'},dir:{type:'string'},'with-graph':{type:'boolean'},'without-graph':{type:'boolean'}}});
 if(values.mode && values.mode!=='standalone') throw new Error('Only standalone initialization is available in this source edition.');
 const root=resolve(values.dir||process.cwd(),'.lyra');
 for(const folder of ['agents','skills','workflows','teams']) await mkdir(join(root,folder),{recursive:true});
 await writeFile(join(root,'config.json'),JSON.stringify({version:1,mode:'standalone',domains:[]},null,2)+'\n',{flag:'wx'}).catch(e=>{if(e.code!=='EEXIST')throw e;});
 await ensureVSCodeAgentDiscovery(resolve(values.dir||process.cwd()));
 console.log('Initialized '+root+' (existing files preserved).');
 if (values['with-graph']) await setupGraphSnip(resolve(values.dir||process.cwd()));
}
