/* A CHILD FOR tests/l-corpus-mismatch-paths.js (v1.455): loads the page with ?edit=<code> and reports what the
   listener was told about the code's corpus, then exits. The ?edit= path runs inside the boot block while the
   script is still being evaluated, so it has to be listened to from the first line: djLog is wrapped by code placed
   in front of the script, where the hoisted declaration already exists. The render the path then starts is not
   waited for. */
require('./harness').setup();
const code=process.argv[2]||'';
location.search='?edit='+encodeURIComponent(code);
global.__SAID=[];
global.setTimeout=()=>0; global.setInterval=()=>0;
console.warn=function(){};
try{
  eval('(function(){ const d0=djLog; djLog=function(m){ try{ __SAID.push(String(m).replace(/<[^>]*>/g,"")); }catch(e){} try{ return d0.apply(this,arguments); }catch(e){} }; })();'+js);
}catch(e){ __SAID.push('THREW '+e.message); }
const w=__SAID.filter(s=>/corpus/.test(s));
console.log('EDITWARN '+w.join(' | '));
process.exit(0);
