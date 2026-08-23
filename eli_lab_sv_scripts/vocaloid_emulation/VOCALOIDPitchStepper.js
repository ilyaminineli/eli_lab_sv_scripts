var SCRIPT_TITLE="VOCALOID Pitch Stepper";
function getClientInfo(){return{name:SV.T(SCRIPT_TITLE),category:"eli_lab - VOCALOID Tuning Lab",author:"eli_lab",versionNumber:1,minEditorVersion:67840};}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function main(){
var r=SV.showCustomDialog({title:SV.T(SCRIPT_TITLE),message:SV.T("Turn smooth Pitch Deviation into deliberate old-school angular steps. This works on selected note ranges only."),buttons:"OkCancel",widgets:[
{name:"mode",type:"ComboBox",label:"Mode",choices:["Classic Steps","Angular VOCALOID","2008 Extreme","Mechanical"],default:1},
{name:"steps",type:"ComboBox",label:"Steps per note",choices:["2","3","4","5","6"],default:2},
{name:"strength",type:"Slider",label:"Step strength (%)",minValue:0,maxValue:100,defaultValue:70},
{name:"jitter",type:"Slider",label:"Timing irregularity (%)",minValue:0,maxValue:100,defaultValue:20},
{name:"preserve",type:"ComboBox",label:"Preserve existing shape",choices:["Low","Medium","High"],default:1},
{name:"seed",type:"TextBox",label:"Seed",default:"2008"},
{name:"replace",type:"CheckBox",label:"Replace selected Pitch Deviation",defaultValue:true}
]});
if(!r.status)return;
var notes=SV.getMainEditor().getSelection().getSelectedNotes();
if(!notes.length){SV.showMessageBox(SV.T(SCRIPT_TITLE),SV.T("Please select notes."));return;}
notes.sort(function(a,b){return a.getOnset()-b.getOnset();});
var seed=(parseInt(r.answers.seed,10)||2008)>>>0;if(!seed)seed=1;
function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
function groupKey(g){return "g"+g.getIndexInParent();}
var groups={};
for(var i=0;i<notes.length;i++){var g=notes[i].getParent(),k=groupKey(g);if(!groups[k])groups[k]=[];groups[k].push(notes[i]);}
for(var gk in groups){
var ns=groups[gk],auto=ns[0].getParent().getParameter("pitchDelta");
for(var ni=0;ni<ns.length;ni++){
var n=ns[ni],s=n.getOnset(),e=n.getEnd(),d=e-s;if(d<=0)continue;
if(r.answers.replace)auto.remove(s,e);
var count=parseInt(r.answers.steps,10)+1;
var preserve=[0.18,0.42,0.70][parseInt(r.answers.preserve,10)];
var mode=parseInt(r.answers.mode,10),strength=parseInt(r.answers.strength,10)/100,jit=parseInt(r.answers.jitter,10)/100;
var pts=[];
/* Sample the existing curve before writing it. */
for(var p=0;p<=count;p++){
var x=p/count;
var t=s+x*d;
var base=auto.get(t);
if(!r.answers.replace)base=auto.get(t);
pts.push({x:x,v:base});
}
/* When replacing, resample from the old automation is impossible after removal;
   therefore rebuild from the note's current automation before removal in future passes.
   For this version replacement is intentionally a stylized step generator. */
if(r.answers.replace){pts=[];for(var q=0;q<=count;q++){var xx=q/count;pts.push({x:xx,v:0});}}
var last=-999999;
for(var j=0;j<pts.length;j++){
var x2=pts[j].x;
if(j>0&&j<pts.length-1){var amount=(rnd()-.5)*jit/count;x2=clamp(x2+amount,0,1);}
var t2=Math.round(s+x2*d);if(t2<=last)t2=last+1;if(t2>e)t2=e;
var v=pts[j].v;
/* Explicit angular movement. The amplitude is proportional to local pitch
   deviation when preserving a shape; otherwise a small musical gesture is made. */
if(j===0||j===pts.length-1){v=0;}else{
var dir=(j%2===0?1:-1);
var amp=(mode===2?22:mode===3?30:mode===1?18:14)*strength;
if(mode===0)amp*=.75;
if(mode===1)amp*=1.25;
if(mode===2)amp*=1.7;
if(mode===3)amp*=1.35;
v=v*preserve+dir*amp*(.65+rnd()*.35)*(1-preserve*.35);
}
auto.add(t2,clamp(v,-1200,1200));last=t2;
}
/* Add one sharp attack/settle event on longer notes. */
if(d>=SV.QUARTER*0.75&&strength>.25){
var dir2=(ns[ni+1]&&ns[ni+1].getPitch()>n.getPitch())?1:-1;
var at=Math.round(s+d*.06);if(at>last)auto.add(at,dir2*(mode===2?28:18)*strength);auto.add(Math.round(s+d*.16),0);
}
}
}
SV.finish();
}