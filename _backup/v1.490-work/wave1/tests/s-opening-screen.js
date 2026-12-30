/* v1.314 -- application review 44: the opening screen leads with one line,
   and the story it used to open with is behind About. */
const {HTML}=require('./lib/harness').app();   // the page, read in memory (tests/lib/harness.js). What this checks is the page's own copy, which is read off the page.

const OV=(HTML.match(/<div id="overlay">([\s\S]*?)<\/div>\s*\n\s*<!-- HOW IT WORKS/)||[])[1]||'';
const P=(l,v)=>console.log('  '+String(l).padEnd(48)+v);
let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
const strip=x=>x.replace(/<[^>]*>/g,' ').replace(/&#\d+;/g,'-').replace(/\s+/g,' ').trim();

console.log('the opening screen');
const about=(OV.match(/<details id="ovAbout">([\s\S]*?)<\/details>/)||[])[1]||'';
const upFront=strip(OV.replace(/<details id="ovAbout">[\s\S]*?<\/details>/,''));
const words=s=>s.split(/\s+/).filter(Boolean).length;
const beforeBtn=words(strip((OV.split('<button id="startBtn"')[0]||'')));
const behind=words(strip(about));
P('words before the button, was', behind+3+'   (the title and the two paragraphs)');
P('words before the button, now', beforeBtn+'   (the title and one sentence)');
must('the screen leads with one sentence',
     words(strip((OV.split('<button id="startBtn"')[0]||'')))<40,
     strip((OV.split('<button id="startBtn"')[0]||'')).replace('THE ENDLESS SET','').trim().slice(0,70)+'...');
must('the button is above the fold, before About',
     OV.indexOf('id="startBtn"')<OV.indexOf('id="ovAbout"'));
must('RESUME is still there and still hidden by default',
     /id="resumeBtn"[^>]*display:none/.test(OV));

console.log('');
console.log('and nothing was thrown away');
must('About exists as a native disclosure', /<details id="ovAbout">/.test(OV)&&/<summary>About<\/summary>/.test(about));
P('words behind About', words(strip(about)));
must('the conservatory paragraph is intact', /At the conservatory I was disappointed/.test(about));
must('the Composer / Renderer / DJ paragraph is intact',
     /Composer<\/b> writes tracks as notes/.test(about)&&/beatmatch-crossfades forever/.test(about));
must('the byline stayed on the screen', /Conceived by Jeroen van Zutphen/.test(upFront));
must('both paragraphs survived in full', behind>=180, behind+' words behind About');

console.log('');
console.log('and it still behaves');
must('<details> is keyboard-reachable by default (no role override)', !/role="button"/.test(about));
must('the overlay scrolls if About outgrows the viewport', /#overlay\{[^}]*overflow:auto/.test(HTML));
/* the two buttons, pressed (v1.455: these looked for the lines that wire them in the source). A night saved an
   hour ago is in storage as the page loads, so the resume button has something to offer. */
require('./lib/harness').setup();
localStorage.setItem('endless-night',JSON.stringify({ts:Date.now()-3600000,secs:5400,played:12,curStyle:'tech house',history:[{code:'x'},{code:'y'}]}));
global.__S={bad:0,must};
eval(js+`;(function(){
  djLog=function(){}; clog=function(){};
  const must=__S.must; let started=0; start=function(){ started++; };
  const rb=document.querySelector('#resumeBtn'), sb=document.querySelector('#startBtn'), ov=document.querySelector('#overlay');
  must('a saved night shows the resume button', rb.style.display==='block'&&/RESUME LAST NIGHT [(]2 tracks, 1h30[)]/.test(String(rb.textContent)), String(rb.textContent));
  ov.style.display='block'; started=0; try{ rb.onclick(); }catch(e){}
  must('pressing it resumes that night', started===1&&!!state.resume&&state.resume.played===12&&ov.style.display==='none');
  ov.style.display='block'; started=0; try{ sb.onclick(); }catch(e){}
  must('the start button starts a fresh night', started===1&&ov.style.display==='none'&&localStorage.getItem('endless-night')===null, 'and the saved one is cleared');
})();`);

console.log('');
console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
process.exit(bad?1:0);
