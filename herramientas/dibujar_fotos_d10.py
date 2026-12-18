# Dibuja las fotos de las 30 prendas de prueba del Día 10 (dibujos propios, sin derechos de terceros).
# Uso: python3 herramientas/dibujar_fotos_d10.py prendas.json fotos
import sys, math, random
from PIL import Image, ImageDraw, ImageFilter
S = 2  # sobremuestreo para bordes suaves
COL = {"Blanco": (240,240,236), "Marfil": (238,230,205), "Rosa": (236,160,180), "Negro": (45,45,50),
 "Gris": (140,142,148), "Verde": (90,150,100), "Azul": (60,100,170), "Coral": (240,120,100),
 "Beige": (215,195,160), "Celeste": (140,185,225), "Lila": (185,160,215), "Bordó": (120,30,45),
 "Crema": (240,228,200), "Azul marino": (35,50,95), "Marrón": (120,75,45), "Turquesa": (40,190,190),
 "Camel": (195,145,90), "Multicolor": (230,90,90), "Surtido": (90,140,200)}
def osc(c, f=0.75): return tuple(int(v*f) for v in c)
def P(pts):
    if len(pts) == 4 and not isinstance(pts[0], (tuple, list)): pts = [(pts[0], pts[1]), (pts[2], pts[3])]
    return [(x*S, y*S) for x, y in pts]
class Lienzo:
    def __init__(s):
        s.im = Image.new("RGB", (500*S, 500*S), (246,244,240))
        g = Image.new("L", (500*S, 500*S), 0); gd = ImageDraw.Draw(g)
        gd.ellipse(P([(60,40),(440,420)]), fill=255); g = g.filter(ImageFilter.GaussianBlur(80*S))
        s.im.paste((255,255,255), mask=g)
        sh = Image.new("L", (500*S, 500*S), 0); sd = ImageDraw.Draw(sh)
        sd.ellipse(P([(120,425),(380,450)]), fill=90); sh = sh.filter(ImageFilter.GaussianBlur(8*S))
        s.im.paste((200,198,194), mask=sh)
        s.d = ImageDraw.Draw(s.im)
    def poly(s, pts, c, borde=True):
        s.d.polygon(P(pts), fill=c, outline=osc(c,0.6) if borde else None, width=2*S)
    def elip(s, box, c, borde=True):
        s.d.ellipse(P(tuple(box)), fill=c, outline=osc(c,0.6) if borde else None, width=2*S)
    def rect(s, box, c, r=0, borde=True):
        s.d.rounded_rectangle(P(box), radius=r*S, fill=c, outline=osc(c,0.6) if borde else None, width=2*S)
    def costura(s, pts, c):
        c2 = tuple(min(255, v+70) for v in c) if sum(c) < 400 else osc(c, 0.7)
        for (x1,y1),(x2,y2) in zip(pts, pts[1:]):
            L = math.hypot(x2-x1, y2-y1); n = int(L/8)
            for i in range(0, n, 2):
                a, b = i/n, min(1,(i+1)/n)
                s.d.line(P([(x1+(x2-x1)*a, y1+(y2-y1)*a), (x1+(x2-x1)*b, y1+(y2-y1)*b)]), fill=c2, width=S*2)
    def lunares(s, box, c, rnd, tipo="lunar"):
        x1,y1,x2,y2 = box
        for _ in range(26):
            x, y = rnd.uniform(x1,x2), rnd.uniform(y1,y2)
            if tipo == "flor":
                for k in range(5):
                    a = k*2*math.pi/5; s.elip((x+7*math.cos(a)-5, y+7*math.sin(a)-5, x+7*math.cos(a)+5, y+7*math.sin(a)+5), c, False)
                s.elip((x-4,y-4,x+4,y+4), (250,220,90), False)
            else:
                s.elip((x-6,y-6,x+6,y+6), c, False)
    def fin(s, ruta):
        s.im.resize((500,500), Image.LANCZOS).save(ruta, "JPEG", quality=85)

def remera(L, c, manga="corta", cuello="redondo", abajo=400):
    if manga == "larga":
        L.poly([(150,100),(110,120),(60,330),(100,340),(150,190)], c); L.poly([(350,100),(390,120),(440,330),(400,340),(350,190)], c)
    elif manga == "corta":
        L.poly([(160,95),(90,150),(120,200),(165,175)], c); L.poly([(340,95),(410,150),(380,200),(335,175)], c)
    if manga == "ninguna":
        L.poly([(195,95),(175,150),(170,abajo),(330,abajo),(325,150),(305,95),(285,95),(250,145),(215,95)], c)
    else:
        L.poly([(160,95),(215,80),(285,80),(340,95),(340,abajo),(160,abajo)], c)
    if cuello == "redondo" and manga != "ninguna": L.elip((215,68,285,112), (246,244,240)); L.costura([(212,92),(250,118),(288,92)], c)
    if cuello == "v": L.poly([(225,82),(250,140),(275,82)], (246,244,240))
    L.costura([(170,abajo-15),(330,abajo-15)], c)

def vestido(L, c, largo=420):
    L.poly([(190,80),(215,80),(250,110),(285,80),(310,80),(318,200),(300,230),(200,230),(182,200)], c)
    L.poly([(200,225),(300,225),(370 + (largo-400)//2, largo),(130 - (largo-400)//2, largo)], c)
    L.costura([(200,228),(300,228)], c)

def dibujar(n, cat, color, ruta, semilla):
    rnd = random.Random(semilla); c = COL[color]; L = Lienzo(); nl = n.lower()
    if "musculosa" in nl: remera(L, c, "ninguna", abajo=360)
    elif "pijama" in nl:
        remera(L, c, abajo=270); L.poly([(170,290),(330,290),(345,420),(258,420),(250,340),(242,420),(155,420)], osc(c,0.9))
        for y in (140,180,220): L.elip((244,y,256,y+12), (250,250,250))
    elif "corpiño" in nl:
        L.elip((140,170,250,290), c); L.elip((250,170,360,290), c); L.rect((130,250,370,300), c, 10)
        L.poly([(170,175),(185,90),(195,90),(200,180)], c); L.poly([(330,175),(315,90),(305,90),(300,180)], c)
    elif cat == "Blusa":
        remera(L, c, "larga" if "seda" in nl else "corta", "v")
        if "campesina" in nl: L.lunares((170,160,330,380), (255,255,255), rnd, "flor")
        for y in (170,230,290,350): L.elip((245,y,255,y+10), osc(c,0.8))
    elif cat == "Remera":
        remera(L, c)
        if "estampada" in nl: L.elip((205,180,295,270), (240,200,60)); L.elip((225,200,275,250), (230,90,90))
        if "oversize" in nl: L.costura([(150,200),(150,390)], c)
    elif cat == "Abrigo":
        remera(L, c, "larga", "none")
        L.poly([(215,80),(250,130),(285,80),(270,70),(230,70)], osc(c,0.85))
        if "buzo" in nl: L.rect((195,280,305,350), osc(c,0.9), 12); L.elip((210,40,290,110), osc(c,0.85))
        else:
            L.d.line(P([(250,130),(250,400)]), fill=osc(c,0.5), width=3*S)
            for y in (170,230,290,350): L.elip((256,y,268,y+12), osc(c,0.6))
    elif cat == "Vestido":
        vestido(L, c, 300 if "corto" in nl else (440 if "largo" in nl else 400))
        if "floreado" in nl: L.lunares((160,240,340,390), (250,250,250), rnd, "flor")
    elif cat == "Pollera":
        L.rect((165,90,335,125), c, 6); L.poly([(165,125),(335,125),(390,390),(110,390)], c)
        if "plisada" in nl:
            for x in range(-120, 141, 30): L.d.line(P([(250+x*0.6,128),(250+x,388)]), fill=osc(c,0.8), width=2*S)
        else: L.costura([(250,128),(250,388)], c); L.costura([(115,375),(385,375)], c)
    elif cat == "Short":
        L.rect((150,90,350,130), c, 4); L.poly([(150,130),(350,130),(370,330),(265,340),(250,210),(235,340),(130,330)], c)
        L.costura([(160,100),(340,100)], c); L.elip((243,100,257,114), (210,210,215))
    elif cat == "Calza":
        L.rect((175,60,325,95), osc(c,0.85), 6); L.poly([(175,95),(325,95),(305,420),(262,420),(250,190),(238,420),(195,420)], c)
    elif cat == "Medias":
        largo = 330 if "larga" in nl else 230
        cols = [(90,140,200),(230,120,140),(120,180,110)] if color == "Surtido" else [c, c]
        for i, cc in enumerate(cols):
            x = 150 + i*(200//(len(cols)-1)) - 40
            L.rect((x,100,x+70,100+largo), cc, 18); L.rect((x,100+largo-70,x+125,100+largo), cc, 30)
            L.rect((x,100,x+70,125), osc(cc,0.85), 6)
    elif cat == "Ropa interior":
        L.poly([(130,160),(370,160),(340,230),(275,310),(225,310),(160,230)], c)
        if "encaje" in nl:
            for x in range(140, 361, 22): L.elip((x-9,150,x+9,170), osc(c,1.0) if sum(c)>300 else (80,80,90), False)
        L.costura([(135,170),(365,170)], c)
    elif cat == "Higiene":
        L.rect((185,80,315,420), c, 65); L.rect((205,110,295,390), (225,235,250), 45, False)
        if "nocturno" in nl: L.rect((185,80,315,420), c, 65); L.rect((200,100,300,400), (215,205,240), 50, False)
        L.poly([(185,210),(110,230),(110,270),(185,290)], c); L.poly([(315,210),(390,230),(390,270),(315,290)], c)
    elif cat == "Malla":
        L.poly([(150,190),(240,190),(200,110)], c); L.poly([(260,190),(350,190),(300,110)], c)
        L.d.line(P([(150,190),(130,200)]), fill=osc(c,0.6), width=3*S); L.d.line(P([(350,190),(370,200)]), fill=osc(c,0.6), width=3*S)
        L.poly([(160,260),(340,260),(300,310),(270,350),(230,350),(200,310)], c)
    elif "cinto" in nl:
        L.rect((60,215,440,265), c, 10); L.rect((300,205,360,275), (200,200,205), 6); L.rect((315,218,345,262), (246,244,240), 3)
        for x in (140,180,220,260): L.elip((x-5,235,x+5,245), osc(c,0.6))
        L.costura([(70,222),(295,222)], c); L.costura([(70,258),(295,258)], c)
    elif "pañuelo" in nl:
        L.poly([(250,80),(420,250),(250,420),(80,250)], c)
        for cc in [(90,140,200),(250,200,70),(120,180,110)]: L.lunares((160,170,340,330), cc, rnd)
    elif "gorra" in nl:
        L.d.pieslice(P((140,130,360,350)), 180, 360, fill=c, outline=osc(c,0.6), width=2*S)
        L.poly([(300,240),(430,250),(420,265),(300,262)], osc(c,0.8)); L.elip((240,122,260,142), osc(c,0.7))
        L.costura([(250,135),(250,238)], c)
    elif "cartera" in nl:
        L.d.arc(P((180,90,320,250)), 180, 360, fill=osc(c,0.7), width=10*S)
        L.rect((130,170,370,380), c, 18); L.poly([(130,170),(370,170),(370,250),(250,280),(130,250)], osc(c,0.9))
        L.elip((240,262,260,282), (210,190,120))
    else:
        L.rect((150,100,350,400), c, 20)
    L.fin(ruta)

if __name__ == "__main__":
    import json
    for f in json.load(open(sys.argv[1])):
        dibujar(f["nombre"], f["categoria"], f["color"], f"{sys.argv[2]}/{f['id']}.jpg", f["sku"])
