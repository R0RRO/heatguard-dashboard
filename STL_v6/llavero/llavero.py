"""Llaveros HeatGuard Clip para regalar en la feria (CadQuery: python3 llavero.py).

A · Mini réplica 3D del clip (escala ~0,42: 31 × 20 × 9 mm): carcasa con rejilla del sensor, dos LEDs, botón y
    logo grabado en el dorso; argolla en la esquina superior izquierda.
B · Medalla plana (42 × 28 × 4 mm) con el frente del clip en relieve y el logo; se imprime acostada, con cambio de
    color en la capa del relieve.

Ejes como la carcasa: X largo, Z alto, Y espesor (frente en -Y). Piezas separadas por color para impresión multicolor.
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
for x, z in leds:
    body = body.cut(cyl_y(LED_R, F - 1, F + 1.0, x, z))
# botón: hueco arriba y tapa aparte (azul)
bx = -25 * S
# (el hueco y la tapa tienen la misma medida: en la impresión multicolor la tapa rellena el hueco)
body = body.cut(box(bx - 2.0, bx + 2.0, -1.5, 1.5, H / 2 - 0.6, H / 2 + 1))
boton = box(bx - 2.0, bx + 2.0, -1.5, 1.5, H / 2 - 0.6, H / 2 + 0.9).edges("|Z").fillet(0.6)
# argolla: lengüeta con agujero de 3 mm en la esquina superior izquierda
# (la lengüeta va a ras del dorso, que es la cara que se apoya en la cama: se imprime sin soportes)
ring = (cq.Workplane("XZ").center(-L / 2 - 1.2, H / 2 - 1.0).circle(3.2).circle(1.6).extrude(2.4).translate((0, T / 2, 0)))
body = body.union(ring)
# dorso: logo y frase
B = T / 2
body = body.cut(text_y("HEATGUARD CLIP", 2.3, 0, 2.4, B, -0.4, back=True))
body = body.cut(text_y("El calor no avisa.", 1.7, 0, -1.8, B, -0.35, back=True))
led_status = cyl_y(LED_R, F - 0.6, F + 1.0, *leds[0])
led_bat = cyl_y(LED_R, F - 0.6, F + 1.0, *leds[1])
partsA = {"cuerpo": body, "boton": boton, "led_estado": led_status, "led_bateria": led_bat}
export(partsA, "A_mini")
# para imprimir: dorso sobre la cama (−90° en X: el dorso +Y queda abajo), las 4 piezas en el mismo lugar
export({k: v.rotate((0, 0, 0), (1, 0, 0), -90).translate((0, 0, T / 2)) for k, v in partsA.items()}, "imprimir_A_mini")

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
# 3MF para Creality Print: un objeto con sus 4 piezas (asignar un filamento a cada una)
try:
    import trimesh
    import trimesh.exchange.threemf
    sc = trimesh.Scene()
    for n in ("cuerpo", "boton", "led_estado", "led_bateria"):
        sc.add_geometry(trimesh.load(os.path.join(OUT, f"imprimir_A_mini_{n}.stl")), node_name=n, geom_name=n)
    with open(os.path.join(OUT, "HeatGuard_llavero_A.3mf"), "wb") as fh:
        fh.write(trimesh.exchange.threemf.export_3MF(sc))
except ImportError:
    pass
print("OK", OUT)
