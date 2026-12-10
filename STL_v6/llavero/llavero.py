"""Llaveros HeatGuard Clip para regalar en la feria (CadQuery: python3 llavero.py).

A · Mini réplica 3D del clip (escala ~0,42: 31 × 20 × 9 mm): carcasa con rejilla del sensor, dos LEDs, botón y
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


def text_y(s, size, x, z, y, depth, back=False):
    """Texto en un plano paralelo al frente (back=True: legible desde el dorso)."""
    plane = cq.Plane(origin=(x, y, z), xDir=(-1, 0, 0) if back else (1, 0, 0), normal=(0, 1, 0) if back else (0, -1, 0))
    return cq.Workplane(plane).text(s, size, depth, halign='center', valign='center', font='Sans', kind='bold')


def export(parts, prefix):
    for name, obj in parts.items():
        path = os.path.join(OUT, f"{prefix}_{name}.stl")
        cq.exporters.export(obj, path, tolerance=0.01, angularTolerance=0.1)
        try:   # se quitan triángulos sueltos del teselado
            import trimesh
            m = trimesh.load(path, force='mesh')
            m.merge_vertices()
            max(m.split(only_watertight=False), key=lambda c: len(c.faces)).export(path)
        except ImportError:
            pass


# ───────── A · Mini réplica 3D ─────────
S = 0.42
L, H, T = 74 * S, 48 * S, 22 * S            # 31,1 × 20,2 × 9,2
F = -T / 2                                  # frente (−Y)
body = box(-L / 2, L / 2, -T / 2, T / 2, -H / 2, H / 2).edges().fillet(1.6)
body = body.cut(box(-L / 2 - 1, L / 2 + 1, -0.15, 0.15, -H / 2 - 1, H / 2 + 1).cut(box(-L / 2 + 0.6, L / 2 - 0.6, -1, 1, -H / 2 + 0.6, H / 2 - 0.6)))  # línea de unión
sx, sz = -25 * S, -1 * S                    # rejilla del sensor
for i in range(-2, 3):
    for j in range(-2, 3):
        dx, dz = i * 1.35 + (0.675 if j % 2 else 0), j * 1.17
        if math.hypot(dx, dz) <= 1.9:
            body = body.cut(cyl_y(0.45, F - 1, F + 0.8, sx + dx, sz + dz))
body = body.cut(cyl_y(2.75, F - 1, F + 0.25, sx, sz).cut(cyl_y(2.4, F - 2, F + 2, sx, sz)))
leds = [(-6.3 * S, 5.3 * S), (3.7 * S, 5.3 * S)]
LED_R = 1.15
for x, z in leds:                           # LEDs en relieve (mismo color del frente; se pueden pintar)
    body = body.union(cyl_y(LED_R, F - 0.6, F + 0.5, x, z))
# botón: pieza aparte que se pega en un hueco (0,15 mm de juego por lado)
bx, G = -25 * S, 0.15
body = body.cut(box(bx - 2.0 - G, bx + 2.0 + G, -1.5 - G, 1.5 + G, H / 2 - 1.2, H / 2 + 1))
boton = box(bx - 2.0, bx + 2.0, -1.5, 1.5, H / 2 - 1.2, H / 2 + 0.9).edges("|Z").fillet(0.6)
# argolla: lengüeta en la esquina superior izquierda, pegada al plano de unión (lado espalda)
# → al imprimir la espalda con la cara de unión sobre la cama, la lengüeta apoya entera: sin soportes
ring = (cq.Workplane("XZ").center(-L / 2 - 1.2, H / 2 - 1.0).circle(3.2).circle(1.6).extrude(-2.4))
body = body.union(ring)
# dorso: logo y frase
B = T / 2
body = body.cut(text_y("HEATGUARD CLIP", 2.3, 0, 2.4, B, -0.4, back=True))
body = body.cut(text_y("El calor no avisa.", 1.7, 0, -1.8, B, -0.35, back=True))
# 3 piezas: frente (−Y) y espalda (+Y) partidos en la línea de unión, más el botón
frente = body.intersect(box(-50, 50, -20, 0, -30, 30))
espalda = body.intersect(box(-50, 50, 0, 20, -30, 30))
# centrado: agujeros de Ø2 en ambas mitades para un trozo de filamento de 1,75 mm (3 mm de largo)
# (pasadores impresos chocarían con la cama, porque las dos mitades se imprimen con la cara de unión abajo)
pins = [(-8.0, -5.0), (8.0, -5.0)]
for x, z in pins:
    espalda = espalda.cut(cyl_y(1.0, -0.5, 1.6, x, z))
    frente = frente.cut(cyl_y(1.0, -1.6, 0.5, x, z))
partsA = {"frente": frente, "espalda": espalda, "boton": boton}
export(partsA, "A_mini")
# para imprimir: frente y espalda con la cara de unión sobre la cama; botón parado sobre su base
imp = {
    "frente": frente.rotate((0, 0, 0), (1, 0, 0), -90).translate((-(L / 2 + 4), 0, 0)),
    "espalda": espalda.rotate((0, 0, 0), (1, 0, 0), 90).translate((L / 2 + 6, 0, 0)),
    "boton": boton.translate((-bx, 0, -(H / 2 - 1.2))).translate((0, H / 2 + 6, 0)),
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
# 3MF: cama con las 3 piezas del llavero A
try:
    import trimesh
    import trimesh.exchange.threemf
    sc = trimesh.Scene()
    for n in ("frente", "espalda", "boton"):
        sc.add_geometry(trimesh.load(os.path.join(OUT, f"imprimir_A_mini_{n}.stl")), node_name=n, geom_name=n)
    with open(os.path.join(OUT, "HeatGuard_llavero_A.3mf"), "wb") as fh:
        fh.write(trimesh.exchange.threemf.export_3MF(sc))
except ImportError:
    pass
print("OK", OUT)
