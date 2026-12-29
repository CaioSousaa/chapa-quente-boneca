"""Mundo 3D pintado (OpenGL): caixas, casas, chao, lua, sombra de verdade, linha de nanquim nas quinas.
Metros. x para a direita, y para cima, z para perto da camera. Os bonecos (Skia) entram como papel em pe dentro do mundo."""
import math
import os
import sys
from contextlib import contextmanager

sys.path.append(os.environ.get("LUTA_LIBS", os.path.expanduser("~/Library/Application Support/luta2d/libs")))
import moderngl  # noqa: E402
import numpy as np  # noqa: E402
import skia  # noqa: E402

W, H, FPS = 1080, 1920, 30
UM = 274.0  # unidades de desenho do boneco por metro
sin, cos, pi = math.sin, math.cos, math.pi


def rgb(h):
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)) if isinstance(h, str) else tuple(h)


def _n(v):
    v = np.asarray(v, float)
    return v / (np.linalg.norm(v) + 1e-9)


LISO, PEDRA, GRAMA, TIJOLO, TABUA, TELHA, LAJE, ACESO, AGUA, PISO, LONA, VENEZIANA, TAPETE = range(13)


class Malha:
    """Junta triangulos e quinas; vira um pacote na placa de video na primeira vez que aparece."""

    def __init__(self):
        self.t, self.e, self.h = [], [], []
        self.M = np.eye(4)
        self.pac = None

    @contextmanager
    def em(self, x=0, y=0, z=0, ry=0, esc=1.0, rx=0, rz=0):
        g = self.M
        a, b, d = map(math.radians, (ry, rx, rz))
        Y = np.array([[cos(a), 0, sin(a), 0], [0, 1, 0, 0], [-sin(a), 0, cos(a), 0], [0, 0, 0, 1.]])
        X = np.array([[1, 0, 0, 0], [0, cos(b), -sin(b), 0], [0, sin(b), cos(b), 0], [0, 0, 0, 1.]])
        Z = np.array([[cos(d), -sin(d), 0, 0], [sin(d), cos(d), 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.]])
        S = np.diag([esc, esc, esc, 1.0])
        T = np.eye(4)
        T[:3, 3] = x, y, z
        self.M = g @ T @ Y @ X @ Z @ S
        yield self
        self.M = g

    def _p(self, v):
        return (self.M @ np.array([*v, 1.0]))[:3]

    def pol(self, pts, cor, mat=LISO, borda=.02, abre=()):
        """Poligono convexo, anti-horario visto de fora."""
        P = [self._p(v) for v in pts]
        n = _n(np.cross(P[1] - P[0], P[2] - P[0]))
        c = rgb(cor)
        for i in range(1, len(P) - 1):
            for q in (P[0], P[i], P[i + 1]):
                self.t += [*q, *n, *c, mat]
        if borda:
            for i in range(len(P)):
                if i not in abre:
                    self.e += [*P[i], *P[(i + 1) % len(P)], borda]

    def linha(self, a, b, w=.02):
        self.e += [*self._p(a), *self._p(b), w]

    def caixa(self, x, y, z, w, h, d, cor, mat=LISO, topo=None, borda=.02, mt=None):
        """Centro da base em x,z; y e o pe."""
        a, b, e, f = x - w / 2, x + w / 2, z - d / 2, z + d / 2
        k = y + h
        self.pol([(a, y, f), (b, y, f), (b, k, f), (a, k, f)], cor, mat, borda)
        self.pol([(b, y, e), (a, y, e), (a, k, e), (b, k, e)], cor, mat, borda)
        self.pol([(b, y, f), (b, y, e), (b, k, e), (b, k, f)], cor, mat, borda, (0, 2))
        self.pol([(a, y, e), (a, y, f), (a, k, f), (a, k, e)], cor, mat, borda, (0, 2))
        self.pol([(a, k, f), (b, k, f), (b, k, e), (a, k, e)], topo or cor, LISO if mt is None else mt, 0)
        self.pol([(a, y, e), (b, y, e), (b, y, f), (a, y, f)], cor, LISO, 0)

    def prisma(self, base, z0, z1, cor, mat=LISO, borda=.02):
        """Desenho em x,y (convexo, anti-horario) esticado de z0 (fundo) a z1 (frente)."""
        self.pol([(a, b, z1) for a, b in base], cor, mat, borda)
        self.pol([(a, b, z0) for a, b in base[::-1]], cor, mat, borda)
        for i in range(len(base)):
            (a, b), (c, d) = base[i], base[(i + 1) % len(base)]
            self.pol([(a, b, z1), (a, b, z0), (c, d, z0), (c, d, z1)], cor, mat, borda, (1, 3) if borda else ())

    def _curvo(self, F, cor, mat, casco):
        c = rgb(cor)
        R = self.M[:3, :3]
        s = np.linalg.norm(R[:, 0])
        for tri in F:
            Q = [(self._p(p), _n(R @ np.asarray(n, float))) for p, n in tri]
            for p, n in Q:
                self.t += [*p, *n, *c, mat]
            if casco:
                for p, n in Q:
                    self.h += [*(p + n * casco * max(.4, min(1, s))), *n, .07, .04, .11, ACESO]

    def cilindro(self, x, y, z, r, h, cor, r2=None, n=20, mat=LISO, casco=.018, topo=None):
        r2 = r if r2 is None else r2
        F, A = [], [2 * pi * i / n for i in range(n + 1)]
        for a, b in zip(A, A[1:]):
            p = lambda g, q, yy: ((x + sin(g) * q, yy, z + cos(g) * q), (sin(g), (r - r2) / max(h, .01), cos(g)))
            F += [(p(a, r, y), p(b, r, y), p(b, r2, y + h)), (p(a, r, y), p(b, r2, y + h), p(a, r2, y + h))]
        self._curvo(F, cor, mat, casco)
        if r2 > .001:
            F = [(((x, y + h, z), (0, 1, 0)), ((x + sin(a) * r2, y + h, z + cos(a) * r2), (0, 1, 0)), ((x + sin(b) * r2, y + h, z + cos(b) * r2), (0, 1, 0))) for a, b in zip(A, A[1:])]
            self._curvo(F, topo or cor, mat, 0)
            for a, b in zip(A, A[1:]):
                self.linha((x + sin(a) * r2, y + h, z + cos(a) * r2), (x + sin(b) * r2, y + h, z + cos(b) * r2), casco * .8)

    def bola(self, x, y, z, r, cor, achata=1.0, n=16, casco=.02, mat=LISO):
        F = []
        V = lambda i, j: ((sin(pi * j / n) * sin(2 * pi * i / n)), cos(pi * j / n), (sin(pi * j / n) * cos(2 * pi * i / n)))
        P = lambda v: ((x + v[0] * r, y + v[1] * r * achata, z + v[2] * r), v)
        for i in range(n):
            for j in range(n):
                a, b, c, d = V(i, j), V(i, j + 1), V(i + 1, j + 1), V(i + 1, j)
                F += [(P(a), P(b), P(c)), (P(a), P(c), P(d))]
        self._curvo(F, cor, mat, casco)


RUIDO = """
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 hs2(vec2 p){float n=hs(p);return vec2(n,hs(p+n+7.1));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
"""
LUZES = """
uniform vec3 olho,amb1,amb2,nevoa; uniform vec2 nev; uniform vec4 lp[8]; uniform vec3 lc[8]; uniform int nl;
vec3 pontos(vec3 p,vec3 n,float k){vec3 s=vec3(0);for(int i=0;i<nl;i++){vec3 d=lp[i].xyz-p;float r=length(d);float f=clamp(1.-r/lp[i].w,0.,1.);
  s+=lc[i]*f*f*(k+(1.-k)*max(0.,dot(n,d/max(r,.01))));}return s;}
vec3 enevoa(vec3 c,vec3 p){float d=length(p-olho);return mix(c,nevoa,smoothstep(nev.x,nev.y,d));}
"""
VS = """#version 410
in vec3 pos,nor,cor; in float mat; uniform mat4 vp,vps,mod; out vec3 P,N,C; flat out int M; out vec4 S;
void main(){vec4 w=mod*vec4(pos,1);P=w.xyz;N=mat3(mod)*nor;C=cor;M=int(mat+.5);S=vps*w;gl_Position=vp*w;}"""
FS = """#version 410
in vec3 P,N,C; flat in int M; in vec4 S; out vec4 o; uniform vec3 L,sol; uniform sampler2DShadow som; uniform float T,forcaS;
""" + RUIDO + LUZES + """
float risca(float d,float w){float f=fwidth(d);return 1.-smoothstep(w-f,w+f,d);}
void main(){
  vec3 n=normalize(N); if(!gl_FrontFacing&&M!=7)n=-n; vec3 c=C; vec2 u; 
  if(M==7){o=vec4(enevoa(c,P),1);return;}
  if(abs(n.y)>.6)u=P.xz; else {vec3 t=normalize(cross(vec3(0,1,0),n));u=vec2(dot(P,t),P.y);}
  float ink=0.,d=length(P-olho),lj=clamp(1.3-d/26.,0.,1.);
  c*=.93+.14*fbm(u*.7+3.);
  if(M==1){vec2 q=u*vec2(2.1,2.1);vec2 g=floor(q),f=fract(q);float a=9.,b=9.;vec2 id;
    for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 k=vec2(x,y);vec2 r=k+hs2(g+k)*.75+.12-f;float e=dot(r,r);if(e<a){b=a;a=e;id=g+k;}else if(e<b)b=e;}
    float w=sqrt(b)-sqrt(a);ink=risca(w,.045)*.75*lj;c*=.86+.26*hs(id);c*=mix(1.,1.09,smoothstep(.05,.3,w)*lj);}
  if(M==2){float m=fbm(u*.9);c=mix(c,c*vec3(.72,.78,.86),smoothstep(.42,.6,m));c*=.95+.1*vn(u*vec2(30.,8.));}
  if(M==3){vec2 q=u*vec2(1.7,3.4);q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5);float e=min((.5-f.x)/1.7,(.5-f.y)/3.4);ink=risca(e,.007)*.6*lj;c*=.9+.18*hs(floor(q));}
  if(M==4){float q=u.x/.2;float e=(.5-abs(fract(q)-.5))*.2;ink=risca(e,.006)*.7*lj;c*=.9+.18*hs(vec2(floor(q),3.));c*=.96+.08*vn(u*vec2(40.,2.));}
  if(M==5){vec2 q=u*vec2(3.6,2.6);float f=fract(q.x);float e=min(f,1.-f)/3.6;c*=.78+.4*sin(f*3.14159);ink=max(risca(e,.01),risca(fract(q.y)/2.6,.012))*.55*lj;}
  if(M==6){vec2 q=u/1.2;vec2 f=(.5-abs(fract(q)-.5))*1.2;ink=risca(min(f.x,f.y),.011)*.55*lj;c*=.94+.12*hs(floor(q));}
  if(M==8){float w=fbm(vec2(u.x*1.2+T*.1,u.y*.7-T*1.6));c=mix(c,c*1.7+.08,smoothstep(.56,.6,w));c=mix(c,c*.7,smoothstep(.45,.4,w));}
  if(M==9){float q=u.x/.28;float e=(.5-abs(fract(q)-.5))*.28;float h=hs(vec2(floor(q),1.));float z=fract(u.y/2.2+h);ink=max(risca(e,.006),risca(min(z,1.-z)*2.2,.007))*.6*lj;c*=.88+.22*hs(vec2(floor(q),floor(u.y/2.2+h)));}
  if(M==10){c*=.97+.06*fbm(u*3.);}
  if(M==11){float q=fract(u.y/.085);c*=mix(.62,1.12,smoothstep(0.,.75,q));ink=risca((1.-q)*.085,.008)*.7*lj;}
  if(M==12){vec2 f=abs(fract(u*1.4)-.5);c*=(f.x+f.y<.3)?1.25:1.;}
  float nl_=dot(n,L);vec3 s=S.xyz/S.w*.5+.5;float l=1.;
  if(all(greaterThan(s,vec3(0)))&&all(lessThan(s,vec3(1)))){l=0.;float b=.0012+.003*(1.-max(nl_,0.));for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)l+=texture(som,vec3(s.xy+vec2(x,y)/2048.,s.z-b));l/=9.;l=mix(1.,l,forcaS);}
  l*=smoothstep(.02,.10,nl_);
  vec3 luz=mix(amb2,amb1,.5+.5*n.y)+sol*l+pontos(P,n,.35);
  c*=luz; c=mix(c,vec3(.06,.035,.10)*(.6+.8*luz),ink);
  o=vec4(enevoa(c,P),1);}"""
VE = """#version 410
in vec2 q; in vec3 a,b; in float w; uniform mat4 vp,mod; uniform float pxm; uniform vec2 tam; uniform vec3 olho; out vec3 P;
void main(){vec3 A=mix((mod*vec4(a,1)).xyz,olho,.0035),B=mix((mod*vec4(b,1)).xyz,olho,.0035);vec4 ca=vp*vec4(A,1),cb=vp*vec4(B,1);float n=.06;
  if(ca.w<n&&cb.w<n){gl_Position=vec4(9,9,9,1);return;}
  if(ca.w<n)ca=mix(ca,cb,(n-ca.w)/(cb.w-ca.w)); else if(cb.w<n)cb=mix(cb,ca,(n-cb.w)/(ca.w-cb.w));
  vec2 sa=ca.xy/ca.w*tam,sb=cb.xy/cb.w*tam;vec2 d=normalize(sb-sa+1e-5);vec4 c=q.x<.5?ca:cb;
  float r=clamp(w*pxm/c.w,1.3,9.)*.5;vec2 k=(q.x<.5?sa:sb)+(vec2(-d.y,d.x)*q.y+d*(q.x*2.-1.)*.8)*r;P=q.x<.5?A:B;gl_Position=vec4(k/tam*c.w,c.z,c.w);}"""
FE = """#version 410
in vec3 P; out vec4 o; """ + LUZES + """
void main(){vec3 c=vec3(.075,.045,.12);o=vec4(enevoa(c,P),1);}"""
VQ = """#version 410
in vec2 q; out vec2 u; uniform vec4 ret; uniform float prof;
void main(){u=q;gl_Position=vec4(mix(ret.xy,ret.zw,q),prof,1);}"""
FP = """#version 410
in vec2 u; out vec4 o; uniform sampler2D tex; uniform vec4 uv; uniform vec3 tinta,po,pr,pu; uniform vec4 loc; uniform float acende,silh;
""" + LUZES + """
void main(){vec4 c=texture(tex,mix(uv.xy,uv.zw,u));if(c.a<.004)discard;if(silh>.5){o=vec4(vec3(.075,.04,.115)*c.a,c.a);return;}
  vec2 l=mix(loc.xy,loc.zw,u);vec3 P=po+pr*l.x+pu*l.y;vec3 z=vec3(0);
  for(int i=0;i<nl;i++){float r=length(lp[i].xyz-P);float f=clamp(1.-r/lp[i].w,0.,1.);z+=lc[i]*f*f*.75;}
  vec3 k=mix(min(tinta+z,vec3(1.45)),vec3(1),acende);vec3 r=c.rgb*k;float d=length(po-olho);r=mix(r,nevoa*c.a,smoothstep(nev.x,nev.y,d)*.8);o=vec4(r,c.a);}"""
VSOM = """#version 410
in vec3 pos; uniform mat4 vps,mod; void main(){gl_Position=vps*mod*vec4(pos,1);}"""
FSOM = """#version 410
void main(){}"""
VSP = """#version 410
in vec2 q; out vec2 u; uniform mat4 vps; uniform vec3 po,pr,pu; uniform vec4 loc;
void main(){u=q;vec2 l=mix(loc.xy,loc.zw,q);gl_Position=vps*vec4(po+pr*l.x+pu*l.y,1);}"""
FSP = """#version 410
in vec2 u; uniform sampler2D tex; uniform vec4 uv; void main(){if(texture(tex,mix(uv.xy,uv.zw,u)).a<.5)discard;}"""
FCEU = """#version 410
in vec2 u; out vec4 o; uniform mat4 inv; uniform vec3 c0,c1,c2,c3,nuvem,lua1,lua2,Ld; uniform float raio,parte,estr,T,nuv,halo; """ + RUIDO + """
void main(){vec4 a=inv*vec4(u*2.-1.,-1,1),b=inv*vec4(u*2.-1.,1,1);vec3 d=normalize(b.xyz/b.w-a.xyz/a.w);
  float e=asin(clamp(d.y,-1.,1.))/1.5708,z=atan(d.x,-d.z);vec3 c=mix(c3,c2,smoothstep(-.02,.10,e));c=mix(c,c1,smoothstep(.06,.30,e));c=mix(c,c0,smoothstep(.26,.75,e));
  vec2 s=vec2(z*1.6*cos(e*.9),e*2.6);vec2 g=s*26.;vec2 i=floor(g);float h=hs(i);vec2 f=fract(g)-hs2(i)*.8-.1;
  if(h>.86)c+=estr*smoothstep(.085*(h-.80)*6.,.0,length(f))*(.6+.4*sin(T*2.+h*90.));
  vec3 X=normalize(cross(vec3(0,1,0),Ld)),Y=cross(Ld,X);vec2 m=vec2(dot(d,X),dot(d,Y))/raio;m.x=-m.x;float fr=dot(d,Ld);
  if(fr>0.){float lado=0.;
    if(parte>0.){lado=m.x<0.?-1.:1.;m-=vec2(lado*parte*.20,-parte*.05*lado);float t=lado*parte*.10;m=mat2(cos(t),-sin(t),sin(t),cos(t))*m;float j=.30*(abs(fract(m.y*1.15+.2)*2.-1.)-.5)+.12*(abs(fract(m.y*3.1)*2.-1.)-.5);if((m.x-j)*lado<0.)m=vec2(1.6+.5*parte,0.);}
    float r=length(m);c+=lua1*halo*exp(-max(0.,r-1.)*2.1)*.55;
    float w=fwidth(r)*1.2;vec3 l=lua1;
    vec3 k[7]=vec3[7](vec3(-.40,.30,.21),vec3(.36,.46,.13),vec3(.22,-.22,.25),vec3(-.36,-.42,.15),vec3(.58,-.48,.10),vec3(-.05,.68,.09),vec3(.02,.14,.08));
    for(int q=0;q<7;q++){float y=length(m-k[q].xy)-k[q].z;l=mix(l,lua2,1.-smoothstep(-.012,.012,y));l=mix(l,lua1*.97,(1.-smoothstep(-.012,.012,length(m-k[q].xy-vec2(.03,-.03))-k[q].z*.8))*.6);}
    l=mix(l,lua2,smoothstep(-.05,-.02,-(length(m-vec2(.10,.08))-.98)*-1.)*.6);
    c=mix(c,l,1.-smoothstep(1.-w,1.+w,r));}
  float n=fbm(vec2(z*2.2+T*.004,e*13.)+fbm(vec2(z*4.,e*22.))*.9);float q=smoothstep(.55,.60,n)*smoothstep(-.02,.06,e)*(1.-smoothstep(.62,.95,e));c=mix(c,nuvem,q*nuv);
  o=vec4(c,1);}"""
FHALO = """#version 410
in vec2 u; out vec4 o; uniform vec4 cor; void main(){float r=length(u*2.-1.);float f=clamp(1.-r,0.,1.);o=vec4(cor.rgb*(f*f*.75+pow(f,6.)*.6)*cor.a,0);}"""
FPOS = """#version 410
in vec2 u; out vec4 o; uniform sampler2D a,b; uniform float brilho; uniform vec3 grade;
void main(){vec2 v=vec2(u.x,1.-u.y);vec3 c=texture(a,v).rgb+texture(b,v).rgb*brilho;c*=grade;o=vec4(c,1);}"""
FBLUR = """#version 410
in vec2 u; out vec4 o; uniform sampler2D a; uniform vec2 d; uniform float corte;
void main(){vec3 s=vec3(0);float t=0.;for(int i=-8;i<9;i++){float w=exp(-float(i*i)/28.);vec3 c=texture(a,u+d*float(i)).rgb;s+=max(c-corte,0.)*w;t+=w;}o=vec4(s/t/(1.-corte),1);}"""

# x,y,z: olho; ax,ay,az: para onde olha; lente: abertura vertical em graus
CAM = dict(x=0, y=1.5, z=6, ax=0, ay=1.2, az=0, lente=42, rol=0)
CLIMA = dict(ceu=("120C2C", "2A1B58", "4A2A72", "6B3A80"), nuvem="1B1240", nuv=.8, estrelas=.8, lua=(20, 24, .16), lua1="F0E2BE", lua2="D3BD92", halo=.35, parte=0.0,
             L=(-.45, .75, .5), sol="6E6398", amb1="7A6CA8", amb2="4C3E74", nevoa="2B1B52", nev=(22, 90), tinta="C9BCEC", lado=-1, sombra=(0, 0, 14), forcaS=.85, brilho=.42, grade=(1, 1, 1))


class Palco3D:
    """Um quadro: junta cenario, papeis (bonecos) e luzes, pinta e devolve um papel Skia para o acabamento."""

    def __init__(self, esc=1.0):
        self.w, self.h, self.e = int(W * esc), int(H * esc), esc
        g = self.g = moderngl.create_standalone_context(require=410)
        self.ms = g.framebuffer([g.renderbuffer((self.w, self.h), 4, samples=4)], g.depth_renderbuffer((self.w, self.h), samples=4))
        self.t1 = g.texture((self.w, self.h), 4)
        self.f1 = g.framebuffer([self.t1])
        self.tb = [g.texture((self.w // 4, self.h // 4), 4) for _ in "ab"]
        for x in self.tb + [self.t1]:
            x.repeat_x = x.repeat_y = False
        self.fb = [g.framebuffer([x]) for x in self.tb]
        self.t2 = g.texture((self.w, self.h), 4)
        self.f2 = g.framebuffer([self.t2])
        self.ts = g.depth_texture((2048, 2048))
        self.ts.compare_func = "<="
        self.ts.repeat_x = self.ts.repeat_y = False
        self.fs = g.framebuffer(depth_attachment=self.ts)
        P = lambda v, f: g.program(vertex_shader=v, fragment_shader=f)
        self.pm, self.pe, self.pp, self.ps, self.psp, self.pc, self.ph, self.po, self.pb = P(VS, FS), P(VE, FE), P(VQ, FP), P(VSOM, FSOM), P(VSP, FSP), P(VQ, FCEU), P(VQ, FHALO), P(VQ, FPOS), P(VQ, FBLUR)
        self.q = g.buffer(np.array([0, 0, 1, 0, 0, 1, 1, 1], "f4").tobytes())
        self.qe = g.buffer(np.array([0, -1, 1, -1, 0, 1, 1, 1], "f4").tobytes())
        self.vq = {k: g.vertex_array(p, [(self.q, "2f", "q")]) for k, p in dict(pp=self.pp, psp=self.psp, pc=self.pc, ph=self.ph, po=self.po, pb=self.pb).items()}
        self.tex = g.texture((self.w, self.h), 4)
        self.tex.repeat_x = self.tex.repeat_y = False
        self.fim = np.zeros((self.h, self.w, 4), np.uint8)
        self.sup = self._sup(self.fim)
        self.papeis_np, self.papeis_tex, self.papeis_sup = [], [], []

    def _sup(self, a):
        return skia.Surface.MakeRasterDirect(skia.ImageInfo.Make(self.w, self.h, skia.kRGBA_8888_ColorType, skia.kPremul_AlphaType), a, self.w * 4)

    def poe(self, prog, **k):
        for n, v in k.items():
            if n in prog:
                u = prog[n]
                if isinstance(v, np.ndarray):
                    u.write(v.astype("f4").tobytes())
                else:
                    u.value = v

    # ---------- camera ----------
    def comeca(self, cam, clima, t):
        self.cam, self.c, self.t = {**CAM, **cam}, {**CLIMA, **clima}, t
        k = self.cam
        o, a = np.array([k["x"], k["y"], k["z"]], float), np.array([k["ax"], k["ay"], k["az"]], float)
        f = _n(a - o)
        r = _n(np.cross(f, [0, 1, 0]))
        u = np.cross(r, f)
        g = math.radians(k["rol"])
        r, u = r * cos(g) + u * sin(g), u * cos(g) - r * sin(g)
        self.o, self.f, self.r, self.u = o, f, r, u
        V = np.eye(4)
        V[0, :3], V[1, :3], V[2, :3] = r, u, -f
        V[:3, 3] = -V[:3, :3] @ o
        n, z = .06, 400.0
        s = 1 / math.tan(math.radians(k["lente"]) / 2)
        self.pxm = s * self.h / 2
        P = np.array([[s * H / W, 0, 0, 0], [0, s, 0, 0], [0, 0, -(z + n) / (z - n), -2 * z * n / (z - n)], [0, 0, -1, 0]])
        self.V, self.Pj = V, P
        self.vp = P @ V
        self.fila, self.luzes, self.halos, self.malhas, self.impacto = [], [], [], [], None

    def ponto(self, x, y, z):
        """Mundo -> pixel (base 1080x1920) e pixels por metro ali. Atras da lente devolve escala 0."""
        d = np.array([x, y, z], float) - self.o
        w = float(d @ self.f)
        if w < .05:
            return 0, 0, 0
        s = self.pxm / w / self.e
        return W / 2 + float(d @ self.r) * s, H / 2 - float(d @ self.u) * s, s

    # ---------- o que entra no quadro ----------
    def malha(self, m, x=0, y=0, z=0, ry=0, esc=1.0, rx=0, rz=0):
        k = Malha()
        with k.em(x, y, z, ry, esc, rx, rz):
            self.malhas.append((m, k.M.T.astype("f4").tobytes()))

    def luz(self, x, y, z, raio, cor, forca=1.0, halo=0.0):
        self.luzes.append((x, y, z, raio, tuple(k * forca for k in rgb(cor))))
        if halo:
            self.halo(x, y, z, halo, cor, min(1, forca))

    def halo(self, x, y, z, r, cor, a=1.0):
        self.halos.append((x, y, z, r, rgb(cor), a))

    def papel(self, x, y, z, fn, larg=1.6, sobe=2.6, desce=.5, sombra=True, acende=0.0, perto=.3, esc=1.0, deita=True, fig=True):
        """fn(canvas) desenha em unidades do boneco (274 = 1 m), pe em (0,0), y para baixo. larg, sobe, desce: folga em metros."""
        self.fila.append((x, y, z, fn, larg, sobe, desce, sombra, acende, perto, esc, deita, fig))

    def plano(self, x, y, z, u, v, fn, perto=.3, acende=0.0, fig=False, area=None):
        """Desenho deitado num plano do mundo (sombra na parede, no chao), em perspectiva de verdade.
        u e v: para onde vao o x e o y (para baixo) do desenho, em metros por metro. area: (x0, y0, x1, y1) em unidades de desenho."""
        O, U, V_ = (np.array(k, float) for k in ((x, y, z), u, v))
        M = self.vp @ np.array([[*(U / UM), 0], [*(V_ / UM), 0], [*O, 1.0]]).T
        A = np.array([[W / 2, 0, 0, W / 2], [0, -H / 2, 0, H / 2], [0, 0, 0, 1.0]]) @ M
        self.fila.append((x, y, z, fn, A, area, 0, False, acende, perto, 1.0, False, fig))

    # ---------- pinta ----------
    def _pacote(self, m):
        if m.pac is None:
            g = self.g
            m.pac = {}
            fz = lambda L: g.buffer(np.array(L, "f4").tobytes())
            for n, L in (("t", m.t), ("h", m.h)):
                if L:
                    b = fz(L)
                    m.pac[n] = (g.vertex_array(self.pm, [(b, "3f 3f 3f 1f", "pos", "nor", "cor", "mat")]), g.vertex_array(self.ps, [(b, "3f 28x", "pos")]), b)
            if m.e:
                b = fz(m.e)
                m.pac["e"] = (g.vertex_array(self.pe, [(self.qe, "2f", "q"), (b, "3f 3f 1f/i", "a", "b", "w")]), len(m.e) // 7, b)
        return m.pac

    def pinta(self):
        g, c, k = self.g, self.c, self.cam
        S = lambda n: tuple(rgb(c[n]))
        L = _n(c["L"])
        # sombra
        cx, cz, R = c["sombra"]
        o = np.array([cx, 0, cz]) + L * 40
        f = -L
        r = _n(np.cross(f, [0, 1, 0]))
        u = np.cross(r, f)
        V = np.eye(4)
        V[0, :3], V[1, :3], V[2, :3] = r, u, -f
        V[:3, 3] = -V[:3, :3] @ o
        vps = np.array([[1 / R, 0, 0, 0], [0, 1 / R, 0, 0], [0, 0, -2 / 90, -1], [0, 0, 0, 1.]]) @ V
        # papeis: do mais longe para o mais perto
        fila = []
        if self.impacto:
            self.malhas, self.halos = [], []
        for a in self.fila:
            if self.impacto and not a[12]:
                continue
            x, y, s = self.ponto(*a[:3])
            if s:
                fila.append((float((np.array(a[:3]) - self.o) @ self.f), x, y, s, a))
        fila.sort(key=lambda z: -z[0])
        pron = []
        incl = math.sqrt(max(0, 1 - self.f[1] ** 2))
        for i, (w, x, y, s, a) in enumerate(fila):
            _, _, _, fn, larg, sobe, desce, somb, acende, perto, esc, deita, _ = a
            if isinstance(larg, np.ndarray):
                pron.append((0, w, a, (0, 1, 1, 0), (0, 0, self.w, self.h), (0, 0, 0, 0), (x, y, s, 1)))
                continue
            sy = max(.42, incl) if deita else 1.0
            x0, x1 = max(0, x - larg * s * esc), min(W, x + larg * s * esc)
            y0, y1 = max(0, y - sobe * s * esc), min(H, y + desce * s * esc)
            if x1 - x0 < 2 or y1 - y0 < 2:
                continue
            loc = ((int(x0 * self.e) / self.e - x) / s, (y - int(math.ceil(y1 * self.e)) / self.e) / s, (int(math.ceil(x1 * self.e)) / self.e - x) / s, (y - int(y0 * self.e) / self.e) / s)
            X0, X1, Y0, Y1 = int(x0 * self.e), int(math.ceil(x1 * self.e)), int(y0 * self.e), int(math.ceil(y1 * self.e))
            j = 0 if not somb else 1 + sum(1 for z in pron if z[0])
            q = (j, w, a, (X0 / self.w, Y1 / self.h, X1 / self.w, Y0 / self.h), (X0, Y0, X1, Y1), loc, (x, y, s, sy))
            pron.append(q)
            if j:
                self._desenha(q)
        self._sombra_e_resto(pron, L, vps, g, c, k, S)
        return self.saida

    def _desenha(self, q):
        g, k = self.g, self.cam
        j, w, a, uv, (X0, Y0, X1, Y1), loc, (x, y, s, sy) = q
        fn, esc = a[3], a[10]
        while len(self.papeis_np) <= j:
            z = np.zeros((self.h, self.w, 4), np.uint8)
            self.papeis_np.append(z)
            self.papeis_sup.append(self._sup(z))
            tx = g.texture((self.w, self.h), 4)
            tx.repeat_x = tx.repeat_y = False
            self.papeis_tex.append(tx)
        if isinstance(a[4], np.ndarray):
            z = self.papeis_np[j]
            z[:] = 0
            cv = self.papeis_sup[j].getCanvas()
            cv.save()
            cv.scale(self.e, self.e)
            cv.concat(skia.Matrix(a[4] / a[4][2, 2]))
            if a[5]:
                cv.clipRect(skia.Rect.MakeLTRB(*a[5]), skia.ClipOp.kIntersect, True)
            fn(cv)
            cv.restore()
            self.papeis_tex[j].write(z.data)
            return
        z = self.papeis_np[j]
        z[Y0:Y1, X0:X1] = 0
        cv = self.papeis_sup[j].getCanvas()
        cv.save()
        cv.clipRect(skia.Rect.MakeLTRB(X0, Y0, X1, Y1))
        cv.scale(self.e, self.e)
        cv.translate(x, y)
        cv.rotate(k["rol"])
        cv.scale(s * esc / UM, s * esc / UM * sy)
        fn(cv)
        cv.restore()
        self.papeis_tex[j].write(np.ascontiguousarray(z[Y0:Y1, X0:X1]).data, viewport=(X0, Y0, X1 - X0, Y1 - Y0))

    def _sombra_e_resto(self, pron, L, vps, g, c, k, S):
        # mapa de sombra
        self.fs.use()
        self.fs.clear(depth=1.0)
        g.enable(moderngl.DEPTH_TEST)
        g.disable(moderngl.CULL_FACE | moderngl.BLEND)
        self.ps["vps"].write(vps.T.astype("f4").tobytes())
        for m, M in self.malhas:
            p = self._pacote(m)
            self.ps["mod"].write(M)
            if "t" in p and not getattr(m, "sem_sombra", False):
                p["t"][1].render()
        pr = _n([-L[2], 0, L[0]]) if abs(L[0]) + abs(L[2]) > .01 else np.array([1., 0, 0])
        if pr @ self.r < 0:
            pr = -pr
        self.poe(self.psp, vps=vps.T, tex=0)
        for j, w, a, uv, _, loc, _ in pron:
            if j:
                self.papeis_tex[j].use(0)
                self.poe(self.psp, po=tuple(a[:3]), pr=tuple(pr), pu=(0, 1, 0), loc=loc, uv=uv)
                self.vq["psp"].render(moderngl.TRIANGLE_STRIP)
        # cenario
        self.ms.use()
        self.ms.clear(0, 0, 0, 1, 1.0)
        g.disable(moderngl.DEPTH_TEST)
        az, el, raio = c["lua"]
        az, el = math.radians(az), math.radians(el)
        self.poe(self.pc, inv=np.linalg.inv(self.vp).T, c0=rgb(c["ceu"][0]), c1=rgb(c["ceu"][1]), c2=rgb(c["ceu"][2]), c3=rgb(c["ceu"][3]), nuvem=S("nuvem"), lua1=S("lua1"), lua2=S("lua2"), Ld=(sin(az) * cos(el), sin(el), -cos(az) * cos(el)),
                 raio=raio, parte=c["parte"], estr=c["estrelas"], T=self.t, nuv=c["nuv"], halo=c["halo"], ret=(-1, -1, 1, 1), prof=.999)
        if self.impacto:
            self.ms.clear(*rgb(self.impacto), 1, 1.0)
        else:
            self.vq["pc"].render(moderngl.TRIANGLE_STRIP)
        g.enable(moderngl.DEPTH_TEST)
        lz = self.luzes[:8]
        lp = np.zeros((8, 4))
        lc = np.zeros((8, 3))
        for i, l in enumerate(lz):
            lp[i], lc[i] = l[:4], l[4]
        com = dict(olho=tuple(self.o), nevoa=S("nevoa"), nev=c["nev"], lp=lp, lc=lc, nl=len(lz), amb1=S("amb1"), amb2=S("amb2"))
        self.ts.use(1)
        self.poe(self.pm, vp=self.vp.T, vps=vps.T, L=tuple(L), sol=S("sol"), som=1, T=self.t, forcaS=c["forcaS"], **com)
        self.poe(self.pe, vp=self.vp.T, pxm=self.pxm, tam=(self.w / 2, self.h / 2), **com)
        for m, M in self.malhas:
            p = self._pacote(m)
            self.pm["mod"].write(M)
            self.pe["mod"].write(M)
            if "t" in p:
                p["t"][0].render()
            if "h" in p:
                g.enable(moderngl.CULL_FACE)
                g.cull_face = "front"
                p["h"][0].render()
                g.disable(moderngl.CULL_FACE)
            if "e" in p:
                p["e"][0].render(moderngl.TRIANGLE_STRIP, instances=p["e"][1])
        # papeis e luzes que brilham
        g.enable(moderngl.BLEND)
        self.ms.depth_mask = False
        prof = lambda w: float((self.Pj[2, 2] * -w + self.Pj[2, 3]) / w)
        itens = [(w, 0, z) for z in pron for w in (z[1],)]
        for h in self.halos:
            x, y, s = self.ponto(*h[:3])
            if s:
                itens.append((float((np.array(h[:3]) - self.o) @ self.f) - .02, 1, (x, y, s, h)))
        itens.sort(key=lambda z: -z[0])
        self.poe(self.pp, tex=0, tinta=S("tinta"), **com)
        nd = lambda x, y: (x / self.w * 2 - 1, 1 - y / self.h * 2)
        for w, tipo, z in itens:
            if tipo == 0:
                j, w, a, uv, (X0, Y0, X1, Y1), loc, _ = z
                if not j:
                    self._desenha(z)
                g.blend_func = moderngl.ONE, moderngl.ONE_MINUS_SRC_ALPHA
                self.papeis_tex[j].use(0)
                self.poe(self.pp, ret=(*nd(X0, Y1), *nd(X1, Y0)), prof=prof(max(.061, w - a[9])), uv=uv, po=tuple(a[:3]), pr=tuple(self.r), pu=(0., 1., 0.), loc=loc, acende=a[8], silh=1.0 if self.impacto else 0.0)
                self.vq["pp"].render(moderngl.TRIANGLE_STRIP)
            else:
                x, y, s, h = z
                g.blend_func = moderngl.ONE, moderngl.ONE
                r = h[3] * s * self.e
                x, y = x * self.e, y * self.e
                self.poe(self.ph, ret=(*nd(x - r, y + r), *nd(x + r, y - r)), prof=prof(max(.061, w - .4)), cor=(*h[4], h[5]))
                self.vq["ph"].render(moderngl.TRIANGLE_STRIP)
        self.ms.depth_mask = True
        g.disable(moderngl.BLEND | moderngl.DEPTH_TEST)
        g.copy_framebuffer(self.f1, self.ms)
        # brilho e saida
        self.fb[0].use()
        self.t1.use(0)
        self.poe(self.pb, a=0, d=(1.6 / self.tb[0].width, 0), corte=.70, ret=(-1, -1, 1, 1), prof=0)
        self.vq["pb"].render(moderngl.TRIANGLE_STRIP)
        self.fb[1].use()
        self.tb[0].use(0)
        self.poe(self.pb, d=(0, 1.6 / self.tb[0].height), corte=0)
        self.vq["pb"].render(moderngl.TRIANGLE_STRIP)
        self.f2.use()
        self.t1.use(0)
        self.tb[1].use(1)
        self.poe(self.po, a=0, b=1, brilho=c["brilho"], grade=tuple(c["grade"]), ret=(-1, -1, 1, 1), prof=0)
        self.vq["po"].render(moderngl.TRIANGLE_STRIP)
        self.f2.read_into(self.fim, components=4)
        cv = self.sup.getCanvas()
        cv.resetMatrix()
        cv.scale(self.e, self.e)
        self.saida = cv
