const A=require('astronomy-engine')
const stars={'角一':[13,25,11.579,-11,9,40.75],'角二':[13,34,41.591,-0,35,44.95],'亢':[14,12,53.745,-10,16,25.334],'轸':[12,15,48.371,-17,32,30.95],'张':[9,51,28.694,-14,50,47.771],'翼':[10,59,46.465,-18,17,55.63],'右执法':[11,50,41.718,1,45,52.99],'星':[9,27,35.243,-8,39,30.969]}
const date=t=>new Date(t+28800000).toISOString().slice(0,16).replace('T',' ')
const records=[]
for(let [body,start,end,targets] of [['Venus','2026-08-01','2027-01-01',['角一','角二','亢','轸']],['Mars','2026-11-01','2027-08-15',['星','张','翼','右执法']]]){
let last={},best={},prev={}
for(let t=Date.parse(start);t<Date.parse(end);t+=600000){
let time=new A.AstroTime(new Date(t)),p=A.GeoVector(body,time,true),rot=A.Rotation_EQJ_EQD(time),ra=v=>A.EquatorFromVector(A.RotateVector(rot,v)).ra*15
let lon=A.Ecliptic(p).elon,delta=lon-last.lon
if(last.delta*delta<0)records.push([body,date(t),'黄经转向',lon.toFixed(3)])
last.delta=delta;last.lon=lon
for(let k of targets){
const [h,m,s,d,b,c]=stars[k],a=(h+m/60+s/3600)*Math.PI/12,f=(Math.abs(d)+b/60+c/3600)*(d>0?1:-1)*Math.PI/180,v=new A.Vector(Math.cos(f)*Math.cos(a),Math.cos(f)*Math.sin(a),Math.sin(f),time)
let diff=ra(p)-ra(v),sep=A.AngleBetween(p,v)
if(diff*last[k]<0)records.push([body,date(t),k,diff>0?'向东':'向西',sep.toFixed(3)])
if(prev[k]&&prev[k].sep<sep&&prev[k].sep<best[k])records.push([body,date(t-600000),k,'近点',prev[k].sep.toFixed(3)])
best[k]=prev[k]?.sep;prev[k]={sep};last[k]=diff
}}}
console.log(records.filter(r=>r[3]!=='近点'||['角一','角二','右执法'].includes(r[2])))
require('fs').writeFileSync('sky.json',JSON.stringify({stars,records},null,2))
