# Gera as ilustrações SVG da T-Pizza (pizzas, adicionais, bebidas, banner, logo).
# Uso: python3 scripts/gerar-ilustracoes.py public
import math, random, os, sys
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'public'
RED, RED2, BAS, BAS2 = '#C8102E', '#E63946', '#2A9D8F', '#3A7D44'
DOUGH, CRUST, CHEESE, CHAR = '#F4E3C1', '#D9A066', '#F6C453', '#1F1A17'
CX, CY = 300, 200

def svg(w, h, body, defs=''):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
            + (f'<defs>{defs}</defs>' if defs else '') + body + '</svg>\n')

def write(rel, content):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(content)

def f(x): return f'{x:.1f}'.rstrip('0').rstrip('.')

def points(n, rmax, seed, mind=22, rmin=0):
    rnd = random.Random(seed); pts = []; tries = 0
    while len(pts) < n and tries < 5000:
        tries += 1
        a = rnd.uniform(0, 2*math.pi); r = math.sqrt(rnd.uniform((rmin/rmax)**2, 1)) * rmax
        x, y = CX + r*math.cos(a), CY + r*math.sin(a)
        if all((x-px)**2 + (y-py)**2 >= mind*mind for px, py in pts):
            pts.append((x, y))
    return pts

def blob(cx, cy, r, seed, n=10, jit=0.18):
    rnd = random.Random(seed); pts = []
    for i in range(n):
        a = 2*math.pi*i/n; rr = r*(1 + rnd.uniform(-jit, jit))
        pts.append((cx + rr*math.cos(a), cy + rr*math.sin(a)))
    d = f'M{f((pts[-1][0]+pts[0][0])/2)} {f((pts[-1][1]+pts[0][1])/2)}'
    for i in range(n):
        p, q = pts[i], pts[(i+1) % n]
        d += f'Q{f(p[0])} {f(p[1])} {f((p[0]+q[0])/2)} {f((p[1]+q[1])/2)}'
    return d + 'Z'

# ---------- pizza base ----------
def board(premium=False):
    s = f'<rect width="600" height="400" fill="{CHAR}"/>'
    s += '<rect width="600" height="400" fill="url(#vig)"/>'
    # flour dust
    rnd = random.Random(7)
    for _ in range(26):
        x, y = rnd.uniform(10, 590), rnd.uniform(10, 390)
        if (x-CX)**2 + (y-CY)**2 > 200**2:
            s += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rnd.uniform(0.8, 2.2))}" fill="#F4E3C1" opacity=".25"/>'
    # board handle + round board
    s += f'<rect x="470" y="182" width="120" height="36" rx="18" fill="#8A5A2B"/><circle cx="572" cy="200" r="7" fill="{CHAR}"/>'
    s += f'<circle cx="{CX}" cy="{CY+6}" r="190" fill="#000" opacity=".35"/>'
    s += f'<circle cx="{CX}" cy="{CY}" r="190" fill="#A86B34"/>'
    s += f'<circle cx="{CX}" cy="{CY}" r="182" fill="#B97A3E"/>'
    for r, o in ((172, .25), (150, .18), (120, .12)):
        s += f'<circle cx="{CX}" cy="{CY}" r="{r}" fill="none" stroke="#8A5A2B" stroke-width="2" opacity="{o}"/>'
    if premium:
        s += f'<circle cx="{CX}" cy="{CY}" r="186" fill="none" stroke="url(#gold)" stroke-width="6"/>'
        s += f'<rect x="470" y="182" width="120" height="36" rx="18" fill="none" stroke="url(#gold)" stroke-width="3"/>'
        for (x, y, sc) in ((60, 60, 1), (540, 70, .8), (70, 340, .7), (530, 330, 1.1), (110, 120, .5)):
            s += (f'<path transform="translate({x} {y}) scale({sc})" d="M0-14L3-3 14 0 3 3 0 14-3 3-14 0-3-3Z" fill="url(#gold)"/>')
    return s

DEFS_BASE = ('<radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#3a2f28" stop-opacity=".0"/>'
             '<stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>'
             f'<radialGradient id="crust" cx=".5" cy=".5" r=".5"><stop offset=".86" stop-color="{CRUST}"/><stop offset=".95" stop-color="#C98A4E"/><stop offset="1" stop-color="#A86B34"/></radialGradient>'
             '<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8E08E"/><stop offset=".5" stop-color="#D4A73A"/><stop offset="1" stop-color="#9C7420"/></linearGradient>')

def pizza_base(sauce=RED, cheese=CHEESE, cheese_op=1.0, seed=1):
    s = f'<circle cx="{CX}" cy="{CY}" r="162" fill="url(#crust)"/>'
    # crust char spots
    rnd = random.Random(seed)
    for i in range(14):
        a = rnd.uniform(0, 2*math.pi); r = rnd.uniform(150, 158)
        s += f'<ellipse cx="{f(CX+r*math.cos(a))}" cy="{f(CY+r*math.sin(a))}" rx="{f(rnd.uniform(3,6))}" ry="2.5" transform="rotate({int(math.degrees(a)+90)} {f(CX+r*math.cos(a))} {f(CY+r*math.sin(a))})" fill="#7A4A22" opacity=".55"/>'
    s += f'<path d="{blob(CX, CY, 140, seed, 16, .03)}" fill="{sauce}"/>'
    if cheese:
        s += f'<path d="{blob(CX, CY, 128, seed+3, 18, .08)}" fill="{cheese}" opacity="{cheese_op}"/>'
    return s

def slice_lines(color='#7A4A22', op=.35, n=8):
    s = ''
    for i in range(n // 2):
        a = math.pi * i / (n // 2)
        dx, dy = 158*math.cos(a), 158*math.sin(a)
        s += f'<line x1="{f(CX-dx)}" y1="{f(CY-dy)}" x2="{f(CX+dx)}" y2="{f(CY+dy)}" stroke="{color}" stroke-width="2" opacity="{op}"/>'
    return s

def basil(x, y, rot, sc=1.0):
    return (f'<g transform="translate({f(x)} {f(y)}) rotate({int(rot)}) scale({sc})">'
            f'<path d="M-16 0Q-4-12 16 0Q-4 12-16 0Z" fill="{BAS2}"/>'
            f'<path d="M-14 0L14 0" stroke="#5FA867" stroke-width="1.5"/></g>')

def pizza_file(name, toppings, premium=False, extra_defs='', **kw):
    body = board(premium) + pizza_base(**kw) + toppings + slice_lines()
    write(f'img/pizzas/{name}.svg', svg(600, 400, body, DEFS_BASE + extra_defs))

R = random.Random

def margherita():
    t = ''
    for i, (x, y) in enumerate(points(9, 105, 11, 60)):
        t += f'<path d="{blob(x, y, 20, i+40, 9, .2)}" fill="#FFFDF5"/><ellipse cx="{f(x-5)}" cy="{f(y-6)}" rx="6" ry="3" fill="#fff" opacity=".8"/>'
    for i, (x, y) in enumerate(points(5, 110, 12, 70, 30)):
        t += f'<circle cx="{f(x)}" cy="{f(y)}" r="13" fill="{RED2}" stroke="{RED}" stroke-width="2"/><circle cx="{f(x)}" cy="{f(y)}" r="5" fill="#F4A3A8" opacity=".7"/>'
    rnd = R(13)
    for x, y in points(7, 115, 14, 50):
        t += basil(x, y, rnd.uniform(0, 360), 1.1)
    return pizza_file('margherita', t, cheese=CHEESE, cheese_op=.55, seed=2)

def calabresa():
    t = ''; rnd = R(21)
    for x, y in points(13, 118, 22, 40):
        t += (f'<circle cx="{f(x)}" cy="{f(y)}" r="17" fill="#A3262A"/><circle cx="{f(x)}" cy="{f(y)}" r="13" fill="#C9453F"/>')
        for _ in range(4):
            a, r = rnd.uniform(0, 6.3), rnd.uniform(2, 10)
            t += f'<circle cx="{f(x+r*math.cos(a))}" cy="{f(y+r*math.sin(a))}" r="2" fill="#F2C9B0"/>'
    for x, y in points(9, 120, 23, 30):
        a = rnd.uniform(0, 360)
        t += f'<path transform="translate({f(x)} {f(y)}) rotate({int(a)})" d="M-12 4A13 13 0 0 1 12 4" fill="none" stroke="#9B3D8F" stroke-width="3.5" stroke-linecap="round"/>'
    for x, y in points(6, 110, 24, 40):
        t += f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="6" ry="4.5" fill="#2B2B2B"/><ellipse cx="{f(x)}" cy="{f(y)}" rx="2" ry="1.5" fill="{CHEESE}"/>'
    return pizza_file('calabresa', t, seed=3)

def portuguesa():
    t = ''; rnd = R(31)
    for x, y in points(10, 115, 32, 36):
        a = rnd.uniform(0, 360)
        t += f'<rect transform="translate({f(x)} {f(y)}) rotate({int(a)})" x="-15" y="-10" width="30" height="20" rx="4" fill="#F0A1A8"/><rect transform="translate({f(x)} {f(y)}) rotate({int(a)})" x="-15" y="-10" width="30" height="5" rx="2" fill="#F7C6CB"/>'
    # eggs
    for i, (x, y) in enumerate(((CX-55, CY-40), (CX+50, CY+45), (CX+40, CY-60))):
        t += f'<path d="{blob(x, y, 24, 90+i, 10, .12)}" fill="#FFFDF5"/><circle cx="{x}" cy="{y}" r="10" fill="#F4A81D"/><circle cx="{x-3}" cy="{y-3}" r="3" fill="#FFE08A"/>'
    for x, y in points(22, 120, 33, 18):
        t += f'<circle cx="{f(x)}" cy="{f(y)}" r="4.5" fill="#6BAA3A"/><circle cx="{f(x-1)}" cy="{f(y-1.5)}" r="1.5" fill="#A6D46A"/>'
    for x, y in points(8, 118, 34, 34):
        t += f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="7" ry="5.5" fill="#2B2B2B"/><ellipse cx="{f(x)}" cy="{f(y)}" rx="2.5" ry="2" fill="#6b6b6b"/>'
    for x, y in points(8, 115, 35, 30):
        t += f'<path transform="translate({f(x)} {f(y)}) rotate({int(rnd.uniform(0,360))})" d="M-11 3A12 12 0 0 1 11 3" fill="none" stroke="#F3EAD7" stroke-width="3" stroke-linecap="round"/>'
    return pizza_file('portuguesa', t, seed=4)

def quatro_queijos():
    tones = ['#FFF6DC', '#F6C453', '#F2A93B', '#E9E3D0']
    t = ''
    for q in range(4):
        a0, a1 = q*math.pi/2, (q+1)*math.pi/2
        x0, y0 = CX + 128*math.cos(a0), CY + 128*math.sin(a0)
        x1, y1 = CX + 128*math.cos(a1), CY + 128*math.sin(a1)
        t += f'<path d="M{CX} {CY}L{f(x0)} {f(y0)}A128 128 0 0 1 {f(x1)} {f(y1)}Z" fill="{tones[q]}"/>'
    rnd = R(41)
    # gorgonzola veins in quadrant 4 (grey-white)
    for _ in range(10):
        a = rnd.uniform(1.5*math.pi+.15, 2*math.pi-.15); r = rnd.uniform(25, 115)
        x, y = CX + r*math.cos(a), CY + r*math.sin(a)
        t += f'<path d="M{f(x-6)} {f(y)}q4-5 8 0t8 0" fill="none" stroke="#5E7C8A" stroke-width="2.5" stroke-linecap="round"/>'
    # parmesan flakes in quadrant 3
    for _ in range(14):
        a = rnd.uniform(math.pi+.15, 1.5*math.pi-.15); r = rnd.uniform(25, 115)
        x, y = CX + r*math.cos(a), CY + r*math.sin(a)
        t += f'<rect x="{f(x)}" y="{f(y)}" width="7" height="4" rx="1" transform="rotate({int(rnd.uniform(0,180))} {f(x)} {f(y)})" fill="#FFF3C4"/>'
    # bubbles everywhere
    for x, y in points(26, 120, 42, 16):
        t += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rnd.uniform(3,6))}" fill="#fff" opacity=".35"/>'
    # cheese melted rings in quadrant 1 (brown spots)
    for _ in range(8):
        a = rnd.uniform(.15, math.pi/2-.15); r = rnd.uniform(25, 115)
        t += f'<circle cx="{f(CX+r*math.cos(a))}" cy="{f(CY+r*math.sin(a))}" r="{f(rnd.uniform(3,7))}" fill="#D9A066" opacity=".6"/>'
    t += basil(CX, CY, 30, 1.2)
    return pizza_file('quatro-queijos', t, seed=5, cheese=None)

def frango_catupiry():
    t = ''; rnd = R(51)
    for x, y in points(30, 120, 52, 16):
        a = rnd.uniform(0, 360)
        t += f'<path transform="translate({f(x)} {f(y)}) rotate({int(a)})" d="M-10-3Q0-7 10-2Q12 2 6 4Q-2 2-10 4Z" fill="#E8C08A" stroke="#C98A4E" stroke-width="1"/>'
    # catupiry swirl
    d = ''
    for i in range(0, 361, 8):
        a = math.radians(i*3); r = 18 + i*0.27
        d += ('M' if i == 0 else 'L') + f'{f(CX+r*math.cos(a))} {f(CY+r*math.sin(a))}'
    t += f'<path d="{d}" fill="none" stroke="#FFFDF5" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>'
    for x, y in points(28, 118, 53, 14):
        t += f'<rect x="{f(x-3.5)}" y="{f(y-3)}" width="7" height="6" rx="2" fill="#FFD23F" stroke="#E0A800" stroke-width="1"/>'
    for x, y in points(6, 110, 54, 50):
        t += f'<circle cx="{f(x)}" cy="{f(y)}" r="1.8" fill="{BAS2}"/><circle cx="{f(x+5)}" cy="{f(y+3)}" r="1.5" fill="{BAS2}"/><circle cx="{f(x-4)}" cy="{f(y+4)}" r="1.5" fill="{BAS2}"/>'
    return pizza_file('frango-catupiry', t, seed=6)

def pepperoni(name='pepperoni', n=16, seed=61):
    t = ''; rnd = R(seed)
    for x, y in points(n, 115, seed+1, 44):
        t += (f'<circle cx="{f(x)}" cy="{f(y+2)}" r="20" fill="#7E1414" opacity=".5"/>'
              f'<circle cx="{f(x)}" cy="{f(y)}" r="19" fill="{RED}"/><circle cx="{f(x)}" cy="{f(y)}" r="15" fill="#B3141F"/>')
        for _ in range(3):
            a, r = rnd.uniform(0, 6.3), rnd.uniform(3, 11)
            t += f'<circle cx="{f(x+r*math.cos(a))}" cy="{f(y+r*math.sin(a))}" r="1.8" fill="#E86A5A"/>'
        t += f'<path d="M{f(x-10)} {f(y-8)}A13 13 0 0 1 {f(x+4)} {f(y-13)}" fill="none" stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round"/>'
    for x, y in points(14, 120, seed+2, 20):
        t += f'<circle cx="{f(x)}" cy="{f(y)}" r="1.6" fill="#8B1A10"/>'
    return pizza_file(name, t, seed=7)

def vegetariana():
    t = ''; rnd = R(71)
    for x, y in points(7, 112, 72, 46):
        t += f'<circle cx="{f(x)}" cy="{f(y)}" r="13" fill="{RED2}"/><circle cx="{f(x)}" cy="{f(y)}" r="5" fill="#F4A3A8"/>'
    for c, sd in (('#3A7D44', 73), ('#F6A623', 74), ('#E63946', 75)):
        for x, y in points(6, 118, sd, 30):
            a = rnd.uniform(0, 360)
            t += f'<path transform="translate({f(x)} {f(y)}) rotate({int(a)})" d="M-12 2Q-12-9 0-9Q12-9 12 2" fill="none" stroke="{c}" stroke-width="5" stroke-linecap="round"/>'
    for x, y in points(8, 118, 76, 28):
        a = rnd.uniform(0, 360)
        t += f'<path transform="translate({f(x)} {f(y)}) rotate({int(a)})" d="M-11 3A12 12 0 0 1 11 3" fill="none" stroke="#9B3D8F" stroke-width="3" stroke-linecap="round"/>'
    for x, y in points(7, 115, 77, 30):
        t += f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="6" ry="5" fill="#2B2B2B"/><ellipse cx="{f(x)}" cy="{f(y)}" rx="2" ry="1.6" fill="#777"/>'
    for x, y in points(14, 118, 78, 18):
        t += f'<rect x="{f(x-3.5)}" y="{f(y-3)}" width="7" height="6" rx="2" fill="#FFD23F"/>'
    for x, y in points(4, 100, 79, 60):
        t += basil(x, y, rnd.uniform(0, 360))
    return pizza_file('vegetariana', t, seed=8)

def strawberry_def():
    s = '<g id="sb">'
    s += '<path d="M0 16C-14 8-15-6-10-10C-5-13 5-13 10-10C15-6 14 8 0 16Z" fill="#E0263C"/>'
    s += '<path d="M0 12C-8 6-9-3-6-6" fill="none" stroke="#F7A1AC" stroke-width="1.5"/>'
    for (a, b) in ((-5, -3), (4, -4), (-1, 3), (6, 4), (-6, 6), (1, 9)):
        s += f'<ellipse cx="{a}" cy="{b}" rx="1" ry="1.5" fill="#FFE08A"/>'
    s += f'<path d="M-9-10L-3-12 0-17 3-12 9-10 2-9 0-6-2-9Z" fill="{BAS2}"/></g>'
    return s

def strawberry(x, y, rot, sc=1.0):
    return f'<use href="#sb" transform="translate({int(x)} {int(y)}) rotate({int(rot)}) scale({sc})"/>'

def chocolate_morango():
    t = ''; rnd = R(81)
    for x, y in points(8, 115, 82, 30):
        t += f'<path d="{blob(x, y, rnd.uniform(5,9), int(x*y)%997, 8, .25)}" fill="#6B3A1E" opacity=".7"/>'
    for x, y in points(11, 112, 83, 50):
        t += strawberry(x, y, rnd.uniform(0, 360), 1.15)
    for x, y in points(24, 125, 84, 14):
        t += f'<circle cx="{f(x)}" cy="{f(y)}" r="2.2" fill="#FFF8EC"/>'
    # white chocolate drizzle
    d = f'M{CX-115} {CY-40}'
    for i in range(1, 9):
        d += f'Q{CX-115+i*29-14} {CY-40+(36 if i%2 else -36)+i*8} {CX-115+i*29} {CY-40+i*10}'
    t += f'<path d="{d}" fill="none" stroke="#FFF3DD" stroke-width="3.5" stroke-linecap="round" opacity=".9"/>'
    return pizza_file('chocolate-morango', t, extra_defs=strawberry_def(), sauce='#4A2511', cheese='#5C2F15', seed=9)

def mushroom(x, y, rot, sc=1.0):
    return (f'<g transform="translate({f(x)} {f(y)}) rotate({int(rot)}) scale({sc})">'
            '<path d="M-15 0A15 13 0 0 1 15 0Q15 4 6 4L4 14Q0 17-4 14L-6 4Q-15 4-15 0Z" fill="#C9A27A"/>'
            '<path d="M-12-2A12 10 0 0 1 12-2" fill="none" stroke="#8A6440" stroke-width="2"/>'
            '<path d="M-3 5L-2 12M3 5L2 12" stroke="#A88560" stroke-width="1.2"/></g>')

def trufada():
    t = ''; rnd = R(91)
    for x, y in points(10, 112, 92, 46):
        t += mushroom(x, y, rnd.uniform(0, 360), 1.15)
    for x, y in points(40, 125, 93, 10):
        t += f'<circle cx="{int(x)}" cy="{int(y)}" r="{f(rnd.uniform(1,2.4))}" fill="#2A1E16"/>'
    # truffle shavings
    for x, y in points(5, 100, 94, 55):
        t += f'<path d="{blob(x, y, 11, int(x)%97, 9, .2)}" fill="#3B2A20"/><path d="{blob(x, y, 7, int(y)%89, 7, .2)}" fill="none" stroke="#7A5E4A" stroke-width="1"/>'
    # olive oil sheen
    for x, y in points(8, 110, 95, 40):
        t += f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="9" ry="4" fill="#D6C04A" opacity=".45"/>'
    for x, y in points(3, 90, 96, 70):
        t += basil(x, y, rnd.uniform(0, 360), .9)
    return pizza_file('trufada', t, premium=True, sauce='#EFE2C4', cheese='#FFF6DC', seed=10)

def burrata_pistache():
    t = ''; rnd = R(101)
    # pesto drizzle
    for x, y in points(9, 115, 102, 38, 55):
        t += f'<path d="{blob(x, y, rnd.uniform(9,14), int(x+y), 9, .3)}" fill="#4E8A2E" opacity=".9"/>'
    # prosciutto ribbons
    for x, y in points(7, 118, 103, 50, 60):
        a = rnd.uniform(0, 360)
        t += (f'<path transform="translate({f(x)} {f(y)}) rotate({int(a)})" d="M-22-6Q-10-14 0-6T22-6L22 6Q10 14 0 6T-22 6Z" fill="#E88A96"/>'
              f'<path transform="translate({f(x)} {f(y)}) rotate({int(a)})" d="M-20 4Q-10 12 0 4T20 4" fill="none" stroke="#FBD3D9" stroke-width="3"/>')
    # rucula
    for x, y in points(10, 120, 104, 32, 50):
        a = rnd.uniform(0, 360)
        t += f'<path transform="translate({f(x)} {f(y)}) rotate({int(a)})" d="M-14 0Q-10-6-6-3Q-3-9 1-4Q4-9 8-3Q12-6 14 0Q0 6-14 0Z" fill="#3A7D44"/>'
    # burrata ball
    t += f'<ellipse cx="{CX}" cy="{CY+8}" rx="46" ry="40" fill="#000" opacity=".18"/>'
    t += f'<path d="{blob(CX, CY, 44, 105, 12, .06)}" fill="#FFFDF7"/>'
    t += f'<path d="M{CX-30} {CY-18}Q{CX-10} {CY-40} {CX+20} {CY-30}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'
    t += f'<path d="M{CX-6} {CY-6}Q{CX+18} {CY+4} {CX+8} {CY+26}" fill="none" stroke="#EDE6D6" stroke-width="3" stroke-linecap="round"/>'
    # pistachio crumbs
    for x, y in points(26, 125, 106, 12):
        t += f'<circle cx="{int(x)}" cy="{int(y)}" r="3" fill="#93C572"/>'
    for (x, y) in ((CX-12, CY-8), (CX+14, CY+6), (CX-2, CY+18), (CX+20, CY-14)):
        t += f'<path d="{blob(x, y, 3.5, x%31, 6, .3)}" fill="#93C572"/>'
    return pizza_file('burrata-pistache', t, premium=True, cheese=CHEESE, cheese_op=.6, seed=11)

# ---------- 200x200 icons ----------
def icon(rel, body, defs=''):
    bg = f'<circle cx="100" cy="100" r="96" fill="{DOUGH}"/>'
    write(rel, svg(200, 200, bg + body, defs))

def shadow(w=70, y=170):
    return f'<ellipse cx="100" cy="{y}" rx="{w}" ry="9" fill="{CHAR}" opacity=".15"/>'

def extras():
    # bacon
    b = shadow()
    for i, (x, y) in enumerate(((60, 110), (95, 90), (130, 115), (80, 135), (120, 140), (105, 115), (70, 85), (135, 85))):
        b += (f'<g transform="translate({x} {y}) rotate({(i*37)%60-30})"><rect x="-15" y="-12" width="30" height="24" rx="5" fill="#B5432F"/>'
              f'<rect x="-15" y="-4" width="30" height="6" fill="#F3C9A8"/><rect x="-15" y="6" width="30" height="3" fill="#E9A57E"/></g>')
    icon('img/extras/bacon.svg', b)
    # mucarela: block + shreds
    m = shadow()
    m += '<path d="M40 110L100 80 160 110 100 140Z" fill="#FFF6DC"/><path d="M40 110L100 140 100 160 40 130Z" fill="#F2E3B5"/><path d="M160 110L100 140 100 160 160 130Z" fill="#E8D49A"/>'
    rnd = R(5)
    for i in range(10):
        x, y = rnd.uniform(55, 145), rnd.uniform(52, 75)
        m += f'<path d="M{f(x)} {f(y)}q6 6 14 2" fill="none" stroke="{CHEESE}" stroke-width="5" stroke-linecap="round"/>'
    m += '<circle cx="85" cy="108" r="5" fill="#F2E3B5"/><circle cx="118" cy="104" r="4" fill="#F2E3B5"/>'
    icon('img/extras/mucarela.svg', m)
    # catupiry: round tub with swirl
    c = shadow(60)
    c += '<path d="M48 95L56 158Q100 172 144 158L152 95Z" fill="#E8EEF2"/><path d="M48 95L56 158Q100 172 144 158L152 95" fill="none" stroke="#B8C4CC" stroke-width="3"/>'
    c += f'<rect x="54" y="118" width="92" height="20" fill="{BAS}" opacity=".85"/>'
    c += '<ellipse cx="100" cy="95" rx="52" ry="16" fill="#FFFDF5" stroke="#B8C4CC" stroke-width="3"/>'
    c += '<path d="M70 92Q100 60 130 92Q115 80 100 92Q90 78 82 88" fill="#FFFFFF" stroke="#EEE7D6" stroke-width="2"/><path d="M95 70Q102 58 108 70" fill="#fff" stroke="#EEE7D6" stroke-width="2"/>'
    icon('img/extras/catupiry.svg', c)
    # champignon
    ch = shadow()
    ch += '<g transform="translate(100 105) scale(3.2)"><path d="M-15 0A15 13 0 0 1 15 0Q15 4 6 4L4 14Q0 17-4 14L-6 4Q-15 4-15 0Z" fill="#D8BC98"/><path d="M-15 0A15 13 0 0 1 15 0Q15 4 6 4L-6 4Q-15 4-15 0Z" fill="#B88A5C"/><path d="M-9-6Q-4-11 3-10" fill="none" stroke="#E7CDA8" stroke-width="1.6" stroke-linecap="round"/></g>'
    ch += '<g transform="translate(60 140) rotate(-20) scale(1.4)"><path d="M-15 0A15 13 0 0 1 15 0Q15 4 6 4L4 14Q0 17-4 14L-6 4Q-15 4-15 0Z" fill="#D8BC98"/><path d="M-15 0A15 13 0 0 1 15 0Q15 4 6 4L-6 4Q-15 4-15 0Z" fill="#B88A5C"/></g>'
    icon('img/extras/champignon.svg', ch)
    # azeitonas: small bowl
    a = shadow(62)
    for (x, y) in ((75, 92), (100, 85), (125, 92), (88, 104), (113, 104), (100, 76)):
        a += f'<ellipse cx="{x}" cy="{y}" rx="15" ry="12" fill="#2B2B2B"/><ellipse cx="{x}" cy="{y}" rx="5" ry="4" fill="#4A4A4A"/><ellipse cx="{x-6}" cy="{y-5}" rx="4" ry="2" fill="#777" opacity=".7"/>'
    a += f'<path d="M38 100Q38 160 100 162Q162 160 162 100Z" fill="{BAS}"/><path d="M38 100L162 100" stroke="#21796E" stroke-width="5" stroke-linecap="round"/><path d="M55 120Q62 145 90 150" fill="none" stroke="#fff" stroke-width="4" opacity=".3" stroke-linecap="round"/>'
    icon('img/extras/azeitonas.svg', a)
    # rucula leaves
    r = shadow()
    leaf = 'M0 0Q-8-14-4-28Q-14-30-12-42Q-4-48 2-56Q8-48 16-42Q18-30 8-28Q12-14 0 0Z'
    for (x, y, rot, col) in ((100, 158, -32, '#2F6B38'), (100, 158, 32, '#3A7D44'), (100, 158, -62, '#3A7D44'), (100, 158, 62, '#2F6B38'), (100, 158, 0, '#4E9A57')):
        r += f'<g transform="translate({x} {y}) rotate({rot}) scale(1.45)"><path d="{leaf}" fill="{col}"/><path d="M0 0L2-50" stroke="#A6D46A" stroke-width="1"/></g>'
    icon('img/extras/rucula.svg', r)

def bottle(liquid, label, cap, glass_op=1.0, h=1.0):
    s = shadow(40, 178)
    s += (f'<path d="M86 30H114V48Q114 58 124 68Q134 80 134 98V166Q134 174 126 174H74Q66 174 66 166V98Q66 80 76 68Q86 58 86 48Z" fill="{liquid}" opacity="{glass_op}"/>')
    s += f'<rect x="84" y="20" width="32" height="14" rx="3" fill="{cap}"/>'
    s += f'<rect x="66" y="108" width="68" height="34" fill="{label}"/>'
    s += f'<path d="M66 108H134M66 142H134" stroke="#000" stroke-opacity=".12" stroke-width="2"/>'
    s += '<path d="M76 84Q74 120 78 162" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/>'
    return s

def drinks():
    # cola 2L: dark red-brown liquid, generic red label with white wave (no wordmark)
    s = bottle('#3B1410', RED, RED)
    s += '<path d="M66 126Q84 116 100 126T134 124" fill="none" stroke="#fff" stroke-width="3"/>'
    icon('img/bebidas/coca.svg', s)
    # guarana 2L: green bottle amber liquid
    s = bottle('#2E7D32', '#F4C430', '#1B5E20', .95)
    s += '<path d="M66 108H134V142H66Z" fill="none"/><circle cx="100" cy="125" r="9" fill="#C8102E"/><circle cx="100" cy="125" r="4" fill="#1F1A17"/><circle cx="101" cy="124" r="1.5" fill="#fff"/><path d="M92 116Q100 110 108 116" fill="none" stroke="#2E7D32" stroke-width="2"/>'
    icon('img/bebidas/guarana.svg', s)
    # cola can
    s = shadow(40, 176)
    s += f'<path d="M66 40Q66 32 74 30H126Q134 32 134 40V164Q134 172 126 174H74Q66 172 66 164Z" fill="{RED}"/>'
    s += '<ellipse cx="100" cy="31" rx="30" ry="6" fill="#C9CED3"/><ellipse cx="100" cy="31" rx="22" ry="3.5" fill="#9AA1A8"/><rect x="92" y="27" width="14" height="5" rx="2" fill="#E3E6E9"/>'
    s += '<path d="M66 168Q100 176 134 168V164Q100 172 66 164Z" fill="#C9CED3"/>'
    s += '<path d="M66 112Q86 96 104 110T134 104" fill="none" stroke="#fff" stroke-width="5"/><path d="M66 124Q86 108 104 122T134 116" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>'
    s += '<rect x="74" y="44" width="7" height="116" rx="3.5" fill="#fff" opacity=".25"/>'
    icon('img/bebidas/coca-lata.svg', s)
    # grape juice 1L: carton-ish glass bottle purple + grapes on label
    s = bottle('#4A1A5C', DOUGH, '#6A2C82')
    for (x, y) in ((92, 118), (100, 118), (108, 118), (96, 126), (104, 126), (100, 134)):
        s += f'<circle cx="{x}" cy="{y}" r="4.5" fill="#7B3FA0"/>'
    s += f'<path d="M100 114Q104 108 110 110" fill="none" stroke="{BAS2}" stroke-width="2.5"/>'
    icon('img/bebidas/suco-uva.svg', s)
    # water still
    def water(gas):
        s = shadow(32, 178)
        s += '<path d="M90 36H110V50Q110 56 118 64Q124 72 124 84V168Q124 174 118 174H82Q76 174 76 168V84Q76 72 82 64Q90 56 90 50Z" fill="#CDEBF5" stroke="#7FB8CC" stroke-width="2"/>'
        s += '<path d="M78 96H122V160H78Z" fill="#9ED3E6" opacity=".7"/>'
        s += f'<rect x="88" y="24" width="24" height="14" rx="3" fill="{"#1E6FA8" if gas else BAS}"/>'
        s += f'<rect x="76" y="110" width="48" height="28" fill="{"#1E6FA8" if gas else BAS}"/>'
        s += '<path d="M100 116Q92 126 100 132Q108 126 100 116Z" fill="#fff"/>'
        s += '<path d="M84 78Q82 120 86 164" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>'
        if gas:
            for (x, y, r) in ((96, 150, 2.5), (110, 152, 2), (104, 100, 2.5), (92, 92, 1.8), (114, 90, 2.2), (98, 160, 1.6), (112, 162, 1.8)):
                s += f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#fff" stroke-width="1.5"/>'
        return s
    icon('img/bebidas/agua.svg', water(False))
    icon('img/bebidas/agua-gas.svg', water(True))

# ---------- banner, logo, favicon, placeholder ----------
def mini_pizza(cx, cy, r, kind, seed):
    rnd = R(seed); s = f'<circle cx="{cx}" cy="{cy+r*.06}" r="{r*1.02}" fill="#000" opacity=".4"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{CRUST}"/><circle cx="{cx}" cy="{cy}" r="{r*.97}" fill="none" stroke="#A86B34" stroke-width="{f(r*.04)}" opacity=".5"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="{r*.86}" fill="{RED}"/><path d="{blob(cx, cy, r*.78, seed, 14, .08)}" fill="{CHEESE}" opacity=".85"/>'
    k = 0
    while k < 9:
        a, rr = rnd.uniform(0, 6.3), r*.6*math.sqrt(rnd.uniform(0, 1))
        x, y = cx + rr*math.cos(a), cy + rr*math.sin(a)
        if kind == 'pep':
            s += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r*.12)}" fill="{RED}"/><circle cx="{f(x)}" cy="{f(y)}" r="{f(r*.09)}" fill="#B3141F"/>'
        else:
            s += f'<path d="{blob(x, y, r*.11, k+seed, 8, .2)}" fill="#FFFDF5"/>'
        k += 1
    if kind != 'pep':
        for j in range(5):
            a, rr = rnd.uniform(0, 6.3), r*.55*math.sqrt(rnd.uniform(0, 1))
            s += basil(cx + rr*math.cos(a), cy + rr*math.sin(a), rnd.uniform(0, 360), r/90)
    return s

def banner():
    d = ('<linearGradient id="bg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2B211C"/><stop offset=".55" stop-color="#1F1A17"/><stop offset="1" stop-color="#141110"/></linearGradient>'
         '<radialGradient id="fire" cx=".5" cy=".8" r=".6"><stop offset="0" stop-color="#FFD166"/><stop offset=".35" stop-color="#F08A24"/><stop offset=".7" stop-color="#C8102E"/><stop offset="1" stop-color="#3A0D0A"/></radialGradient>'
         '<radialGradient id="glow" cx=".2" cy=".5" r=".55"><stop offset="0" stop-color="#F08A24" stop-opacity=".35"/><stop offset="1" stop-color="#F08A24" stop-opacity="0"/></radialGradient>'
         '<pattern id="bricks" width="120" height="80" patternUnits="userSpaceOnUse"><g fill="#5A2A1E" opacity=".4"><rect x="3" y="3" width="114" height="34" rx="3"/><rect x="-57" y="43" width="114" height="34" rx="3"/><rect x="63" y="43" width="114" height="34" rx="3"/></g></pattern>'
         '<linearGradient id="fade" x1="0" y1="0" x2="1" y2="0"><stop offset=".45" stop-color="#141110" stop-opacity="0"/><stop offset=".75" stop-color="#141110" stop-opacity=".85"/></linearGradient>')
    s = '<rect width="1600" height="500" fill="url(#bg)"/>'
    s += '<rect width="1600" height="500" fill="url(#bricks)"/>'
    s += '<rect width="1600" height="500" fill="url(#glow)"/>'
    # oven dome
    s += '<path d="M40 500V300Q40 120 300 110Q560 120 560 300V500Z" fill="#3B2A22"/>'
    s += '<path d="M40 300Q40 120 300 110Q560 120 560 300" fill="none" stroke="#6B3A26" stroke-width="10"/>'
    for i in range(9):
        a = math.pi + math.pi*i/8 + math.pi/16
        if i == 8: break
        x1, y1 = 300 + 175*math.cos(a), 330 + 175*math.sin(a)
        x2, y2 = 300 + 215*math.cos(a), 330 + 215*math.sin(a)
        s += f'<line x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}" stroke="#2A1A14" stroke-width="4"/>'
    s += '<path d="M125 380V330A175 175 0 0 1 475 330V380Z" fill="#120B08"/>'
    s += '<path d="M135 380V332A165 165 0 0 1 465 332V380Z" fill="url(#fire)" opacity=".9"/>'
    # flames + logs
    for (x, h, w) in ((210, 120, 40), (250, 150, 46), (300, 170, 50), (350, 140, 44), (395, 110, 38)):
        s += f'<path d="M{x-w/2} 380Q{x-w/2} {380-h*.5} {x} {380-h}Q{x+w/2} {380-h*.5} {x+w/2} 380Z" fill="#FFD166" opacity=".75"/>'
        s += f'<path d="M{x-w/4} 380Q{x-w/4} {380-h*.3} {x} {380-h*.6}Q{x+w/4} {380-h*.3} {x+w/4} 380Z" fill="#FFF1C2" opacity=".8"/>'
    s += '<rect x="180" y="368" width="240" height="16" rx="8" fill="#4A2C1A"/><rect x="200" y="358" width="200" height="14" rx="7" fill="#6B3E22"/>'
    s += '<rect x="20" y="380" width="1580" height="120" fill="#2A1F1A"/><rect x="20" y="380" width="1580" height="8" fill="#4A3426"/>'
    # wooden peel with pizza
    s += '<rect x="560" y="398" width="300" height="26" rx="13" fill="#8A5A2B" transform="rotate(-6 560 410)"/>'
    s += '<circle cx="520" cy="420" r="150" fill="#B97A3E"/><circle cx="520" cy="420" r="140" fill="none" stroke="#8A5A2B" stroke-width="3" opacity=".4"/>'
    s += mini_pizza(520, 412, 128, 'marg', 3)
    s += mini_pizza(810, 300, 92, 'pep', 4)
    # tomatoes
    for (x, y, r) in ((700, 440, 30), (745, 465, 24), (930, 430, 22)):
        s += f'<circle cx="{x}" cy="{y}" r="{r}" fill="{RED2}"/><circle cx="{x-r*.35}" cy="{y-r*.35}" r="{r*.25}" fill="#fff" opacity=".3"/><path d="M{x-8} {y-r+2}L{x} {y-r-6} {x+8} {y-r+2}" fill="none" stroke="{BAS2}" stroke-width="4" stroke-linecap="round"/>'
    # basil leaves scattered
    rnd = R(9)
    for (x, y) in ((660, 360), (690, 400), (880, 410), (960, 380), (640, 470), (900, 470), (1010, 450)):
        s += basil(x, y, rnd.uniform(0, 360), 1.6)
    # flour dust
    for _ in range(40):
        x, y = rnd.uniform(600, 1100), rnd.uniform(330, 495)
        s += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rnd.uniform(1,3.5))}" fill="{DOUGH}" opacity="{f(rnd.uniform(.25,.7))}"/>'
    s += '<path d="M1000 470Q1040 440 1090 465Q1060 490 1000 470Z" fill="#F4E3C1" opacity=".55"/>'
    # embers
    for _ in range(18):
        x, y = rnd.uniform(140, 620), rnd.uniform(40, 330)
        s += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rnd.uniform(1,2.6))}" fill="#FFB347" opacity="{f(rnd.uniform(.3,.9))}"/>'
    s += '<rect width="1600" height="500" fill="url(#fade)"/>'
    write('img/banner.svg', svg(1600, 500, s, d))

def slice_shape(scale=1.0, tx=0, ty=0, toppings=True):
    # tip pointing down; crust on top
    s = f'<g transform="translate({tx} {ty}) scale({scale})">'
    s += f'<path d="M8 14Q32 2 56 14L32 60Z" fill="{CHEESE}" stroke="{CHAR}" stroke-width="2.5" stroke-linejoin="round"/>'
    s += f'<path d="M6 13Q32-1 58 13L56 19Q32 7 8 19Z" fill="{CRUST}" stroke="{CHAR}" stroke-width="2.5" stroke-linejoin="round"/>'
    if toppings:
        s += f'<circle cx="25" cy="27" r="5" fill="{RED}"/><circle cx="40" cy="30" r="4.5" fill="{RED}"/><circle cx="32" cy="44" r="3.5" fill="{RED}"/>'
        s += f'<path d="M37 20q4-3 8 0q-4 3-8 0Z" fill="{BAS2}"/>'
        s += f'<path d="M20 36q2 6 6 8" fill="none" stroke="{CHEESE}" stroke-width="3" stroke-linecap="round"/>'
    return s + '</g>'

def logo():
    s = f'<rect width="512" height="512" rx="96" fill="{CHAR}"/>'
    s += f'<circle cx="256" cy="220" r="170" fill="none" stroke="{RED}" stroke-width="10"/>'
    # stylized T: top bar as crust, stem as slice
    s += f'<rect x="126" y="96" width="260" height="56" rx="28" fill="{CRUST}"/>'
    s += f'<rect x="126" y="96" width="260" height="20" rx="10" fill="#E9B57E"/>'
    s += f'<path d="M176 140H336L256 350Z" fill="{CHEESE}"/>'
    s += f'<path d="M176 140H336L326 158H186Z" fill="#E8B13E" opacity=".7"/>'
    s += f'<circle cx="230" cy="190" r="18" fill="{RED}"/><circle cx="286" cy="200" r="16" fill="{RED}"/><circle cx="258" cy="262" r="13" fill="{RED}"/>'
    s += f'<path d="M262 160q14-12 28 0q-14 12-28 0Z" fill="{BAS2}"/><path d="M214 232q10-8 20 0q-10 8-20 0Z" fill="{BAS2}"/>'
    s += f'<path d="M300 250q4 22-2 40" fill="none" stroke="{CHEESE}" stroke-width="9" stroke-linecap="round"/>'
    s += (f'<text x="256" y="458" text-anchor="middle" font-family="Georgia, \'Times New Roman\', serif" font-size="78" font-weight="700" fill="{DOUGH}">'
          f'T-<tspan fill="{RED2}">Pizza</tspan></text>')
    write('img/logo.svg', svg(512, 512, s))

def favicon():
    s = slice_shape(1.0, 0, 0)
    write('favicon.svg', svg(64, 64, s))

def placeholder():
    s = '<rect width="600" height="400" fill="#EDE6DA"/>'
    s += '<circle cx="300" cy="200" r="120" fill="#D8CDBB"/><circle cx="300" cy="200" r="102" fill="#E3D9C8"/>'
    # missing slice wedge
    s += '<path d="M300 200L404 140A120 120 0 0 1 420 200Z" fill="#EDE6DA"/>'
    for (x, y) in ((262, 160), (318, 150), (240, 222), (300, 260), (350, 228), (290, 205)):
        s += f'<circle cx="{x}" cy="{y}" r="13" fill="#CFC2AE"/>'
    s += '<g transform="translate(430 110) rotate(30)"><path d="M-30 0Q0-14 30 0L0 70Z" fill="#E3D9C8" stroke="#BFB29E" stroke-width="3" stroke-linejoin="round"/><path d="M-32-2Q0-18 32-2L30 6Q0-8-30 6Z" fill="#D8CDBB" stroke="#BFB29E" stroke-width="3" stroke-linejoin="round"/><circle cx="-6" cy="18" r="6" fill="#CFC2AE"/><circle cx="8" cy="34" r="5" fill="#CFC2AE"/></g>'
    write('img/placeholder.svg', svg(600, 400, s))

for fn in (margherita, calabresa, portuguesa, quatro_queijos, frango_catupiry, pepperoni, vegetariana,
           chocolate_morango, trufada, burrata_pistache, extras, drinks, banner, logo, favicon, placeholder):
    fn()
print('ok')
