const {js}=require('./lib/harness').app();   // the app's script, read out of index.html in memory (tests/lib/harness.js)
/* A small real DOM for the dropdown: the app's harness stubs elements too
   loosely to prove keyboard behaviour, so this builds actual nodes.
   THE ONE SUITE THAT RUNS A SLICE OF THE SCRIPT (v1.455). The dropdown is a self-contained block that only touches
   the DOM, and it is run here on its own against real nodes; nothing below inspects its text. Everything it asserts
   is behaviour: keys pressed, focus moved, options chosen. */

/* Find the block by its two ends rather than by one exact quoted string:
   the v1.32x rewrite changed double quotes to single and the old anchor
   silently matched nothing, so `js.slice(a,b)` was the empty string and
   this suite was testing that nothing does nothing. (v1.368) */
const a=js.indexOf('let DSEL_N=0;');
const closeAll=js.indexOf(".dselList.open'",a)>=0?js.indexOf(".dselList.open'",a):js.indexOf('.dselList.open"',a);
const b=js.indexOf('})();',closeAll)+5;
if(a<0||closeAll<0||b<5){ console.log('  the dropdown block could not be located in the source'); process.exit(1); }
class El{
  constructor(tag){ this.tagName=tag; this.children=[]; this.attrs={}; this.cls=new Set(); this.style={}; this._text="";
    this.classList={add:c=>this.cls.add(c),remove:c=>this.cls.delete(c),contains:c=>this.cls.has(c),
      toggle:(c,f)=>{ if(f===undefined) this.cls.has(c)?this.cls.delete(c):this.cls.add(c); else if(f) this.cls.add(c); else this.cls.delete(c); }}; }
  appendChild(c){ this.children.push(c); c.parentNode=this; c.parentElement=this; return c; }
  insertBefore(n){ this.children.unshift(n); n.parentNode=this; n.parentElement=this; return n; }
  setAttribute(k,v){ this.attrs[k]=String(v); } getAttribute(k){ return this.attrs[k]==null?null:this.attrs[k]; }
  removeAttribute(k){ delete this.attrs[k]; }
  set innerHTML(v){ if(v==="") this.children=[]; } get innerHTML(){ return ""; }
  set className(v){ this.cls=new Set(String(v).split(/\s+/).filter(Boolean));
    this.classList={add:c=>this.cls.add(c),remove:c=>this.cls.delete(c),contains:c=>this.cls.has(c),
      toggle:(c,f)=>{ if(f===undefined) this.cls.has(c)?this.cls.delete(c):this.cls.add(c); else if(f) this.cls.add(c); else this.cls.delete(c); }}; }
  get className(){ return [...this.cls].join(" "); }
  set textContent(v){ this._text=v; } get textContent(){ return this._text; }
  /* the v1.32x rewrite gave the picker full ARIA 1.2 combobox semantics
     and, with it, a wider slice of the DOM: variadic append,
     replaceChildren, a dataset, and a querySelectorAll that has to match
     an attribute selector. The mini-DOM grows to match, because the point
     of this test is to prove the control is reachable from a keyboard and
     the keyboard path is exactly what was rewritten. */
  addEventListener(t,f){ (this._ls=this._ls||{})[t]=f; }
  removeEventListener(t){ if(this._ls) delete this._ls[t]; }
  append(...n){ n.forEach(x=>this.appendChild(x)); }
  replaceChildren(...n){ this.children=[]; n.forEach(x=>this.appendChild(x)); }
  remove(){ const p=this.parentNode; if(p) p.children=p.children.filter(c=>c!==this); }
  contains(n){ return this===n||this.children.some(c=>c.contains&&c.contains(n)); }
  scrollIntoView(){}
  get dataset(){ this._ds=this._ds||{}; return this._ds; }
  querySelectorAll(q){
    const out=[], walk=n=>n.children.forEach(c=>{
      if(q==="[data-index]"&&c._ds&&c._ds.index!=null) out.push(c);
      else if(q.charAt(0)==="."&&c.cls&&c.cls.has(q.slice(1))) out.push(c);
      walk(c); });
    walk(this); return out;
  }
  focus(){ FOCUS=this; } querySelector(){ return null; }
  dispatchEvent(e){ if(this._ls&&this._ls[e.type]) this._ls[e.type](e);
    if(e.type==="change"&&this.onchange) this.onchange(e); CHANGES++; }
}
let FOCUS=null, CHANGES=0;
/* the rewrite watches the native select for option changes; nothing here
   mutates it behind the control's back, so observing is a no-op */
global.MutationObserver=class{ constructor(){} observe(){} disconnect(){} };
const sel=new El("select");
sel.options=[{text:"full"},{text:"quiet"},{text:"compact"}];
sel.selectedIndex=0; sel.title="how much of the desk is on screen";
const host=new El("div"); host.appendChild(sel);
const ALL=[];
global.document={
  querySelectorAll:(q)=>{ if(q==="select") return [sel]; if(q===".dselList.open") return ALL.filter(e=>e.cls&&e.cls.has("open")&&e.cls.has("dselList")); return []; },
  createElement:t=>{ const e=new El(t); ALL.push(e); return e; },
  addEventListener:()=>{}, getElementById:i=>ALL.find(e=>e.id===i)||null, activeElement:null   // by id, as a page does: the picker finds its options this way to point aria-activedescendant at one
};
eval(js.slice(a,b));
const wrap=sel.parentNode;
const btn=wrap.children.find(c=>c.cls.has("dselBtn"));
const list=wrap.children.find(c=>c.cls.has("dselList"));
const key=(k)=>btn.onkeydown({key:k,preventDefault(){},stopPropagation(){}});
/* ASSERTED, NOT PRINTED (v1.455). Until now this suite printed what it saw and exited 0 whatever it saw, so it could
   not fail; and the mock document answered null for every id, so aria-activedescendant, which the picker sets by
   looking its option up by id, read false here while it works on the page. */
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; console.log('  '+String(l).padEnd(50)+(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const curs=()=>list.children.map(c=>c.cls.has("cur")?"^":".").join("");
console.log("E  the view picker, from the keyboard only");
must('button role / haspopup', btn.getAttribute("role")==="combobox"&&btn.getAttribute("aria-haspopup")==="listbox", btn.getAttribute("role")+" / "+btn.getAttribute("aria-haspopup"));
must('accessible name taken from the select', btn.getAttribute("aria-label")===sel.title, JSON.stringify(btn.getAttribute("aria-label")));
must('list role', list.getAttribute("role")==="listbox", list.getAttribute("role"));
must('closed: aria-expanded', btn.getAttribute("aria-expanded")==="false", btn.getAttribute("aria-expanded"));
key("ArrowDown");
must('ArrowDown -> expanded', btn.getAttribute("aria-expanded")==="true"&&list.children.length===3, btn.getAttribute("aria-expanded")+"   options rendered: "+list.children.length);
key("ArrowDown");
key("Enter");
must('ArrowDown, Enter -> selectedIndex', sel.selectedIndex===2, sel.selectedIndex+"   (the review's test: was still 0)");
must('  change event fired', CHANGES>0, CHANGES);
must('  collapsed again, focus returned to the button', btn.getAttribute("aria-expanded")==="false"&&FOCUS===btn, btn.getAttribute("aria-expanded")+" / "+(FOCUS===btn));
key("ArrowDown"); key("End");
must('End -> cursor at the last option', curs()==="..^", curs());
key("Home");
must('Home -> cursor at the first', curs()==="^..", curs());
key("c");
must('type-ahead "c" -> cursor', curs()==="..^"&&list.children[2]._text==="compact", curs()+"  ("+list.children[2]._text+")");
must('aria-activedescendant points at it', !!list.children[2].id&&btn.getAttribute("aria-activedescendant")===list.children[2].id, btn.getAttribute("aria-activedescendant"));
must('options carry role=option and aria-selected', list.children.every(c=>c.getAttribute("role")==="option"&&c.getAttribute("aria-selected")!=null));
key("Escape");
must('Escape -> collapsed', btn.getAttribute("aria-expanded")==="false"&&btn.getAttribute("aria-activedescendant")==null, btn.getAttribute("aria-expanded"));
console.log('');
console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
process.exit(bad?1:0);
