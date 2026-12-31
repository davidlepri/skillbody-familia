// Reglas de la app, sin pantalla. Las usa index.html y las prueba test/logica.test.js.
(function(raiz){
const HORA=36e5,MARGEN=2*HORA,BLOQUEO=24*HORA;
const DIAS=["PECHO","PIERNA","TORSO"];
// [día, ejercicio, músculo, salto de peso en kg]
const INICIAL=[
["PECHO","Press Inclinado","Pecho",2.5],["PECHO","Apertura Inclinado","Pecho",2.5],["PECHO","Remo T","Espalda",2.5],["PECHO","Jalón al pecho","Espalda",7],["PECHO","Elev. Laterales","Hombro",2.2],["PECHO","Curl Bíceps","Bíceps",2.5],["PECHO","Tríceps","Tríceps",2.5],
["PIERNA","Prensa Máq.","Cuádriceps",11],["PIERNA","Ext. Cuádriceps","Cuádriceps",5],["PIERNA","Curl Femoral","Isquios",6],["PIERNA","Hip Thrust","Glúteo",5],["PIERNA","Pantorrilla","Pantorrilla",5],
["TORSO","Press Plano","Pecho",2.5],["TORSO","Remo en cable","Espalda",7],["TORSO","Pullover en máquina","Espalda",5],["TORSO","Pullover en Smith","Espalda",2.5],["TORSO","Elev. Laterales","Hombro",2.2],["TORSO","Ext. Cuádriceps","Cuádriceps",5],["TORSO","Curl Bíceps","Bíceps",2.5],["TORSO","Tríceps","Tríceps",2.5]];
const MUSCULOS=["Pecho","Espalda","Hombro","Bíceps","Tríceps","Cuádriceps","Isquios","Glúteo","Pantorrilla","Abdomen","Otro"];
const norma=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const fmt=n=>String(Math.round(n*100)/100).replace(".",",");
const num=s=>{const t=String(s).trim().replace(",",".");const n=t===""?NaN:Number(t);return Number.isFinite(n)&&n>=0?n:NaN};

// catalogo: todos los ejercicios que existieron (nunca se borran, así no se pierde el historial ni el bloqueo).
// rutina: qué ejercicios van en cada día. registros: [{id, ej, dia, series:[{peso,rep,rir,t}]}]
function nuevo(nombre){
  const e={v:1,nombre,meta:120,catalogo:{},rutina:{PECHO:[],PIERNA:[],TORSO:[]},registros:[]};
  for(const[d,n,m,s]of INICIAL){const id=norma(n);e.catalogo[id]={nombre:n,musculo:m,salto:s};e.rutina[d].push(id)}
  return e;
}
const buscar=(e,nombre)=>Object.keys(e.catalogo).find(id=>norma(e.catalogo[id].nombre)===norma(nombre));
function agregar(e,dia,nombre,musculo,salto){
  nombre=String(nombre).trim().replace(/\s+/g," ").slice(0,40);
  if(!norma(nombre))return{error:"Escribí el nombre del ejercicio."};
  let id=buscar(e,nombre);
  if(id&&e.rutina[dia].includes(id))return{error:"Ese ejercicio ya está en este día."};
  if(!id){ // mismo nombre = mismo ejercicio, con su historial y su bloqueo
    id=norma(nombre);for(let n=2;e.catalogo[id];n++)id=norma(nombre)+"-"+n;
    e.catalogo[id]={nombre,musculo,salto};
  }
  e.rutina[dia].push(id);return{id};
}
function renombrar(e,id,nombre){
  nombre=String(nombre).trim().replace(/\s+/g," ").slice(0,40);
  if(!norma(nombre))return{error:"El nombre no puede quedar vacío."};
  const otro=buscar(e,nombre);if(otro&&otro!==id)return{error:"Ya hay otro ejercicio con ese nombre."};
  e.catalogo[id].nombre=nombre;return{id};
}

// ---------- descanso de 24 horas ----------
const fin=r=>Math.max(...r.series.map(s=>s.t));
const de=(e,ej)=>e.registros.filter(r=>r.ej===ej&&r.series.length).sort((a,b)=>fin(a)-fin(b));
// libre: se puede empezar. abierto: se está haciendo ahora. bloqueado: falta que pasen 24 h desde la última serie.
function estado(e,ej,ahora){
  const r=de(e,ej).at(-1);if(!r)return{tipo:"libre"};
  const pasado=Math.max(0,ahora-fin(r));
  if(pasado<MARGEN)return{tipo:"abierto",reg:r};
  if(pasado<BLOQUEO)return{tipo:"bloqueado",reg:r,falta:BLOQUEO-pasado,hasta:fin(r)+BLOQUEO};
  return{tipo:"libre"};
}
function valida(p,r,i){
  const peso=num(p),rep=num(r);
  if(!(peso>0&&peso<=500)||!Number.isInteger(rep)||rep<1||rep>50)return null;
  return{peso,rep,rir:i===""||i==null?null:Number(i)};
}
function guardar(e,ej,dia,serie,ahora){ // serie nueva; se niega si el ejercicio está bloqueado
  const s=estado(e,ej,ahora);
  if(s.tipo==="bloqueado")return{error:"bloqueado",falta:s.falta};
  let r=s.reg;
  if(!r){r={id:ahora+"-"+ej,ej,dia,series:[]};e.registros.push(r)}
  r.series.push({...serie,t:ahora});return{reg:r,n:r.series.length-1};
}
// ---------- días anteriores ----------
// De un día pasado se sabe la fecha, no la hora: se anota al mediodía. Hay un registro por ejercicio y por día.
const iso=t=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const mediodia=f=>new Date(f+"T12:00").getTime();
const delDia=(e,ej,f)=>de(e,ej).filter(r=>iso(fin(r))===f).at(-1)||null;
function guardarEn(e,ej,dia,serie,f){
  let r=delDia(e,ej,f);const t=r?fin(r):mediodia(f);
  if(!r){r={id:t+"-"+ej,ej,dia,series:[]};e.registros.push(r)}
  r.series.push({...serie,t});return{reg:r,n:r.series.length-1};
}
const corregir=(reg,n,serie)=>{reg.series[n]={...serie,t:reg.series[n].t}}; // no mueve la hora: corregir no alarga el bloqueo
const duracion=ms=>{const m=Math.max(1,Math.ceil(ms/6e4)),h=Math.floor(m/60);return h?`${h} h`+(m%60?` ${m%60} min`:""):`${m} min`};

// ---------- progreso y mensajes ----------
const tope=l=>Math.max(...l.map(s=>s.peso));
const trabajo=l=>l.filter(s=>s.peso===tope(l));
const rm=l=>Math.max(...l.map(s=>s.peso*(1+s.rep/30)));
// Referencia: de la última vez en cada día, la de más peso (si empatan, la más reciente)
function referencia(e,ej,menos,antes=Infinity){
  const h=de(e,ej).filter(r=>r!==menos&&fin(r)<(menos?fin(menos):antes)),u={};for(const r of h)u[r.dia]=r;
  return Object.values(u).sort((a,b)=>tope(a.series)-tope(b.series)||fin(a)-fin(b)).at(-1)||null;
}
function sugerir(ref,salto){ // doble progresión: de 8 a 12 repeticiones y después más peso
  if(!ref)return{peso:null,min:8,obj:"8 a 12",porque:"Elegí un peso con el que llegues a 8 repeticiones y te sobren 1 a 3.",f:""};
  const w=trabajo(ref.series),p=w[0].peso,r=w.map(s=>s.rep);
  if(r.every(x=>x<8))return{peso:Math.max(p-salto,salto<p?salto:p),min:8,obj:"8 a 12",porque:`Con ${fmt(p)} kg no llegaste a 8. Bajá un poco el peso.`,f:""};
  if(r.some(x=>x<8))return{peso:p,min:8,obj:"8 en todas",porque:"Mantené el peso hasta llegar a 8 en todas las series.",f:"doble"};
  if(r.every(x=>x>=12)){
    if(salto/p>.1&&!r.every(x=>x>=15))return{peso:p,min:13,obj:"hasta 15",porque:`Subir ${fmt(salto)} kg de golpe es mucho. Primero llegá a 15 repeticiones.`,f:""};
    return{peso:p+salto,min:8,obj:"8",porque:"Llegaste a 12 en todas. Subí el peso y volvé a 8.",f:"doble"};
  }
  const m=Math.min(Math.min(...r)+1,12);
  return{peso:p,min:m,obj:m+" o más",porque:"Mismo peso y 1 repetición más por serie.",f:"doble"};
}
function mensaje(e,reg,salto,abierto){
  const l=reg.series,ref=referencia(e,reg.ej,reg);
  if(!ref)return{tipo:"nuevo",t:"Este es tu punto de partida.",p:"La próxima vez vas a ver si subió tu fuerza.",f:""};
  const a=ref.series,meta=sugerir(ref,salto),cambio=rm(l)/rm(a)-1,p=tope(l),pa=tope(a);
  const cumplio=p>=meta.peso&&trabajo(l).every(s=>s.rep>=meta.min);
  if(cambio>.01||p>pa&&cumplio){
    const d=p>pa?`Usaste ${fmt(p-pa)} kg más que la vez pasada.`:p===pa&&Math.max(...trabajo(l).map(s=>s.rep))>Math.max(...trabajo(a).map(s=>s.rep))?"Hiciste más repeticiones con el mismo peso. Eso también es progresar.":"Tu mejor serie fue más fuerte que la vez pasada.";
    return{tipo:"sube",t:"Subió tu fuerza",p:d,f:"plotkin"};
  }
  if(abierto&&l.length<a.length)return{tipo:"sigue",t:`Vas ${l.length} de ${a.length} series`,p:"Seguí a tu ritmo.",f:""};
  if(cambio<-.03&&!cumplio)return{tipo:"baja",t:"Hoy costó un poco más",p:"Un día así es normal. Repetí el peso y cuidá el sueño y la comida.",f:"larosa"};
  return{tipo:"igual",t:"Te mantuviste",p:"La próxima, buscá 1 repetición más.",f:"plotkin"};
}
function consejo(reg){ // un solo dato extra, si las series lo muestran
  const w=trabajo(reg.series);
  if(w.length>1&&w[0].rep-w.at(-1).rep>=3)return{t:`Perdiste ${w[0].rep-w.at(-1).rep} repeticiones entre series. Probá descansar más de 60 segundos.`,f:"singer"};
  if(w.every(s=>s.rir!=null&&s.rir>=4))return{t:"Te sobraron 4 repeticiones o más. Podés terminar cuando te queden 1 a 3.",f:"robinson"};
  return null;
}
function leerCopia(texto){ // valida una copia antes de reemplazar los datos
  let d;try{d=JSON.parse(texto)}catch{return null}
  if(!d||d.v!==1||typeof d.nombre!=="string"||!d.catalogo||typeof d.catalogo!=="object"||!Array.isArray(d.registros))return null;
  const e={v:1,nombre:d.nombre.slice(0,30)||"Yo",meta:d.meta>=15&&d.meta<=600?d.meta:120,catalogo:{},rutina:{},registros:[]};
  for(const[id,c]of Object.entries(d.catalogo))if(norma(id)===id&&id&&typeof c?.nombre==="string"&&norma(c.nombre))e.catalogo[id]={nombre:c.nombre.slice(0,40),musculo:MUSCULOS.includes(c.musculo)?c.musculo:"Otro",salto:c.salto>0&&c.salto<=50?c.salto:2.5};
  for(const x of DIAS)e.rutina[x]=[...new Set(Array.isArray(d.rutina?.[x])?d.rutina[x]:[])].filter(i=>Object.hasOwn(e.catalogo,i));
  for(const r of d.registros){
    if(!Object.hasOwn(e.catalogo,r?.ej)||!DIAS.includes(r.dia)||!Array.isArray(r.series))continue;
    const s=r.series.map(x=>{const v=valida(x?.peso,x?.rep,[0,1,2,3,4,5].includes(x?.rir)?x.rir:null);return v&&Number.isFinite(x.t)?{...v,t:x.t}:null}).filter(Boolean);
    if(s.length)e.registros.push({id:String(r.id),ej:r.ej,dia:r.dia,series:s});
  }
  return e;
}
const L={HORA,MARGEN,BLOQUEO,DIAS,MUSCULOS,norma,fmt,num,nuevo,buscar,agregar,renombrar,fin,de,estado,valida,guardar,iso,mediodia,delDia,guardarEn,corregir,duracion,tope,trabajo,rm,referencia,sugerir,mensaje,consejo,leerCopia};
if(typeof module!=="undefined")module.exports=L;else raiz.L=L;
})(this);
