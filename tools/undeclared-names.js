/* UNDECLARED NAMES (v1.500). Reads the page's script and lists every name it uses that no scope declares and no
   browser provides. One such name is a ReferenceError waiting for the branch that reads it: v1.464 added a call to
   thDev inside stepLeadAndFills, whose list of names taken from the scheduler's bag did not include it, and every
   sung anthem note of an uplifting trance record threw for 36 versions -- the scheduler's catch kept the clock
   running and skipped the rest of the step, so what it cost was bass, chords and percussion, quietly. A name used
   only in a branch that needs a sample (a vocal, a break) is exactly what the suites never reached.
     node --expose-internals tools/undeclared-names.js [index.html | -] [--json]      (exit 1 when there is one; - reads stdin)
   It needs no installed package: Node ships its parser (acorn) inside, and --expose-internals lets a script load it.
   typeof x is exempt (it cannot throw). A name that is a real browser global the list below lacks is added to it,
   with the browser that has it; a name that is not belongs in the script. tests/ey-no-undeclared-names.js runs this. */
const acorn=require('internal/deps/acorn/acorn/dist/acorn'), walk=require('internal/deps/acorn/acorn-walk/dist/walk');
const fs=require('fs');
const FILE=process.argv.slice(2).find(a=>!a.startsWith('--'))||require('path').join(__dirname,'..','index.html'), JSON_OUT=process.argv.includes('--json');
const html=FILE==='-'?fs.readFileSync(0,'utf8'):fs.readFileSync(FILE,'utf8'); const L=html.split('\n');   // '-' reads the page from stdin
const a=L.findIndex(l=>l.trim()==='<script>'), b=L.findIndex((l,i)=>i>a&&l.trim()==='</script>');
const src=L.slice(a+1,b).join('\n'), LINE0=a+1;
const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',locations:true,allowReturnOutsideFunction:true});
/* scopes */
class Scope{ constructor(parent,fn){ this.parent=parent; this.fn=fn; this.names=new Set(); } has(n){ for(let s=this;s;s=s.parent) if(s.names.has(n)) return true; return false; }
  fnScope(){ let s=this; while(!s.fn&&s.parent) s=s.parent; return s; } }
const patNames=(p,out)=>{ if(!p) return; switch(p.type){ case 'Identifier': out.push(p.name); break; case 'ObjectPattern': p.properties.forEach(q=>patNames(q.type==='RestElement'?q.argument:q.value,out)); break;
  case 'ArrayPattern': p.elements.forEach(e=>patNames(e,out)); break; case 'RestElement': patNames(p.argument,out); break; case 'AssignmentPattern': patNames(p.left,out); break; } };
const scopes=new Map(); const root=new Scope(null,true); scopes.set(ast,root);
/* pass 1: declare */
function declare(node,scope){
  const sc=n=>{ let s=scopes.get(n); if(!s){ s=new Scope(scope,false); scopes.set(n,s); } return s; };
  switch(node.type){
    case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': {
      if(node.type==='FunctionDeclaration'&&node.id) scope.names.add(node.id.name);   // (block-level functions: treated as block-scoped + hoisted to fn scope below)
      if(node.type==='FunctionDeclaration'&&node.id) scope.fnScope().names.add(node.id.name);
      const s=new Scope(scope,true); scopes.set(node,s);
      if(node.type==='FunctionExpression'&&node.id) s.names.add(node.id.name);
      if(node.type!=='ArrowFunctionExpression') s.names.add('arguments');
      const out=[]; node.params.forEach(p=>patNames(p,out)); out.forEach(n=>s.names.add(n));
      node.params.forEach(p=>declare(p,s));
      if(node.body.type==='BlockStatement'){ scopes.set(node.body,s); node.body.body.forEach(c=>declare(c,s)); } else declare(node.body,s);
      return; }
    case 'ClassDeclaration': if(node.id) scope.names.add(node.id.name); break;
    case 'ClassExpression': { const s=new Scope(scope,false); scopes.set(node,s); if(node.id) s.names.add(node.id.name); if(node.superClass) declare(node.superClass,s); declare(node.body,s); return; }
    case 'VariableDeclaration': { const out=[]; node.declarations.forEach(d=>patNames(d.id,out)); const tgt=node.kind==='var'?scope.fnScope():scope; out.forEach(n=>tgt.names.add(n)); break; }
    case 'BlockStatement': case 'SwitchStatement': case 'ForStatement': case 'ForInStatement': case 'ForOfStatement': { const s=sc(node); for(const k of Object.keys(node)){ const v=node[k]; if(v&&typeof v==='object'){ if(Array.isArray(v)) v.forEach(c=>c&&c.type&&declare(c,s)); else if(v.type) declare(v,s); } } return; }
    case 'CatchClause': { const s=sc(node); const out=[]; patNames(node.param,out); out.forEach(n=>s.names.add(n)); if(node.param) declare(node.param,s); scopes.set(node.body,s); node.body.body.forEach(c=>declare(c,s)); return; }
  }
  for(const k of Object.keys(node)){ if(k==='type'||k==='loc'||k==='start'||k==='end') continue; const v=node[k]; if(v&&typeof v==='object'){ if(Array.isArray(v)) v.forEach(c=>c&&c.type&&declare(c,scope)); else if(v.type) declare(v,scope); } }
}
ast.body.forEach(c=>declare(c,root));
/* pass 2: references */
const G=new Set(('window document navigator location console performance localStorage sessionStorage fetch URL URLSearchParams Blob File FileReader Worker MessageChannel AudioContext webkitAudioContext OfflineAudioContext webkitOfflineAudioContext AudioWorkletNode AudioBuffer MediaRecorder MediaMetadata Audio Image Event CustomEvent KeyboardEvent requestAnimationFrame cancelAnimationFrame setTimeout clearTimeout setInterval clearInterval queueMicrotask structuredClone alert confirm prompt atob btoa parent self globalThis top screen history getComputedStyle matchMedia ResizeObserver IntersectionObserver MutationObserver TextEncoder TextDecoder crypto Intl '
 +'Object Array String Number Boolean Symbol BigInt Math JSON Date RegExp Error TypeError RangeError SyntaxError ReferenceError EvalError Promise Map Set WeakMap WeakSet WeakRef Proxy Reflect Function Float32Array Float64Array Int8Array Int16Array Int32Array Uint8Array Uint8ClampedArray Uint16Array Uint32Array ArrayBuffer DataView SharedArrayBuffer Atomics '
 +'parseInt parseFloat isNaN isFinite NaN Infinity undefined encodeURIComponent decodeURIComponent encodeURI decodeURI escape unescape eval '
 +'WAIVOPS gtag dataLayer module require process OpenKick AudioWorkletProcessor registerProcessor sampleRate currentTime currentFrame DOMException HTMLElement Node Element NodeList CSS AbortController Notification OffscreenCanvas createImageBitmap ImageData Path2D WebAssembly FinalizationRegistry AggregateError showDirectoryPicker AudioNode').split(/\s+/));
const found=new Map();
function refs(node,scope,parent,key){
  if(!node||!node.type) return;
  const s=scopes.get(node)||scope;
  if(node.type==='Identifier'){
    if(parent){ if((parent.type==='MemberExpression')&&key==='property'&&!parent.computed) return;
      if((parent.type==='Property'||parent.type==='MethodDefinition'||parent.type==='PropertyDefinition')&&key==='key'&&!parent.computed) return;
      if(parent.type==='LabeledStatement'||parent.type==='BreakStatement'||parent.type==='ContinueStatement') return;
      if(parent.type==='UnaryExpression'&&parent.operator==='typeof') return; }
    if(!s.has(node.name)&&!G.has(node.name)){ const k=node.name; const e=found.get(k)||[]; e.push(node.loc.start.line+LINE0); found.set(k,e); }
    return; }
  for(const k of Object.keys(node)){ if(k==='type'||k==='loc'||k==='start'||k==='end') continue; const v=node[k]; if(v&&typeof v==='object'){ if(Array.isArray(v)) v.forEach(c=>c&&c.type&&refs(c,s,node,k)); else if(v.type) refs(v,s,node,k); } }
}
refs(ast,root,null,null);
const rows=[...found.entries()].sort((x,y)=>x[1][0]-y[1][0]);
if(JSON_OUT) console.log(JSON.stringify(rows.map(([n,ls])=>({name:n,count:ls.length,lines:ls.slice(0,8)}))));
else{ console.log('undeclared identifiers:',rows.length);
  for(const [n,ls] of rows) console.log(n.padEnd(28),ls.length+'x','lines',ls.slice(0,8).join(',')+(ls.length>8?',...':'')); }
process.exitCode=rows.length?1:0;
