import { rand } from './buehne';

// Ein instanzierter Zug für alle Lichtfelder. Lokale Koordinaten von -1 bis 1.
const vertex = `#version 300 es
layout(location=0) in vec4 feld;
layout(location=1) in vec4 farbe;
layout(location=2) in float typ;
uniform vec2 groesse;
out vec2 p,uv;
out vec4 licht;
flat out int art;
void main(){
  p=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;
  uv=(feld.xy+p*feld.zw+${rand}.)/groesse;
  gl_Position=vec4((uv*2.-1.)*vec2(1.,-1.),0.,1.);
  licht=farbe; art=int(typ);
}`;
const fragment = `#version 300 es
precision highp float;
in vec2 p,uv;
in vec4 licht;
flat in int art;
uniform float t;
uniform sampler2D foto;
uniform vec2 ausschnitt;
out vec4 pixel;
float zufall(vec2 v){
  vec3 q=fract(vec3(v.xyx)*vec3(.1031,.11369,.13787));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z);
}
float rauschen(vec2 v){
  vec2 i=floor(v),f=fract(v); f=f*f*(3.-2.*f);
  return mix(mix(zufall(i),zufall(i+vec2(1,0)),f.x),mix(zufall(i+vec2(0,1)),zufall(i+1.),f.x),f.y);
}
void main(){
  float r=max(0.,1.-dot(p,p));
  vec3 rgb=licht.rgb;
  float a=r*r;
  if(art==1){
    // Der Luftzug trägt mehrere unterschiedlich breite Flammenzungen nach oben.
    vec2 v=p*vec2(4.,2.)+vec2(0.,t*3.1);
    v.x+=.45*sin(4.*p.y+t*2.)+.5*rauschen(v*.7);
    float n=.66*rauschen(v)+.23*rauschen(v*2.7)+.11*rauschen(v*6.);
    float hitze=n+.34*p.y-.32*abs(p.x);
    a=smoothstep(.22,.62,hitze)*smoothstep(0.,.45,r);
    rgb=mix(vec3(1.,.18,.005),vec3(1.,.92,.47),smoothstep(.38,.93,hitze));
  } else if(art==2){
    // Ein schmaler Ausschnitt des Originalbildes wird durch warme Luft gebrochen.
    vec2 d=vec2(sin(17.*p.y+4.*t),cos(12.*p.x+3.*t))*vec2(.0016,.0008);
    rgb=texture(foto,(uv-.5)*ausschnitt+.5+d*r).rgb;
    a=r;
  } else if(art==3){
    a=r*r*rauschen(p*2.8+vec2(t*.3,t*.7));
  } else if(art==4){
    a=r*exp(-48.*abs(p.x*p.y));
  }
  a*=licht.a;
  // Hitzeschlieren und Dampf decken, Licht addiert sich zur gemalten Szene.
  pixel=vec4(rgb*a,art==2 || art==3 ? a : 0.);
}`;

export const enum Art { Hof, Feuer, Hitze, Dampf, Stern }
export function lichtzug(gl:WebGL2RenderingContext) {
  const programm = gl.createProgram()!;
  for (const [typ,quelle] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader = gl.createShader(typ)!;
    gl.shaderSource(shader,quelle);
    gl.compileShader(shader);
    gl.attachShader(programm,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(programm);
  if (!gl.getProgramParameter(programm,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(programm) ?? 'Lichtshader');
  gl.useProgram(programm);
  const daten = new Float32Array(512*9);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,daten.byteLength,gl.DYNAMIC_DRAW);
  for(let i=0;i<3;i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,i===2?1:4,gl.FLOAT,false,36,i*16);
    gl.vertexAttribDivisor(i,1);
  }
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const zeit = gl.getUniformLocation(programm,'t');
  let anzahl=0, alt:HTMLImageElement|null=null;
  return {
    format(w:number,h:number,bild:HTMLImageElement|null) {
      if (bild && bild!==alt) {
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bild);
        alt=bild;
      }
      const ratio = bild ? (w/h)/(bild.naturalWidth/bild.naturalHeight) : 1;
      gl.uniform2f(gl.getUniformLocation(programm,'ausschnitt'),Math.min(1,ratio),Math.min(1,1/ratio));
      gl.uniform2f(gl.getUniformLocation(programm,'groesse'),w,h);
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
    },
    punkt(x:number,y:number,b:number,h:number,farbe:number,a:number,art=Art.Hof) {
      if (a<=0 || (art===Art.Hitze && !alt)) return;
      let i=anzahl*9;
      if(i>=daten.length) return;
      daten[i++]=x; daten[i++]=y; daten[i++]=b; daten[i++]=h;
      daten[i++]=(farbe>>16)/255; daten[i++]=((farbe>>8)&255)/255; daten[i++]=(farbe&255)/255;
      daten[i++]=a; daten[i]=art;
      anzahl++;
    },
    ausgabe(t:number) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(zeit,t);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,daten,0,anzahl*9);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,anzahl);
      anzahl=0;
    }
  };
}
