/* THE PAGE'S SCRIPT, READ AS THE BROWSER READS IT (v1.467).
   An HTML parser ends an inline script at the first closing script tag it meets -- inside a string or a comment as
   well -- and a comment opener ("<!--") inside a script changes where a later script tag starts or ends it. v1.466
   embedded the OpenKick engine with its header comment as delivered, and the header's usage line holds a closing
   script tag: the browser ended the app's script there, in the middle of a comment, and ran none of it (Start did
   nothing), while every suite passed, because each one took the script up to the LAST closing tag in the file.
   So the suites, the tools and the runner's pre-flight read the script here, and a script the browser would cut
   short is an error, not a run.
     const {pageScript}=require('tools/lib/page-script.js');
     const {L,a,b,body}=pageScript(html,'who');   // L: the lines; a, b: the <script> and </script> lines (0-based) */
const CLOSE=/<\/script[\s>\/]/i;   // the end tag the tokenizer acts on: the name, then whitespace, a slash or >
function pageScript(HTML,who){
  who=who||'page-script';
  const L=HTML.split('\n');
  const a=L.findIndex(l=>l.trim()==='<script>'); let b=-1;
  for(let i=L.length-1;i>=0;i--) if(L[i].trim()==='</script>'){ b=i; break; }
  if(a<0||b<=a) throw new Error(who+': no <script> block in index.html');
  const body=L.slice(a+1,b).join('\n');
  const cut=body.search(CLOSE), opener=body.indexOf('<!--'), at=cut>=0?cut:opener;
  if(at>=0){
    const line=a+2+(body.slice(0,at).match(/\n/g)||[]).length;   // 1-based, as an editor shows it
    throw new Error(who+': index.html line '+line+': '+(cut>=0
        ?'a closing script tag inside the page\'s script -- the browser ends the script there and runs none of it'
        :'a comment opener inside the page\'s script -- with a script tag after it, the browser ends the script elsewhere')+
      '. Write it with a backslash (<\\/script>, <\\!--) or reword it:\n    '+L[line-1].trim().slice(0,140));
  }
  return {L,a,b,body};
}
module.exports={pageScript,CLOSE};
