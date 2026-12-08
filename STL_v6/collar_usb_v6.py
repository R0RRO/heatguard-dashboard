"""Collar para el USB-C de la XIAO ESP32-C6 en la carcasa v6 (74 mm), como pieza aparte.

Calza a presión en la abertura rectangular de la pared derecha (10,8 x 5,2 mm) y abraza la carcasa metálica del
conector (8,94 x 3,26 mm), así la ESP queda fija. Una pestaña arriba, por dentro, apoya en la cara interior de la
pared para que no se salga hacia afuera. Se coloca en la mitad de abertura de la tapa antes de cerrar; la base la
encierra al cerrar.

Imprimir con la cara exterior sobre la cama. El agujero impreso sale más chico que el modelo, así que se generan dos
holguras para el conector: +0,5 mm y +0,8 mm (en ancho y alto). Por fuera, 0,07 mm por lado contra la abertura.
"""
import os
import cadquery as cq

src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'heatguard_clip_v6.py')).read()
g = {}
exec(src[src.index('# ───────── Medidas generales'):src.index('# ───────── Utilidades')], g)
XI, L, X = g['XI'], g['L'], g['XIAO']
uz, uy = (X['z0'] + X['z1']) / 2, X['yb'] + 1.63          # centro del conector (como en la carcasa)
OPEN_Y, OPEN_Z = 2.6, 5.4                                # medias medidas de la abertura de la carcasa
USB_W, USB_H, USB_CL = 8.94, 3.26, 0.1                   # carcasa del USB-C y holgura por lado
WALL = L / 2 - XI


def collar(fit, extra=0.0, techo=0.0):
    oy, oz = OPEN_Y - fit, OPEN_Z - fit
    tube = cq.Workplane("YZ", origin=(XI, 0, 0)).center(uy, uz).rect(2 * oy, 2 * oz).extrude(WALL)
    tab = (cq.Workplane("YZ", origin=(XI - 1.2, 0, 0)).center(uy + OPEN_Y + 0.45, uz)
           .rect(1.0 + 2 * fit, 2 * OPEN_Z + 2.0).extrude(1.2))                 # pestaña interior, solo arriba
    tab = tab.union(cq.Workplane("YZ", origin=(XI - 1.2, 0, 0)).center(uy + oy / 2 + 0.1, uz)
                    .rect(oy + 0.2, 2 * oz).extrude(1.2))                       # une la pestaña con el tubo
    body = tube.union(tab)
    if techo > 0:   # techo hacia adentro sobre el conector (sin paredes: al lado del USB están los botones B y R)
        y0 = uy + (USB_H + 2 * USB_CL + extra) / 2
        body = body.union(cq.Workplane("YZ", origin=(XI - techo, 0, 0)).center(y0 + 0.45, uz)
                          .rect(0.9, 2 * oz).extrude(techo + 0.01))
    slot = (cq.Workplane("YZ", origin=(XI - 2, 0, 0)).center(uy, uz)
            .rect(USB_H + 2 * USB_CL + extra, USB_W + 2 * USB_CL + extra).extrude(WALL + 4)
            .edges("|X").fillet((USB_H + 2 * USB_CL + extra) / 2 - 0.05))
    # por debajo del conector, la pestaña no baja: ahí está la placa de la XIAO
    return body.cut(slot)


OUT = os.environ.get("HG_OUT", os.path.dirname(os.path.abspath(__file__)))
for fit, extra, techo, name in ((0.07, 0.5, 0.0, "holgura_05"), (0.07, 0.8, 0.0, "holgura_08"),
                                (0.07, 0.5, 3.0, "holgura_05_tunel_largo")):
    c = collar(fit, extra, techo)
    if os.environ.get("HG_ARMADO"):
        cq.exporters.export(c, os.path.join(OUT, f"armado_collar_{name}.stl"), tolerance=0.01, angularTolerance=0.1)
    # para imprimir: cara exterior (x = L/2) sobre la cama
    p = c.translate((-L / 2, -uy, -uz)).rotate((0, 0, 0), (0, 1, 0), 90)
    bb = p.val().BoundingBox()
    p = p.translate((0, 0, -bb.zmin))
    cq.exporters.export(p, os.path.join(OUT, f"HeatGuard_v6_Collar_USB_{name}.stl"), tolerance=0.01, angularTolerance=0.1)
    print(name, 'medidas', round(bb.xlen, 2), round(bb.ylen, 2), round(bb.zlen, 2))
