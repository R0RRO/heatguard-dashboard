"""HeatGuard Clip v6: montura de cuarto de vuelta (sin herramientas) para el clip de chaleco y la placa de casco.

Piezas (CadQuery: python3 accesorios_v6.py):
  HeatGuard_v6_Montura_Macho.stl     se pega con gotita (cianoacrilato) al dorso de la carcasa. Tiene tres agujeros sobre
                                     los de los pilares del dorso: sirven para centrarla y, si se quiere, para tres
                                     tornillos M2 x 6. Imprimir con la placa sobre la cama.
  HeatGuard_v6_Placa_Casco.stl       receptor con dorso cóncavo (casco de radio ~110 mm) para cinta VHB o pegamento.
                                     Imprimir con la cara de la montura sobre la cama (el dorso cóncavo queda arriba).
  HeatGuard_v6_Clip_Receptor.stl     receptor del clip de chaleco (misma orientación que la placa de casco).
  HeatGuard_v6_Clip_Pinza.stl        lengüeta del chaleco; se desliza en el rebaje del dorso del receptor y se pega con
                                     gotita. Imprimir de canto (tal como sale), así las capas siguen el perfil de la lengüeta.

Uso: el clip se presenta en vertical (girado 90°), se apoya en el receptor y se gira un cuarto de vuelta hasta que
queda horizontal y hace clic. Para sacarlo, se gira de vuelta (con algo de fuerza) y se separa.

Mecanismo: dos orejas en la montura con la cara inferior en cono a 45° (se imprimen sin soportes) que pasan por dos
entradas del receptor y quedan bajo una ceja cónica al girar. En cada lado, la ceja termina en una lámina flexible con
un resalte: al llegar al final del giro la oreja pasa el resalte (la lámina cede hacia la montura, que tiene una ranura
para dejarla flexar) y queda trabada. Un tope impide girar de más.

Ejes como la carcasa: X largo, Z alto, Y espesor (dorso de la carcasa en Y = 12). w = distancia desde el dorso.
Ángulos en el plano XZ, desde +X hacia +Z. Trabado: orejas en 0° y 180° (horizontales).
"""
import math
import os
import cadquery as cq

BACK = 12.0
SCREWS = [(-30.5, 16.0), (-30.5, -16.0), (30.5, 16.0)]   # agujeros de los pilares del dorso (Ø1,7)

# ───────── Medidas de la montura (w en mm desde el dorso de la carcasa) ─────────
PLATE = dict(x=32.0, z=19.0, t=2.0, r=4.0)   # placa pegada al dorso (64 x 38 x 2)
BOSS_R = 10.5                                 # cilindro central
W_LUG0, W_TOP = 4.4, 8.0                      # cara inferior plana de la oreja y cara superior
LUG_R0, LUG_R1 = 11.5, 14.5                   # la oreja: plana hasta 11,5 y en cono 45° hasta 14,5
LUG_HALF = 25.0                               # media apertura angular de cada oreja
GROOVE = dict(r0=10.5, r1=16.2, d=0.6)        # ranura en la placa para que flexe la lámina del receptor

# ───────── Receptor ─────────
CL = 0.3                                      # holgura (axial y radial)
W_F0 = PLATE['t'] + CL                        # cara del receptor hacia la montura (2,3)
W_FLOOR = W_TOP + CL                          # fondo de la cavidad (8,3)
FLOOR_T = 2.0
W_BACK = W_FLOOR + FLOOR_T                    # dorso plano del receptor (10,3)
POCKET_R = BOSS_R + CL                        # agujero del cilindro central
CAV_R = LUG_R1 + CL                           # radio exterior de la cavidad (14,8)
CONE_K = W_LUG0 - LUG_R0 - CL * math.sqrt(2)  # cono de la ceja: w = r + CONE_K (0,3 de holgura normal)
W_F1 = W_LUG0 - CL                            # cara plana de la ceja (4,1)
ENTRY = (90.0, LUG_HALF + 3.0)                # entradas en 90° y 270°, ±28°
TRACK = (-(LUG_HALF + 0.5), 118.0)            # recorrido de la oreja (el tope está en -25,5°)
LIP = dict(th0=16.0, th1=56.0, slot=(CAV_R, CAV_R + 0.8), end=1.5)   # lámina flexible (raíz en 56°)
BUMP = dict(th=29.0, r=13.2, rs=1.2, h=0.7)   # resalte: esfera de Ø2,4 que sobresale 0,7 del cono

HELMET_R = 110.0
DISC_R = 21.0
CLIP = dict(x=23.0, z0=-21.0, z1=27.0, r=6.0)
POCKET = dict(x=13.2, z0=16.0, d=1.5)        # rebaje para la base de la pinza (abierto arriba)
PINZA = dict(x=13.0, gap_root=3.0, gap_tip=0.6, t=2.2, z_tip=-1.0)


# ───────── Utilidades ─────────
def cyl_y(r, w0, w1, x=0.0, z=0.0):
    return cq.Workplane(obj=cq.Solid.makeCylinder(r, w1 - w0, cq.Vector(x, w0, z), cq.Vector(0, 1, 0)))


def revolve_rw(pts):
    """Sólido de revolución alrededor del eje Y a partir de un perfil (r, w)."""
    return cq.Workplane("XY").polyline(pts).close().revolve(360, (0, 0, 0), (0, 1, 0))


def sector(r, w0, w1, th0, th1, r0=0.0):
    """Sector angular (th0 → th1, grados en XZ desde +X hacia +Z) entre los radios r0 y r, de w0 a w1."""
    n = max(4, int(abs(th1 - th0) / 4))
    outer = [(r * math.cos(math.radians(th0 + (th1 - th0) * i / n)), r * math.sin(math.radians(th0 + (th1 - th0) * i / n)))
             for i in range(n + 1)]
    if r0 > 0:
        inner = [(r0 * math.cos(math.radians(th1 - (th1 - th0) * i / n)), r0 * math.sin(math.radians(th1 - (th1 - th0) * i / n)))
                 for i in range(n + 1)]
    else:
        inner = [(0.0, 0.0)]
    pts3 = [cq.Vector(x, w0, z) for x, z in outer + inner]
    face = cq.Face.makeFromWires(cq.Wire.makePolygon(pts3, close=True))
    return cq.Workplane(obj=cq.Solid.extrudeLinear(face, cq.Vector(0, w1 - w0, 0)))


def both(fn):
    """Une una pieza y su copia girada 180° (las dos orejas, entradas, láminas…)."""
    a = fn(0.0)
    return a.union(fn(180.0))


def rrect_y(x0, x1, z0, z1, w0, w1, r):
    b = cq.Workplane().box(x1 - x0, w1 - w0, z1 - z0).translate(((x0 + x1) / 2, (w0 + w1) / 2, (z0 + z1) / 2))
    return b.edges("|Y").fillet(r)


# ───────── 1. Montura macho (se pega al dorso) ─────────
plate = rrect_y(-PLATE['x'], PLATE['x'], -PLATE['z'], PLATE['z'], 0, PLATE['t'], PLATE['r'])
plate = plate.faces(">Y").edges().chamfer(0.5)
plate = plate.cut(revolve_rw([(GROOVE['r0'], PLATE['t'] - GROOVE['d']), (GROOVE['r1'], PLATE['t'] - GROOVE['d']),
                              (GROOVE['r1'], PLATE['t'] + 1), (GROOVE['r0'], PLATE['t'] + 1)]))
boss = revolve_rw([(0, 0), (BOSS_R, 0), (BOSS_R, W_TOP - 0.5), (BOSS_R - 0.5, W_TOP), (0, W_TOP)])
lug_ring = revolve_rw([(BOSS_R - 0.5, W_LUG0), (LUG_R0, W_LUG0), (LUG_R1, W_LUG0 + LUG_R1 - LUG_R0),
                       (LUG_R1, W_TOP - 0.4), (LUG_R1 - 0.4, W_TOP), (BOSS_R - 0.5, W_TOP)])
lugs = lug_ring.intersect(both(lambda a: sector(20, 0, 20, a - LUG_HALF, a + LUG_HALF)))
montura = plate.union(boss).union(lugs)
for x, z in SCREWS:                                            # agujeros para M2 x 6 opcionales (los pilares tienen guía Ø1,7)
    montura = montura.cut(cyl_y(1.15, -1, 3, x, z)).cut(cyl_y(2.1, PLATE['t'] - 0.9, 3, x, z))


# ───────── 2. Receptor (común a la placa de casco y al clip) ─────────
def receptor_cuts():
    cuts = cyl_y(POCKET_R, W_F0 - 1, W_FLOOR)                                                       # cilindro central
    cuts = cuts.union(both(lambda a: sector(CAV_R, W_F0 - 1, W_FLOOR, a + ENTRY[0] - ENTRY[1], a + ENTRY[0] + ENTRY[1])))
    cav = revolve_rw([(0, W_F1), (W_F1 - CONE_K, W_F1), (CAV_R, CAV_R + CONE_K), (CAV_R, W_FLOOR), (0, W_FLOOR)])
    cuts = cuts.union(cav.intersect(both(lambda a: sector(30, 0, 20, a + TRACK[0], a + TRACK[1]))))
    # lámina flexible: ranura exterior (hasta el fondo de la cavidad) y corte del extremo libre
    cuts = cuts.union(both(lambda a: sector(LIP['slot'][1], W_F0 - 1, W_FLOOR, a + LIP['th0'] - LIP['end'], a + LIP['th1'],
                                            r0=LIP['slot'][0])))
    cuts = cuts.union(both(lambda a: sector(LIP['slot'][1], W_F0 - 1, W_FLOOR, a + LIP['th0'] - LIP['end'], a + LIP['th0'])))
    return cuts


def bumps():
    n = (-1 / math.sqrt(2), 1 / math.sqrt(2))                     # normal del cono hacia la cavidad (r, w)
    w_s = BUMP['r'] + CONE_K
    d = BUMP['rs'] - BUMP['h']
    rc, wc = BUMP['r'] - n[0] * d, w_s - n[1] * d
    out = None
    for a in (BUMP['th'], BUMP['th'] + 180):
        x, z = rc * math.cos(math.radians(a)), rc * math.sin(math.radians(a))
        s = cq.Workplane(obj=cq.Solid.makeSphere(BUMP['rs'], cq.Vector(x, wc, z)))
        out = s if out is None else out.union(s)
    return out.intersect(cyl_y(CAV_R - 0.1, 0, 20))


def receptor(body):
    r = body.cut(receptor_cuts()).union(bumps())
    return r


# Placa de casco: disco con dorso cóncavo esférico
sag = HELMET_R - math.sqrt(HELMET_R ** 2 - DISC_R ** 2)
disc = cyl_y(DISC_R, W_F0, W_BACK + sag + 0.2)
disc = disc.faces("<Y").edges().chamfer(0.8)
disc = disc.cut(cq.Workplane(obj=cq.Solid.makeSphere(HELMET_R, cq.Vector(0, W_BACK + HELMET_R, 0))))
casco = receptor(disc)

# Clip de chaleco: receptor rectangular con rebaje abierto arriba para la pinza
clip_body = rrect_y(-CLIP['x'], CLIP['x'], CLIP['z0'], CLIP['z1'], W_F0, W_BACK, CLIP['r'])
clip_body = clip_body.faces("<Y").edges().chamfer(0.8)
clip_body = clip_body.cut(cq.Workplane().box(2 * POCKET['x'], POCKET['d'] + 1, CLIP['z1'] - POCKET['z0'] + 2)
                          .translate((0, W_BACK - POCKET['d'] + (POCKET['d'] + 1) / 2, (POCKET['z0'] + CLIP['z1'] + 2) / 2)))
clip_rec = receptor(clip_body)

# Pinza: base que entra en el rebaje, puente arriba y lengüeta que baja con la abertura hacia abajo
P = PINZA
zb0, zb1 = POCKET['z0'] + 0.2, CLIP['z1']
w_in_root, w_in_tip = W_BACK + P['gap_root'], W_BACK + P['gap_tip']
z_root = zb1 - 5.0
L_t = z_root - P['z_tip']
th = math.atan((w_in_root - w_in_tip) / L_t)
tn = P['t'] / math.cos(th)                       # espesor medido en w
prof = [(W_BACK - POCKET['d'] + 0.15, zb0), (W_BACK, zb0), (W_BACK, z_root - 1.0),
        (w_in_root, z_root), (w_in_tip, P['z_tip']),
        (w_in_tip + 5.0 * math.sin(math.radians(35)), P['z_tip'] - 5.0 * math.cos(math.radians(35))),
        (w_in_tip + 5.0 * math.sin(math.radians(35)) + 2.0, P['z_tip'] - 5.0 * math.cos(math.radians(35)) + 0.6),
        (w_in_tip + tn, P['z_tip'] + 0.6), (w_in_root + tn, zb1), (W_BACK - POCKET['d'] + 0.15, zb1)]
pinza = cq.Workplane("YZ", origin=(-P['x'], 0, 0)).polyline(prof).close().extrude(2 * P['x'])
pinza = pinza.union(cq.Workplane(obj=cq.Solid.makeCylinder(0.9, 2 * P['x'], cq.Vector(-P["x"], W_BACK + 1.1, P["z_tip"] + 0.4),
                                                         cq.Vector(1, 0, 0))))
pinza = pinza.edges("|X").fillet(0.4)


# ───────── 3. Exportación ─────────
OUT = os.environ.get("HG_OUT", os.path.dirname(os.path.abspath(__file__)))
os.makedirs(OUT, exist_ok=True)


def export_clean(obj, path):
    cq.exporters.export(obj, path, tolerance=0.01, angularTolerance=0.1)
    try:
        import trimesh
        m = trimesh.load(path, force='mesh')
        m.merge_vertices()
        m = max(m.split(only_watertight=False), key=lambda c: len(c.faces))
        trimesh.repair.fix_normals(m)
        m.export(path)
    except ImportError:
        pass


# posición de armado (Y absoluto) para revisar
asm = {"montura": montura, "casco": casco, "clip_rec": clip_rec, "pinza": pinza}
for k, o in asm.items():
    cq.exporters.export(o.translate((0, BACK, 0)), os.path.join(OUT, f"armado_{k}.stl"), tolerance=0.02, angularTolerance=0.15)

# para imprimir: montura con la placa en la cama (w → +Z); receptores con la cara de la montura en la cama;
# pinza de canto (X → +Z)
up_w = lambda o, w0: o.rotate((0, 0, 0), (1, 0, 0), 90).translate((0, 0, -w0))
export_clean(up_w(montura, 0), os.path.join(OUT, "HeatGuard_v6_Montura_Macho.stl"))
export_clean(up_w(casco, W_F0), os.path.join(OUT, "HeatGuard_v6_Placa_Casco.stl"))
export_clean(up_w(clip_rec, W_F0), os.path.join(OUT, "HeatGuard_v6_Clip_Receptor.stl"))
export_clean(pinza.rotate((0, 0, 0), (0, 1, 0), -90).translate((0, 0, P["x"])), os.path.join(OUT, "HeatGuard_v6_Clip_Pinza.stl"))
print("OK", OUT)
