/* WHAT THE PAGE WRITES AS HTML (v1.500; review-v1.499.md, 3.1). The DJ log, the crate and the deck write their text with
   innerHTML, so a name that is not ours and is not escaped is markup. v1.499 wrote record names, sample file names and the
   key into those lines raw -- harmless while every name was made by the composer, a way to run script the moment one was
   not (a pasted track code whose palette named the record "<img onerror=...>"). This tool reads the page's script with
   the parser that ships inside Node (acorn, through --expose-internals: no package to install) and lists, for every string
   built into an HTML sink (an .innerHTML / .outerHTML assignment, insertAdjacentHTML, djLog, clog):
     names     a record's name, genre, key, producer or persona, a sample's or kit's name -- written without escH()
     handlers  an inline event handler or a javascript: link in the HTML the page holds or builds (the page's policy tag,
               script-src-attr 'none', would refuse them; none exist, and none may be added without lifting it)
     node --expose-internals tools/html-sinks.js [index.html | -] [--json]          (exit 1 when there is one)
   The list of names is the one place to add a field that carries a string from outside the composer.
   tests/fb-names-are-escaped.js runs this, on a planted page first. */
const acorn=require('internal/deps/acorn/acorn/dist/acorn');
const fs=require('fs'), path=require('path');
const FILE=process.argv.slice(2).find(a=>!a.startsWith('--'))||path.join(__dirname,'..','index.html'), JSON_OUT=process.argv.includes('--json');
const html=FILE==='-'?fs.readFileSync(0,'utf8'):fs.readFileSync(FILE,'utf8'); const L=html.split('\n');   // '-' reads the page from stdin
const a=L.findIndex(l=>l.trim()==='<script>'), b=L.findIndex((l,i)=>i>a&&l.trim()==='</script>');
const src=L.slice(a+1,b).join('\n'), LINE0=a+1;
const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',locations:true,allowReturnOutsideFunction:true});
const txt=n=>src.slice(n.start,n.end);
const NAMES=new Set(['tr.name','nx.name','d.track.name','state.queued.name','alt.name','tr2.name','closer9.name','br.name',
  'tr.genre','cur.genre','tr.key','nx.key','kn','tr.kitMode','tr.voxPick.name','tr.voxPick.kind','tr.producer','tr.persona','tr.arche.name',
  'state.guest.name','tr9.artist||tr9.name','sp.name.replace(/\\.[^.]+$/,"")']);
const found=[];
function pieces(node,ctx){
  if(!node) return;
  const t=txt(node);
  if(NAMES.has(t)){ found.push({kind:'name',line:node.loc.start.line+LINE0,expr:t,sink:ctx}); return; }
  switch(node.type){
    case 'TemplateLiteral': node.expressions.forEach(e=>pieces(e,ctx)); return;
    case 'BinaryExpression': if(node.operator==='+'){ pieces(node.left,ctx); pieces(node.right,ctx); } return;
    case 'ConditionalExpression': pieces(node.consequent,ctx); pieces(node.alternate,ctx); return;
    case 'LogicalExpression': pieces(node.left,ctx); pieces(node.right,ctx); return;
    case 'CallExpression':
      if(node.callee.type==='MemberExpression'&&node.callee.property.name==='join'){ const o=node.callee.object;
        if(o.type==='ArrayExpression') o.elements.forEach(e=>pieces(e,ctx));
        else if(o.type==='CallExpression'&&o.callee.type==='MemberExpression'&&o.callee.property.name==='map'){ const f=o.arguments[0];
          if(f&&(f.type==='ArrowFunctionExpression'||f.type==='FunctionExpression')){ if(f.body.type==='BlockStatement') walkRet(f.body,ctx); else pieces(f.body,ctx); } } }
      return;
    default: return;
  }
}
function walkRet(n,ctx){ if(!n||typeof n!=='object') return; if(n.type==='ReturnStatement'&&n.argument){ pieces(n.argument,ctx); return; }
  if(n.type==='FunctionDeclaration'||n.type==='FunctionExpression'||n.type==='ArrowFunctionExpression') return;
  for(const k of Object.keys(n)){ if(k==='loc') continue; const v=n[k]; if(Array.isArray(v)) v.forEach(c=>c&&c.type&&walkRet(c,ctx)); else if(v&&v.type) walkRet(v,ctx); } }
const HANDLER=/<[a-zA-Z][^<>]*\son[a-z]+\s*=/, JSURL=/(?:href|src|action|formaction)\s*=\s*["']?\s*javascript:/i;
function strings(n,line){ if(typeof n.value==='string'){ if(HANDLER.test(n.value)||JSURL.test(n.value)) found.push({kind:'handler',line:n.loc.start.line+LINE0,expr:n.value.slice(0,80).replace(/\s+/g,' '),sink:'string'}); } }
function visit(n){
  if(!n||typeof n!=='object') return;
  if(n.type==='AssignmentExpression'&&n.left.type==='MemberExpression'&&!n.left.computed&&(n.left.property.name==='innerHTML'||n.left.property.name==='outerHTML')) pieces(n.right,'innerHTML');
  if(n.type==='CallExpression'){ const c=n.callee;
    if(c.type==='Identifier'&&(c.name==='djLog'||c.name==='clog')&&n.arguments[0]) pieces(n.arguments[0],c.name);
    if(c.type==='MemberExpression'&&c.property.name==='insertAdjacentHTML'&&n.arguments[1]) pieces(n.arguments[1],'insertAdjacentHTML');
    if(c.type==='MemberExpression'&&c.property.name==='setAttribute'&&n.arguments[0]&&n.arguments[0].type==='Literal'&&/^on/i.test(String(n.arguments[0].value))) found.push({kind:'handler',line:n.loc.start.line+LINE0,expr:'setAttribute('+n.arguments[0].value+')',sink:'setAttribute'}); }
  if(n.type==='Literal') strings(n);
  if(n.type==='TemplateElement'&&n.value&&typeof n.value.cooked==='string') strings({value:n.value.cooked,loc:n.loc});
  for(const k of Object.keys(n)){ if(k==='loc') continue; const v=n[k]; if(Array.isArray(v)) v.forEach(visit); else if(v&&typeof v.type==='string') visit(v); }
}
visit(ast);
/* the HTML outside the script: comments removed, the script's body cut out */
const rest=L.slice(0,a+1).concat(L.slice(b)).join('\n').replace(/<!--[\s\S]*?-->/g,'');
if(HANDLER.test(rest)||JSURL.test(rest)) found.push({kind:'handler',line:0,expr:(rest.match(HANDLER)||rest.match(JSURL))[0].slice(0,80),sink:'markup'});
found.sort((x,y)=>x.line-y.line);
if(JSON_OUT) console.log(JSON.stringify(found));
else{ console.log('names written raw to an HTML sink:',found.filter(f=>f.kind==='name').length,'| inline handlers or javascript: links:',found.filter(f=>f.kind==='handler').length);
  for(const f of found) console.log('  line',String(f.line).padStart(6),f.kind.padEnd(8),f.sink.padEnd(12),f.expr); }
process.exitCode=found.length?1:0;
