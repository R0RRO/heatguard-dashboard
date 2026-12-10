"""Llaveros HeatGuard Clip para regalar en la feria (CadQuery: python3 llavero.py).

A · Mini réplica 3D del clip (escala ~0,55: 40 × 26 × 12 mm): carcasa con rejilla del sensor, dos LEDs, botón y
    logo grabado en el dorso; argolla en la esquina superior izquierda.
B · Medalla plana (42 × 28 × 4 mm) con el frente del clip en relieve y el logo; se imprime acostada, con cambio de
    color en la capa del relieve.

Ejes como la carcasa: X largo, Z alto, Y espesor (frente en -Y).
A se imprime en 3 piezas (frente, espalda y botón) que se pegan; dos pasadores centran las mitades.
"""
import math
import os
import cadquery as cq

OUT = os.environ.get("HG_OUT", os.path.dirname(os.path.abspath(__file__)))


def box(x0, x1, y0, y1, z0, z1):
    return cq.Workplane().box(x1 - x0, y1 - y0, z1 - z0).translate(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))


def cyl_y(r, y0, y1, x, z):
    return cq.Workplane(obj=cq.Solid.makeCylinder(r, y1 - y0, cq.Vector(x, y0, z), cq.Vector(0, 1, 0)))


ARCHIVO = "/usr/share/fonts/truetype/google-fonts/ofl/archivoblack/ArchivoBlack-Regular.ttf"   # letra del OnePager


def text_y(s, size, x, z, y, depth, back=False, font_path=None):
    """Texto en un plano paralelo al frente (back=True: legible desde el dorso)."""
    plane = cq.Plane(origin=(x, y, z), xDir=(-1, 0, 0) if back else (1, 0, 0), normal=(0, 1, 0) if back else (0, -1, 0))
    if font_path and os.path.exists(font_path):
        return cq.Workplane(plane).text(s, size, depth, halign='center', valign='center', fontPath=font_path)
    return cq.Workplane(plane).text(s, size, depth, halign='center', valign='center', font='Sans', kind='bold')


def text_line(s, size, track, zc, y, depth, back=True, font_path=ARCHIVO):
    """Una línea de texto centrada en z=zc, con espaciado extra entre letras (track, mm).
    Cada letra se ubica con las métricas de la fuente (PIL) para respetar el ancho de avance."""
    from PIL import ImageFont
    PX = 200
    f = ImageFont.truetype(font_path, PX)
    k = size / PX
    adv = [f.getlength(c) * k for c in s]
    total = sum(adv) + track * (len(s) - 1)
    cap = f.getbbox("H", anchor="ls")                       # alto de mayúscula sobre la línea base
    base = (cap[1] * k) / 2                                 # línea base para centrar las mayúsculas en zc
    plane = cq.Plane(origin=(0, y, zc), xDir=(-1, 0, 0) if back else (1, 0, 0), normal=(0, 1, 0) if back else (0, -1, 0))
    out, u = None, -total / 2
    for c, a in zip(s, adv):
        if c.strip():
            bb = f.getbbox(c, anchor="ls")
            g = (cq.Workplane(plane).center(u + bb[0] * k, base - bb[3] * k)
                 .text(c, size, depth, halign='left', valign='bottom', fontPath=font_path))
            out = g if out is None else out.union(g)
        u += a + track
    return out


def export(parts, prefix):
    for name, obj in parts.items():
        path = os.path.join(OUT, f"{prefix}_{name}.stl")
        cq.exporters.export(obj, path, tolerance=0.01, angularTolerance=0.1)
        try:   # se quitan triángulos sueltos del teselado
            import trimesh
            m = trimesh.load(path, force='mesh')
            m.merge_vertices()
            parts = [c for c in m.split(only_watertight=False) if c.is_watertight]   # sin triángulos sueltos
            trimesh.util.concatenate(parts).export(path)
        except ImportError:
            pass


# ───────── A · Mini réplica 3D ─────────
# Reglas para boquilla de 0,4 mm y capa de 0,16–0,2 mm: trazos y paredes ≥ 0,6 mm, agujeros ≥ Ø1 mm,
# grabados ≥ 0,6 mm de hondo, letras ≥ 3,4 mm de alto en Archivo Black (trazo ≈ 0,7 mm).
S = 0.546                                   # 30 % más grande que la primera versión (0,42), para que el texto se lea
K = S / 0.42                                # factor para los detalles que se dibujaron a escala 0,42
L, H, T = 74 * S, 48 * S, 22 * S            # 40,4 × 26,2 × 12,0
F = -T / 2                                  # frente (−Y)
body = box(-L / 2, L / 2, -T / 2, T / 2, -H / 2, H / 2).edges().fillet(1.6 * K)
sx, sz = -25 * S, -1 * S                    # rejilla del sensor: 7 agujeros de Ø1,4 y anillo de 0,7
body = body.cut(cyl_y(0.7, F - 1, F + 0.8, sx, sz))
for k in range(6):
    a = math.radians(60 * k + 30)
    body = body.cut(cyl_y(0.7, F - 1, F + 0.8, sx + 2.2 * math.cos(a), sz + 2.2 * math.sin(a)))
body = body.cut(cyl_y(4.5, F - 1, F + 0.5, sx, sz).cut(cyl_y(3.8, F - 2, F + 2, sx, sz)))
leds = [(-6.3 * S, 5.3 * S), (3.7 * S, 5.3 * S)]
LED_R = 1.6
for x, z in leds:                           # LEDs en relieve de 0,6 mm (mismo color del frente; se pueden pintar)
    body = body.union(cyl_y(LED_R, F - 0.6, F + 0.5, x, z))
# dorso: letras grabadas 0,6 mm (al imprimir quedan arriba, en la última capa: salen nítidas)
B = T / 2
# texto en relieve de 0,6 mm sobre el dorso, como pieza aparte para imprimirla en negro: al imprimir queda
# arriba de todo, así que basta un solo cambio de filamento a la altura del texto
# (texto, tamaño, espaciado extra entre letras, altura z) · comprobado con una simulación de boquilla de 0,4 mm
texto = None
for t, size, track, z in [("El calor no avisa.", 3.3, 0.2, 3.0), ("HEATGUARD sí.", 3.3, 0.25, -3.0)]:
    ln = text_line(t, size, track, z, B, 0.6)
    texto = ln if texto is None else texto.union(ln)
# 3 piezas: frente (−Y) y espalda (+Y) partidos en la línea de unión, más el botón
frente = body.intersect(box(-50, 50, -20, 0, -30, 30))
espalda = body.intersect(box(-50, 50, 0, 20, -30, 30))
# línea de unión: chaflán de 0,5 mm en el borde de cada mitad (forma una V de 1 mm al pegarlas;
# además compensa el «pie de elefante» de la primera capa)
frente = frente.faces(">Y").edges().chamfer(0.5)
espalda = espalda.faces("<Y").edges().chamfer(0.5)
# argolla: lengüeta en la esquina superior izquierda, pegada al plano de unión (lado espalda)
# → al imprimir la espalda con la cara de unión sobre la cama, la lengüeta apoya entera: sin soportes
ring = (cq.Workplane("XZ").center(-L / 2 - 1.6, H / 2 - 1.5).circle(4.0).circle(2.0).extrude(-2.8))
espalda = espalda.union(ring)
# botón: pieza aparte que se pega en un hueco (0,15 mm de juego por lado)
bx, G = -25 * S, 0.15
bw, bd = 2.6, 1.9                           # medio ancho y medio fondo del botón
slot = box(bx - bw - G, bx + bw + G, -bd - G, bd + G, H / 2 - 1.4, H / 2 + 1)
frente, espalda = frente.cut(slot), espalda.cut(slot)
boton = box(bx - bw, bx + bw, -bd, bd, H / 2 - 1.4, H / 2 + 1.1).edges("|Z").fillet(0.7)
# centrado: agujeros de Ø2 en ambas mitades para un trozo de filamento de 1,75 mm (3 mm de largo)
# (pasadores impresos chocarían con la cama, porque las dos mitades se imprimen con la cara de unión abajo)
pins = [(-11.0, -8.0), (11.0, -8.0)]
for x, z in pins:
    espalda = espalda.cut(cyl_y(1.0, -0.5, 1.6, x, z))
    frente = frente.cut(cyl_y(1.0, -1.6, 0.5, x, z))
partsA = {"frente": frente, "espalda": espalda, "texto": texto, "boton": boton}
export(partsA, "A_mini")
# para imprimir: frente y espalda con la cara de unión sobre la cama; botón parado sobre su base
imp = {
    "frente": frente.rotate((0, 0, 0), (1, 0, 0), -90).translate((-(L / 2 + 4), 0, 0)),
    "espalda": espalda.rotate((0, 0, 0), (1, 0, 0), 90).translate((L / 2 + 6, 0, 0)),
    "texto": texto.rotate((0, 0, 0), (1, 0, 0), 90).translate((L / 2 + 6, 0, 0)),
    "boton": boton.translate((-bx, 0, -(H / 2 - 1.4))).translate((0, H / 2 + 6, 0)),
}
export(imp, "imprimir_A_mini")

# ───────── B · Medalla plana ─────────
LB, HB, TB = 42.0, 28.0, 3.0
yb0 = -TB / 2
plate = box(-LB / 2, LB / 2, yb0, TB / 2, -HB / 2, HB / 2).edges("|Y").fillet(5).faces("<Y or >Y").edges().fillet(0.6)
plate = plate.cut(cyl_y(2.0, -5, 5, LB / 2 - 5.0, HB / 2 - 5.0))         # agujero de la argolla
relief = []
k = 0.5                                                               # escala del dibujo del frente
gx, gz = -10.5, -0.5
ring_s = cyl_y(3.6, yb0 - 0.8, yb0 + 0.01, gx, gz).cut(cyl_y(3.0, yb0 - 2, yb0 + 1, gx, gz))
relief.append(ring_s)
for i in range(-2, 3):
    for j in range(-2, 3):
        dx, dz = i * 1.6 + (0.8 if j % 2 else 0), j * 1.39
        if math.hypot(dx, dz) <= 2.3:
            relief.append(cyl_y(0.55, yb0 - 0.8, yb0 + 0.01, gx + dx, gz + dz))
relief.append(text_y("HEATGUARD", 3.4, 5.0, 2.6, yb0 + 0.01, 0.8))
relief.append(text_y("CLIP", 3.4, 5.0, -2.4, yb0 + 0.01, 0.8))
relief.append(text_y("El calor no avisa.", 2.2, 0.0, -9.0, yb0 + 0.01, 0.6))
relief_u = relief[0]
for r in relief[1:]:
    relief_u = relief_u.union(r)
leds_b = cyl_y(1.3, yb0 - 0.8, yb0 + 0.01, -12.5, 7.8).union(cyl_y(1.3, yb0 - 0.8, yb0 + 0.01, -8.5, 7.8))
export({"placa": plate, "relieve": relief_u, "leds": leds_b}, "B_medalla")
# 3MF: cama con las piezas del llavero A (texto con el filamento negro)
try:
    import trimesh
    import trimesh.exchange.threemf
    sc = trimesh.Scene()
    for n in ("frente", "espalda", "texto", "boton"):
        sc.add_geometry(trimesh.load(os.path.join(OUT, f"imprimir_A_mini_{n}.stl")), node_name=n, geom_name=n)
    with open(os.path.join(OUT, "HeatGuard_llavero_A.3mf"), "wb") as fh:
        fh.write(trimesh.exchange.threemf.export_3MF(sc))
except ImportError:
    pass
print("OK", OUT)
