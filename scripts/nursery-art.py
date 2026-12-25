"""The nursery drawing at the end of every page. Run `python3 scripts/nursery-art.py`, then copy the printed names into lib/art.ts.

Original work made for BetterDesk: the plants in Dana's sample order (lavender, boxwood, blue fescue) in rows, a service
lane, and one Japanese maple where it ends. Placement, curves and inks are chosen by hand; the seeded random part only
roughens strokes so no two plants match. The large leaves use the outline of the leaf in the opening photograph
(CC BY 2.0, credited on /terms#photos). No other source, font, tracing or paid tool is involved.
"""
import gzip, hashlib, math, pathlib, random
LEAF = {"fine":[[343,569],[358,563],[388,533],[398,531],[413,505],[429,500],[433,487],[446,483],[463,461],[492,435],[493,421],[508,410],[511,397],[520,390],[525,375],[535,366],[544,338],[544,280],[549,275],[558,275],[569,262],[560,258],[565,235],[605,248],[634,268],[671,309],[676,330],[687,344],[687,319],[674,300],[634,260],[603,240],[556,222],[554,154],[535,105],[509,75],[501,73],[477,54],[444,37],[421,31],[404,20],[361,6],[358,8],[367,21],[368,35],[375,50],[329,32],[300,27],[274,30],[237,28],[213,33],[172,34],[146,40],[105,37],[85,28],[51,19],[28,20],[26,27],[32,34],[77,53],[133,89],[147,103],[183,123],[202,125],[236,138],[250,140],[275,155],[298,160],[325,175],[355,182],[348,185],[320,184],[302,189],[269,188],[250,200],[241,210],[225,213],[214,226],[195,237],[193,251],[169,260],[155,276],[152,292],[137,301],[130,310],[128,318],[108,327],[92,340],[27,372],[25,379],[32,386],[51,388],[103,373],[123,373],[149,368],[183,371],[196,364],[207,371],[216,371],[239,362],[256,347],[303,340],[322,330],[347,330],[379,322],[427,294],[434,292],[405,318],[396,338],[396,353],[384,372],[383,399],[387,408],[381,432],[388,449],[384,461],[385,471],[366,526],[344,550],[338,567]],"mid":[[343,569],[398,531],[413,505],[429,500],[433,487],[446,483],[492,435],[535,366],[544,280],[569,262],[560,258],[565,235],[634,268],[671,309],[687,344],[687,319],[634,260],[556,222],[554,154],[535,105],[509,75],[444,37],[361,6],[375,50],[300,27],[146,40],[28,20],[32,34],[77,53],[183,123],[355,182],[269,188],[225,213],[195,237],[193,251],[169,260],[128,318],[27,372],[32,386],[149,368],[216,371],[256,347],[379,322],[434,292],[405,318],[384,372],[385,471],[366,526],[344,550]]}
R=random.Random(7)
SC=2
def f(v): return str(int(round(v*SC)))
def P(pts,close=True):
    q=[(int(round(x*SC)),int(round(y*SC))) for x,y in pts]; o=f'M{q[0][0]} {q[0][1]}l'; px,py=q[0]; first=True
    for x,y in q[1:]:
        dx,dy=x-px,y-py
        if dx==0 and dy==0: continue
        o+=('' if first or dx<0 else ' ')+f'{dx}'+('' if dy<0 else ' ')+f'{dy}'; px,py=x,y; first=False
    return o+('z' if close else '')
def Q(a,c,b):  # one curved stroke
    A=[int(round(v*SC)) for v in (*a,c[0]-a[0],c[1]-a[1],b[0]-a[0],b[1]-a[1])]
    return f'M{A[0]} {A[1]}q'+str(A[2])+''.join((' ' if v>=0 else '')+str(v) for v in A[3:])
def bez(p0,p1,p2,p3,n=24):
    o=[]
    for i in range(n+1):
        t=i/n;u=1-t
        o.append((u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0],u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1]))
    return o
def taper(line,w0,w1,rough=.0):
    L,Rr=[],[]
    n=len(line)
    for i,(x,y) in enumerate(line):
        a=line[max(0,i-1)];b=line[min(n-1,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];d=math.hypot(dx,dy) or 1
        w=(w0+(w1-w0)*(i/(n-1))**.8)/2*(1+R.uniform(-rough,rough))
        L.append((x-dy/d*w,y+dx/d*w));Rr.append((x+dy/d*w,y-dx/d*w))
    return L+Rr[::-1]
def palm(cx,cy,r,ang,squash=1.0,lobes=7,droop=0):
    """Face-on Japanese maple leaf: seven narrow pointed lobes, deep cuts."""
    A={7:[(-128,.42),(-84,.72),(-41,.93),(0,1.05),(41,.93),(84,.72),(128,.42)],5:[(-104,.55),(-52,.9),(0,1.05),(52,.9),(104,.55)]}[lobes]
    pts=[]
    for i,(a,l) in enumerate(A):
        a+=R.uniform(-5,5); l*=R.uniform(.9,1.08); w=13 if lobes==7 else 16
        if i==0: pts.append((a-34,.16))
        else: pts.append(((a+A[i-1][0])/2,.27))
        pts+= [(a-w*.82,l*.56),(a,l),(a+w*.82,l*.56)]
    pts.append((A[-1][0]+34,.16))
    o=[]
    for a,l in pts:
        t=math.radians(a); x,y=math.sin(t)*l*r*squash,-math.cos(t)*l*r
        g=math.radians(ang); o.append((cx+x*math.cos(g)-y*math.sin(g),cy+x*math.sin(g)+y*math.cos(g)))
    return o
def palm_s(cx,cy,r,ang,squash=1.0):
    pts=[]
    for a,l in ((-150,.2),(-108,.6),(-80,.3),(-52,.92),(-26,.34),(0,1.05),(26,.34),(52,.92),(80,.3),(108,.6),(150,.2)): pts.append((a+R.uniform(-5,5),l*R.uniform(.9,1.08)))
    o=[];g=math.radians(ang)
    for a,l in pts:
        t=math.radians(a);x,y=math.sin(t)*l*r*squash,-math.cos(t)*l*r
        o.append((cx+x*math.cos(g)-y*math.sin(g),cy+x*math.sin(g)+y*math.cos(g)))
    return o
def traced(cx,cy,w,ang,kind='mid',flip=False,ax=687,ay=332,pts=None):
    """The very leaf that crosses the edge of the opening photograph. Anchored where its stem ends."""
    k=w/664; g=math.radians(ang); o=[]
    for x,y in (pts or LEAF[kind]):
        x,y=(x-ax)*k,(y-ay)*k
        if flip: x=-x
        o.append((cx+x*math.cos(g)-y*math.sin(g),cy+x*math.sin(g)+y*math.cos(g)))
    return o

class Ink:
    """Collects paths by paint so each layer is a handful of elements."""
    def __init__(s): s.o=[]; s.cur=None
    def fill(s,c,d): s._put(('fill',c,None),d)
    def line(s,c,w,d): s._put(('line',c,round(w*4)/4 or .25),d)
    def _put(s,k,d):
        if s.cur==k: s.o[-1][1].append(d)
        else: s.o.append((k,[d])); s.cur=k
    def svg(s):
        out=[]
        for (t,c,w),d in s.o:
            out.append(f'<path fill="{c}" d="{"".join(d)}"/>' if t=='fill' else f'<path stroke="{c}" stroke-width="{w*SC:g}" d="{"".join(d)}"/>')
        return '<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+''.join(out)+'</g>'

INKS=dict(sky='#16112b',body='#16112b',body2='#1e1739',ink='#cbeafb',dim='#7f86ad',tip='#a98be8',lane='#2f2657',mid='#8a63d8',crown=['#7f0f1d','#c81420','#f0473c'],glint='#cbeafb',trunk='#cbeafb',trunkfill='#16112b',far='#2a2150',glow='#703dc6',vein='#ffd9d2')

class Scene:
    def __init__(s,W,H,hy,vx,bottom_x,maple_z,F,lane_w,pal,power=1.7,end=20):
        s.W,s.H,s.hy,s.vx,s.bx,s.mz,s.F,s.lw,s.c,s.pw,s.end=W,H,hy,vx,bottom_x,maple_z,F,lane_w,pal,power,end
        s.far,s.near=Ink(),Ink()
    def road(s,y):
        for i in range(1,len(s.curve)):
            (x0,y0),(x1,y1)=s.curve[i-1],s.curve[i]
            if y>=y1 or i==len(s.curve)-1: return x0+(x1-x0)*(y-y0)/((y1-y0) or 1) if i<len(s.curve)-1 or y>=y1 else x1+(s.vx-x1)*min(1,(y1-y)/max(1,y1-s.hy))
    def at(s,u,z): y=s.hy+(s.H-s.hy)/z; return s.road(y)+u/z, y
    # ----- plants. x,y is the middle of the pot's foot; w is the pot's rim width; lit=-1 light from left, 1 from right
    def pot(s,I,x,y,w,lit,detail):
        c=s.c;h=w*.8;r=w/2;b=w*.37;e=w*.07
        I.fill(c['body'],P([(x-r,y-h),(x-r,y-h+w*.13),(x-r*.93,y-h+w*.13),(x-b,y),(x+b,y),(x+r*.93,y-h+w*.13),(x+r,y-h+w*.13),(x+r,y-h)]))
        lw=max(.6,min(1.75,w*.028))
        if detail>0:
            I.line(c['ink'],lw,P([(x-r,y-h),(x-r,y-h+w*.13),(x-r*.93,y-h+w*.13),(x-b,y),(x+b,y),(x+r*.93,y-h+w*.13),(x+r,y-h+w*.13),(x+r,y-h)]))
            I.line(c['ink'],lw,f'M{f(x-r*.93)} {f(y-h+w*.13)}H{f(x+r*.93)}')
        if detail>1:
            n=5 if w>46 else 3
            for i in range(n):
                k=.86-i*(.62/n); x0=x+lit*r*.93*k; x1=x+lit*b*k; j=R.uniform(.02,.2)*h
                I.line(c['ink'],lw*(1-.12*i),f'M{f(x0)} {f(y-h+w*.19)}L{f(x1)} {f(y-j-h*.12*i)}')
        elif detail==0:
            I.line(c['dim'],max(.6,lw),f'M{f(x-r)} {f(y-h)}h{f(w)}')
    def lavender(s,x,y,w,lit,k,I=None):
        I=I or s.near;c=s.c;d=2 if w>30 else 1 if w>13 else 0; ty=y-w*.8
        n=15 if d==2 else 9 if d==1 else 5
        g=[(x-w*.55,ty+w*.05)]+[(x+w*.6*math.cos(math.radians(a)),ty-w*.45*math.sin(math.radians(a))*R.uniform(.85,1.1)) for a in range(170,5,-18)]+[(x+w*.55,ty+w*.05)]
        stems='';tips='';lt=''
        for i in range(n):
            a=(i/(n-1)-.5)*2; a+=R.uniform(-.09,.09); L=w*(1.32-.42*a*a)*R.uniform(.86,1.1)*k
            sx=x+a*w*.3; ex=x+a*w*.86; ey=ty-L; mx=x+a*w*.42; my=ty-L*.55
            stems+=Q((sx,ty),(mx,my),(ex,ey))
            if d:
                for j in range(4 if d==2 else 2):
                    q=j*.085*w if d==2 else j*.12*w; dx=a*.35*q
                    tt=f'M{f(ex-dx-w*.018*(j%2*2-1))} {f(ey+q)}l{f(a*.03*w)} {f(-w*.05)}'
                    if a*lit>.15 and d==2: lt+=tt
                    else: tips+=tt
            else: tips+=f'M{f(ex)} {f(ey)}v{f(w*.16)}'
        I.fill(c['body'],P(g))
        I.line(c['dim'] if d else c['dim'],max(.6,w*.018),stems)
        I.line(c['tip'],max(1,w*.085),tips)
        if lt: I.line(c['ink'],max(1,w*.07),lt)
        if d==2:
            t=''
            for i in range(16):
                a=math.radians(R.uniform(12,168)); q=R.uniform(.55,1); px=x+w*.55*q*math.cos(a); py=ty-w*.38*q*math.sin(a); t+=f'M{f(px)} {f(py)}l{f(math.cos(a)*w*.07)} {f(-w*.11)}'
            I.line(c['ink'],max(.75,w*.02),t)
        s.pot(I,x,y,w,lit,d)
    def boxwood(s,x,y,w,lit,k,I=None):
        I=I or s.near;c=s.c;d=2 if w>30 else 1 if w>13 else 0; ty=y-w*.8; r=w*.6*k; cy=ty-r*.72
        n=30 if d==2 else 16 if d==1 else 9; o=[]
        for i in range(n):
            a=2*math.pi*i/n; q=r*(1+.03*(1 if i%2 else -1)+R.uniform(-.03,.03)); o.append((x+q*math.cos(a)*1.04,cy+q*math.sin(a)*.93))
        I.fill(c['body'],P(o))
        rim=[p for p in o if (p[0]-x)*lit*.75-(p[1]-cy)*.66>-.12*r]
        if d==0:
            arc=[(x+r*1.02*math.cos(math.radians(a)),cy-r*.92*math.sin(math.radians(a))*R.uniform(.93,1.06)) for a in range(200,-21,-20)]
            I.line(c['dim'],max(.6,w*.08),P(arc,False)); s.pot(I,x,y,w,lit,d); return
        t=''; step=w*(.088 if d==2 else .15); yy=cy-r*.9; j=0
        while yy<cy+r*.86:
            xx=x-r+(j%2)*step*.5
            while xx<x+r:
                px,py=(xx-x)/(r*1.02),(yy-cy)/(r*.92); q=px*px+py*py
                shade=px*lit*.78-py*.6
                if q<.95 and shade>R.uniform(-.28,.42):
                    l=step*(.42+.4*max(0,shade))*R.uniform(.8,1.2); g=math.atan2(py-.35,px)+R.uniform(-.6,.6); X,Y=xx+R.uniform(-.2,.2)*step,yy+R.uniform(-.2,.2)*step
                    t+=f'M{f(X)} {f(Y)}l{f(l*math.cos(g))} {f(l*math.sin(g))}'
                xx+=step
            yy+=step*.82; j+=1
        t2=''
        for _ in range(26 if d==2 else 8):
            a=R.uniform(0,2*math.pi); q=r*math.sqrt(R.random())*.9; px,py=q*math.cos(a),q*math.sin(a)*.92
            if px*lit*.78-py*.6>r*.12: continue
            l=w*R.uniform(.05,.075); g=math.atan2(py-.3*r,px)+R.uniform(-.6,.6); t2+=f'M{f(x+px)} {f(cy+py)}l{f(l*math.cos(g))} {f(l*math.sin(g))}'
        I.line(c['dim'],max(.7,w*.026),t2)
        I.line(c['ink'],max(.8,w*(.032 if d==2 else .05)),t)
        e=''
        for i in range(n):   # edge leaves, broken so the plant never closes into a ball
            if R.random()<.22: continue
            p,q=o[i],o[(i+1)%n]; m=((p[0]+q[0])/2+(p[0]-x)*.07,(p[1]+q[1])/2+(p[1]-cy)*.07); e+=Q(p,m,q)
        I.line(c['dim'],max(.6,w*.018),e)
        s.pot(I,x,y,w,lit,d)
    def fescue(s,x,y,w,lit,k,I=None):
        I=I or s.near;c=s.c;d=2 if w>30 else 1 if w>13 else 0; ty=y-w*.8
        n=30 if d==2 else 14 if d==1 else 7
        base=[(x-w*.62,ty-w*.12)]+[(x+w*.66*math.cos(math.radians(a)),ty-w*.62*math.sin(math.radians(a))) for a in range(160,15,-20)]+[(x+w*.62,ty-w*.12),(x+w*.3,ty+w*.06),(x-w*.3,ty+w*.06)]
        I.fill(c['body'],P(base)); a1='';a2=''
        for i in range(n):
            a=(i+.5)/n*2-1; a=math.copysign(abs(a)**.9,a)+R.uniform(-.05,.05); L=w*R.uniform(.72,1.02)*k
            ex=x+a*w*.98; ey=ty-L*(1-.72*a*a)+abs(a)**3*w*.16; mx=x+a*w*.36; my=ty-L*(1.02-.25*a*a)
            seg=Q((x+a*w*.2,ty),(mx,my),(ex,ey))
            if a*lit>-.25 or i%3==0: a1+=seg
            else: a2+=seg
        if a2: I.line(c['dim'],max(.6,w*.022),a2)
        I.line(c['ink'],max(.6,w*(.026 if d else .04)),a1)
        s.pot(I,x,y,w,lit,d)
    def sapling(s,x,y,w,lit,h,I=None,spread=1.0):
        """A young tree on a cane, for the outer corners."""
        I=I or s.near;c=s.c; ty=y-w*.8; top=ty-h
        I.line(c['dim'],max(1,w*.035),f'M{f(x-w*.12)} {f(ty)}L{f(x-w*.07)} {f(top+h*.18)}')
        tr=bez((x+w*.03,ty),(x+w*.1,ty-h*.3),(x-w*.06,ty-h*.62),(x+w*.02,top+h*.1),14)
        I.fill(c['ink'],P(taper(tr,w*.085,w*.03)))
        br='';lv=[]
        for tt,sd,L0,up in ((.26,-1,.62,.8),(.34,1,.95,.5),(.41,-1,1.12,.62),(.5,1,.55,1.05),(.55,-1,.74,.42),(.63,1,.98,.72),(.7,-1,.6,.95),(.78,1,.5,.9),(.84,-1,.42,.8),(.9,1,.3,1.0)):
            tt+=R.uniform(-.03,.03); px,py=tr[min(14,int(tt*14))]; L=w*L0*R.uniform(.85,1.15)*spread
            ex,ey=px+sd*L,py-L*up; mx,my=px+sd*L*.6,py-L*up*.22; br+=Q((px,py),(mx,my),(ex,ey))
            for j in range(int(4+7*L0)):
                q=R.uniform(.3,1.06); u=1-q; lx=u*u*px+2*u*q*mx+q*q*ex+R.uniform(-.13,.13)*w; ly=u*u*py+2*u*q*my+q*q*ey+R.uniform(-.17,.1)*w; lv.append((lx,ly,sd))
        for j in range(9): lv.append((tr[-1][0]+R.uniform(-.2,.2)*w,top+h*R.uniform(-.02,.13),1 if j%2 else -1))
        I.line(c['ink'],max(.8,w*.022),br); a='';b=''
        for lx,ly,sd in lv:
            l=w*R.uniform(.14,.2);g=math.radians(R.uniform(15,70))*1; dx,dy=sd*l*math.cos(g),l*math.sin(g)*R.choice((1,1,-.4))
            nx,ny=-dy*.34,dx*.34
            leaf=f'M{f(lx)} {f(ly)}Q{f(lx+dx*.5+nx)} {f(ly+dy*.5+ny)} {f(lx+dx)} {f(ly+dy)}Q{f(lx+dx*.5-nx)} {f(ly+dy*.5-ny)} {f(lx)} {f(ly)}z'
            if (lx-x)*lit>-.12*w and R.random()<.72: a+=leaf
            else: b+=leaf
        I.fill(c['mid'],b); I.fill(c['ink'],a)
        s.pot(I,x,y,w,lit,2)
    # ----- ground
    def lane(s):
        c=s.c;I=s.near;L,Rr=[],[]
        for i in range(61):
            z=.94+(s.mz-.94)*(i/60)**1.25; a=s.at(-s.lw,z);b=s.at(s.lw,z); L.append(a);Rr.append(b)
        I.fill(c['lane'],P(L+Rr[::-1]))
        # Packed gravel in the last light: cuts across the lane, broken by two wheel tracks that follow the bend.
        k=s.W/1600; y=s.H-1; end=s.at(0,s.mz)[1]
        while y>end+1:
            z=(s.H-s.hy)/(y-s.hy); far=(z-1)/(s.mz-1); step=(7.4-4.4*far)*max(k,.45); w=step*(.3+.34*far); d=''
            for u0,u1 in ((-.97,-.53),(-.31,.31),(.53,.97)):
                u=u0+R.uniform(0,.05)
                while u<u1:
                    v=min(u1-R.uniform(0,.04),u+R.uniform(.1,.42)*(1+far)); x0,x1=s.road(y)+u*s.lw/z,s.road(y)+v*s.lw/z
                    if x1-x0>1.2: d+=P([(x0,y),(x0+(x1-x0)*.3,y-w/2),(x1,y-R.uniform(-.3,.3)*k),(x0+(x1-x0)*.6,y+w/2)])
                    u=v+R.uniform(.02,.09)
            I.fill(c['ink'] if far>.3 or R.random()<.62 else c['dim'],d); y-=step
        for e in (L,Rr): I.fill(c['ink'],P(taper(e,2.6*k+.5,1.1*k+.4,.25)))
    def soil(s):
        c=s.c;I=s.near;g=''
        for i in range(260):
            z=1+5*R.random()**1.5; u=R.choice((-1,1))*(s.lw*1.12+R.random()*1500); x,y=s.at(u,z)
            if -20<x<s.W+20: g+=f'M{f(x)} {f(y)}h{f(R.uniform(10,46)/z)}'
        I.line(c['dim'],1,g)

def sky(s,x0,top,step,c0,c1,spread,peak):
    """Last light: fine horizontal cuts that thicken toward the glow behind the tree and thin out to nothing."""
    I=s.far; n=int((s.hy-top)/step)
    for i in range(n):
        y=s.hy-step*(i+.5); near=1-i/n; sp=spread*(.42+.58*near);
        x=x0-sp*2.0*R.uniform(.82,1.05); end=x0+sp*2.0*R.uniform(.82,1.05)
        while x<end:
            seg=R.uniform(140,460)*s.W/1600; x1=min(end,x+seg); m=max(4,int((x1-x)/38)); T,B=[],[]
            for j in range(m+1):
                xx=x+(x1-x)*j/m; g=math.exp(-((xx-x0)/sp)**2); w=step*(.05+peak*near**1.1*g); w*=math.sin(math.pi*min(1,max(.04,j/m*1.0)))**.22
                yy=y+math.sin(xx/170+i*.9)*step*.16; T.append((xx,yy-w/2));B.append((xx,yy+w/2))
            I.fill(c0 if near>.62 else c1,P(T+B[::-1])); x=x1+R.uniform(3,13)
def horizon(s,k):
    c=s.c;I=s.far;hy=s.hy
    def mass(x0,x1,h,seed):
        r=random.Random(seed);n=int((x1-x0)/(9*k));p=[(x0,hy+3)]
        for i in range(n+1):
            t=i/n;p.append((x0+(x1-x0)*t,hy-h*(math.sin(math.pi*t)**.6)*(.72+.28*math.sin(t*9+seed))-r.uniform(0,3.4*k)))
        I.fill(c['far'],P(p+[(x1,hy+3)]))
    for m in s.masses: mass(*m)
    # glasshouses: joined bays, one still lit
    for gx,n,w,wall,rise,lit in s.houses:
        for i in range(n):
            x=gx+i*w; a=[(x,hy+2),(x,hy-wall),(x+w/2,hy-wall-rise),(x+w,hy-wall),(x+w,hy+2)]
            I.fill(c['ink'] if i==lit else c['body2'],P(a))
        o='';b=''
        for i in range(n):
            x=gx+i*w; o+=P([(x,hy+2),(x,hy-wall),(x+w/2,hy-wall-rise),(x+w,hy-wall),(x+w,hy+2)],False)+f'M{f(x)} {f(hy-wall)}h{f(w)}'
            for q in (.25,.5,.75):
                yy=hy-wall-rise*(1-abs(q-.5)*2); col=f'M{f(x+w*q)} {f(hy+1)}V{f(yy)}'
                if i==lit: b+=col
                else: o+=col
        I.line(c['dim'],.9*k,o); I.line(c['body'],.9*k,b)
    I.line(c['ink'],1.1*k,f'M{f(-5)} {f(hy+2.5)}H{f(s.W+5)}')
def maple(s,x,y,k,pads,limbs,reach=None,leaf=1.0,density=1.0):
    c=s.c;I=s.near;T=lambda p:(x+p[0]*k,y+p[1]*k)
    back,mid,hi=[],[],[]
    def pad(px,py,rx,ry,tone):
        area=rx*ry; n=int(area/19*density/leaf**2)
        for i in range(n):
            a=R.uniform(0,2*math.pi); q=math.sqrt(R.random()); lx=px+rx*q*math.cos(a); ly=py+ry*q*math.sin(a)
            if ly-py>ry*.35: ly+=R.uniform(0,6)*leaf
            ang=180+(lx-px)/rx*-52+R.uniform(-34,34); r=R.uniform(7.4,12.4)*leaf
            up=(py-ly)/ry; lum=up*.55+(lx/170)*.0+R.uniform(-.5,.5)
            p=palm(*T((lx,ly)),r*k,ang,R.uniform(.7,1),7) if (lum>.4 or q>.8) and r*k>9 else palm_s(*T((lx,ly)),r*k,ang,R.uniform(.66,1))
            (back if lum<-.12 else mid if lum<.52 else hi).append((ly,p))
    shadow=''
    for px,py,rx,ry in pads:
        n=22;o=[]
        for i in range(n):
            a=2*math.pi*i/n;q=.8*(1+(.11 if i%2 else -.09)+R.uniform(-.05,.05)); o.append(T((px+rx*q*math.cos(a),py+ry*q*math.sin(a))))
        shadow+=P(o); pad(px,py,rx,ry,0)
    # every smaller branch starts inside the limb it grows from
    main=[q for w0,w1,pts in limbs[:6] for q in bez(*pts,n=60)]
    limbs=[(w0,w1,pts if i<6 or i>10 else [min(main,key=lambda q:math.dist(q,pts[0])),*pts[1:]]) for i,(w0,w1,pts) in enumerate(limbs)]
    def wood(col,extra):
        d=''
        for w0,w1,pts in limbs: d+=P(taper(bez(*[T(p) for p in pts],n=16),(w0+extra)*k,(w1+extra)*k,.05))
        I.fill(col,d)
    # its shadow on the gravel, so the trunk stands on something
    n=40; I.fill(c['trunkfill'],P([(x+k*(66+R.uniform(-5,5))*math.cos(2*math.pi*i/n)-k*4,y+k*8+k*(13+R.uniform(-1.4,1.4))*math.sin(2*math.pi*i/n)) for i in range(n)]))
    tips=[]
    for w0,w1,pts in limbs[1:11]:
        ex,ey=pts[-1]
        for _ in range(7):
            lx,ly=ex+R.gauss(0,11),ey+R.gauss(0,6); tips.append(((palm if R.random()<.5 else palm_s)(*T((lx,ly)),R.uniform(8,12.5)*leaf*k,180+(lx/170)*-46+R.uniform(-34,34),R.uniform(.7,1)),R.random()<.42))
    I.fill(c['crown'][0],shadow+''.join(P(p) for _,p in back))
    wood(c['trunkfill'],3.4); wood(c['trunk'],0)
    # shade side of the wood, cut as short strokes
    d=''
    for w0,w1,pts in limbs[1:6]:
        b=bez(*[T(p) for p in pts],n=22)
        for i in range(2,17,2):
            w=(w0+(w1-w0)*i/22)*k
            if w>3.2: d+=f'M{f(b[i][0]-w*.46)} {f(b[i][1]+w*.1)}l{f(w*.42)} {f(w*.16)}'
    I.line(c['trunkfill'],1.1,d)
    I.fill(c['crown'][1],''.join(P(p) for _,p in mid)+''.join(P(p) for p,h in tips if not h)); I.fill(c['crown'][2],''.join(P(p) for _,p in hi)+''.join(P(p) for p,h in tips if h))
    if reach:
        w0,w1,pts,lw,ang=reach; pts=[min(main,key=lambda q:math.dist(q,pts[0])),*pts[1:]]; b=bez(*[T(p) for p in pts],n=18)
        I.fill(c['trunk'],P(taper(b,w0*k,w1*k)))
        I.fill(c['crown'][2],P(traced(b[-1][0],b[-1][1],lw*k,ang,'mid',ax=610,ay=290)))
    # a few leaves already down on the gravel
    fall=''
    for i in range(16): fall+=P(palm(x+R.gauss(0,56)*k,y+R.uniform(0,20)*k,R.uniform(3.6,5.6)*k*leaf,R.uniform(0,360),.8,5))
    I.fill(c['crown'][1],fall)
LIMBS=[(23,11,[(0,6),(-5,-6),(6,-15),(1,-30)]),
 (11.5,2,[(-1,-10),(-40,-44),(-92,-30),(-166,-56)]),(10,2,[(0,-20),(-20,-72),(-62,-78),(-104,-120)]),(9.5,1.8,[(2,-24),(27,-76),(-18,-112),(10,-164)]),
 (9.5,2,[(3,-18),(34,-64),(64,-90),(106,-126)]),(11,2,[(3,-9),(46,-30),(98,-60),(172,-54)]),
 (5,1,[(-44,-36),(-74,-48),(-104,-66),(-140,-98)]),(4.4,1,[(-26,-64),(-42,-92),(-40,-124),(-54,-156)]),(4.4,1,[(26,-56),(44,-92),(46,-126),(66,-154)]),(4.8,1,[(62,-44),(96,-58),(122,-74),(152,-98)]),(3.4,1,[(7,-92),(-6,-114),(-22,-124),(-28,-142)]),
 (8,1.4,[(-4,2),(-16,2),(-26,7),(-42,9)]),(7,1.4,[(5,2),(16,3),(26,6),(38,10)])]
PADS=[(10,-180,46,15),(-42,-166,50,17),(62,-162,48,16),(-92,-142,52,18),(112,-136,52,18),(6,-152,50,12),(-142,-108,50,18),(158,-102,48,18),(-74,-116,38,10),(78,-112,40,11),(-182,-70,42,18),(196,-64,38,18),(-126,-76,32,9),(140,-72,30,9),(-204,-40,24,13),(212,-36,20,12),(-30,-92,26,8),(26,-140,30,9)]
TIPS=[(28,22),(28,380),(342,568),(364,12)]
def bough(s,c4,leaves,w):
    """The opening leaf again, close to the eye and cut off by the page."""
    I=s.near;pal=s.c; br=bez(*c4,20); I.fill(pal['body'],P(taper(br,w*2.4,w*1.1))); I.fill(pal['ink'],P(taper(br,w,w*.32)))
    for q,wd,an,col in leaves:
        X,Y=br[q]; big=traced(X,Y,wd,an,'fine'); cxx=sum(p[0] for p in big)/len(big); cyy=sum(p[1] for p in big)/len(big)
        I.line(pal['body'],wd*.03,P(big)); I.fill(pal['crown'][col],P(big)); v='';fine=''
        bx,by=548,238
        for tx,ty in TIPS:
            mx,my=(bx+tx)/2+(18 if ty<200 else -10),(by+ty)/2+(-16 if tx<100 else 6)
            rib=bez((bx,by),(mx,my),(mx,my),(bx+(tx-bx)*.93,by+(ty-by)*.93),12)
            v+=P(taper(traced(X,Y,wd,an,pts=rib),wd*.02,wd*.004))
            for j in range(2,11,1):
                px,py=rib[j]; dx,dy=rib[j+1][0]-px,rib[j+1][1]-py; d=math.hypot(dx,dy) or 1
                for sd in (-1,1):
                    L=(46 if ty>300 or tx<100 else 26)*(1-abs(j-5)/8); e=traced(X,Y,wd,an,pts=[(px,py),(px+dx/d*L*.8-sd*dy/d*L*.62,py+dy/d*L*.8+sd*dx/d*L*.62)])
                    fine+=P(e,False)
        I.fill(pal['vein'],v); I.line(pal['vein'],max(.5,wd*.0055),fine)
def wide(pal):
    R.seed(11); s=Scene(1600,440,206,900,430,3.75,234,166,pal); s.curve=bez((424,442),(520,366),(826,372),(930,266),40)
    s.masses=[(980,1330,26,3),(1300,1640,17,8),(-40,150,20,5)]; s.houses=[(196,5,62,17,17,3)]
    sky(s,950,30,8.6,pal['ink'],pal['glow'],350,.5); horizon(s,1); s.soil();
    items=[]
    def row(u,kind,w,z0,z1,dz,skip=()):
        z=z0;i=0
        while z<z1:
            if i not in skip: items.append((z*(1+R.uniform(-.008,.008)),u+R.uniform(-6,6),kind,w*.74*R.uniform(.92,1.07),R.uniform(.88,1.12)))
            z+=dz*(1+.18*(z-1)); i+=1
    row(-236,'lav',66,.98,5.2,.17,(5,)); row(-344,'box',92,1.0,5.4,.23,(3,)); row(-460,'lav',70,1.06,5.6,.2); row(-586,'box',96,1.2,5.8,.27); row(-720,'fes',70,1.4,6,.25);row(-850,'lav',74,1.7,6,.3)
    row(244,'fes',70,.97,5.2,.17,(1,4,5)); row(350,'fes',74,1.02,5.4,.19,(6,)); row(470,'lav',68,.99,5.5,.2); row(590,'lav',72,1.04,5.7,.21,(2,)); row(724,'box',92,1.0,5.8,.25); row(866,'box',94,1.08,6,.26); row(1010,'fes',74,1.0,6,.25); row(1140,'lav',74,1.1,6,.27); row(1290,'box',94,1.2,6,.3)
    done=False
    mx,my=s.at(0,s.mz)
    s.lane()
    for z,u,k,w,v in sorted(items,reverse=True):
        if not done and z<s.mz-.12: maple(s,mx+6,my+2,1.0,PADS,LIMBS,(3,1.2,[(-158,-49),(-196,-62),(-216,-74),(-232,-62)],27,-26)); done=True
        x,y=s.at(u,z); ww=w/z
        if x<-60 or x>1660 or y>470: continue
        {'lav':s.lavender,'box':s.boxwood,'fes':s.fescue}[k](x,y,ww,1 if x<mx else -1,v)
    # corners: young trees on canes and a branch of the same maple, cropped by the page
    s.sapling(58,452,96,1,250,spread=1.05); s.sapling(176,440,66,1,150,spread=.9)
    bough(s,[(1660,196),(1592,214),(1548,262),(1466,300)],[(20,112,-30,1),(13,96,24,2),(9,104,-72,1)],7)
    return s
def narrow(pal):
    R.seed(5); s=Scene(390,235,96,226,112,3.1,139,47,pal); s.curve=bez((108,236),(134,186),(212,190),(236,141),40)
    s.masses=[(250,400,12,3),(-20,70,9,5)]; s.houses=[(8,4,22,7.5,7.5,1)]
    sky(s,240,10,5.2,pal['ink'],pal['glow'],104,.5); horizon(s,.62)
    items=[]
    def row(u,kind,w,z0,z1,dz,skip=()):
        z=z0;i=0
        while z<z1:
            if i not in skip: items.append((z*(1+R.uniform(-.008,.008)),u+R.uniform(-2,2),kind,w*R.uniform(.93,1.06),R.uniform(.9,1.1)))
            z+=dz*(1+.18*(z-1)); i+=1
    row(-72,'lav',32,1.0,3.2,.27); row(-116,'box',42,1.12,3.4,.34); row(-166,'fes',33,1.5,3.6,.36); row(-222,'lav',34,1.9,3.8,.42)
    row(82,'fes',32,.99,2.9,.28,(1,2)); row(124,'lav',33,1.02,3.1,.3,(1,)); row(166,'fes',34,1.0,3.3,.32); row(218,'box',43,1.1,3.5,.36); row(276,'lav',34,1.05,3.6,.4); row(330,'box',42,1.3,3.8,.42)
    mx,my=s.at(0,s.mz); s.lane(); done=False
    for z,u,k,w,v in sorted(items,reverse=True):
        if not done and z<s.mz-.1: maple(s,mx+3,my+1,.56,PADS,LIMBS,(3,1.2,[(-158,-54),(-184,-60),(-196,-70),(-206,-60)],34,-26),leaf=1.5,density=1.15); done=True
        x,y=s.at(u,z)
        if x<-24 or x>414 or y>252: continue
        {'lav':s.lavender,'box':s.boxwood,'fes':s.fescue}[k](x,y,w/z,1 if x<mx else -1,v)
    s.sapling(20,240,38,1,96,spread=1.0)
    bough(s,[(404,120),(388,126),(376,140),(358,150)],[(20,46,-34,1),(9,38,20,2)],2.8)
    return s
def doc(s,I): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s.W*2} {s.H*2}" width="{s.W}" height="{s.H}">{I.svg()}</svg>'
if __name__=='__main__':
    out=pathlib.Path(__file__).resolve().parents[1]/'public'/'art'; out.mkdir(parents=True,exist_ok=True)
    for old in out.glob('nursery-*.svg'): old.unlink()
    for size,fn in (('wide',wide),('phone',narrow)):
        s=fn(INKS)
        for layer,I in (('far',s.far),('near',s.near)):
            d=doc(s,I).encode(); name=f'nursery-{size}-{layer}.{hashlib.sha256(d).hexdigest()[:8]}.svg'; (out/name).write_bytes(d)
            print(name,len(d)//1024,'KB,',len(gzip.compress(d,9))//1024,'KB compressed')
