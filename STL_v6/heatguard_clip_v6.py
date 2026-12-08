"""HeatGuard Clip v6 (provisoria): XIAO ESP32-C6 soldada sobre una placa perforada, sin TP4056, carcasa compacta.
La placa perforada (10 x 12 agujeros, 25,4 x 30,5 mm) lleva la XIAO y las resistencias, el transistor y el diodo.
Basada en la v4 (cierre a presión, ganchos para las placas y guías internas).

Genera con CadQuery (python3 heatguard_clip_v6.py):
  HeatGuard_v6_Tapa_Frontal.stl   cara frontal sobre la cama
  HeatGuard_v6_Base_Trasera.stl   dorso sobre la cama
  HeatGuard_v6_Boton_Tapa.stl     tapa del botón de hidratación (imprimir con la cara superior sobre la cama)

Pensada para PLA en Creality Hi (boquilla 0,4; capa 0,2): holguras de 0,4 mm por lado en placas y 0,25 en el cierre.

Ejes (mm): X largo, Z alto (+Z = pared superior), Y espesor (cara frontal en -Y, dorso en +Y).
Mismo dorso que la v3 en posición de agujeros: los accesorios de la v3 (clip de chaleco y placa de casco)
se atornillan desde afuera con M2 x 8 a los tres pilares ciegos de la base.
"""
import math
import os
import cadquery as cq

# ───────── Medidas generales ─────────
L, H = 74.0, 48.0                 # exterior: largo (X) y alto (Z); el alto lo fija la batería de 50 x 40
FRONT, BACK = -10.0, 12.0         # caras frontal y trasera → espesor 22 (el módulo vibrador va bajo la batería)
WALL = 2.0
R_OUT = 4.0
SPLIT = 0.5                       # plano de unión tapa / base
XI, ZI = L / 2 - WALL, H / 2 - WALL   # caras interiores: x = ±35, z = ±22
FI, BI = FRONT + WALL, BACK - WALL    # cara interior frontal (-8) y trasera (10)
CL = 0.4                          # holgura por lado para placas y piezas

# Cierre a presión: ceja de la base que entra 5 mm en la tapa, con lengüetas tipo puente (sujetas por los dos
# extremos). Bajo cada una hay una ranura que se imprime como puente, sin soportes; la lengüeta flexa hacia
# adentro en el plano de impresión (deformación ~2 %, dentro de lo que aguanta el PLA).
LIP_H, LIP_T, LIP_C = 7.0, 2.0, 0.2        # ceja de 2 mm que entra 7 mm en la tapa
SNAP_H, SNAP_SLIT = 5.5, 1.0
BARB_RUN = 0.35                   # cara de retención empinada (~65°): sujeta más fuerte, se abre haciendo palanca        # alto de la lengüeta y ranura bajo ella
# espesor y diente por lengüeta (en SNAPS); la ranura de la tapa termina justo donde el diente cruza la pared,
# así el diente tira las dos mitades una contra otra y no queda juego
GROOVE = 0.9                      # profundidad de la ranura en la pared de la tapa

# ───────── Piezas (posición y medidas; cambiar aquí si una pieza real es distinta) ─────────
# Distribución de izquierda a derecha (vista de frente): cámara del sensor | MPU6050 (abajo), LEDs y módulo vibrador (arriba) |
# placa perforada con la XIAO (USB-C a la pared derecha). La batería va en la base, centrada.
DIV_X0 = -XI + 20.0                                                      # tabique de la cámara del sensor
DIV_X1 = DIV_X0 + 1.6
# Placa perforada: 8 x 12 agujeros, 1,6 mm, sobre cuatro apoyos de 2 mm (soldaduras hacia la tapa)
PB_COLS = 8
PB = dict(x0=XI - 0.3 - PB_COLS * 2.54, x1=XI - 0.3, z0=-17.5, z1=-17.5 + 30.48, yf=FI + 2.0, yb=FI + 3.6)
# XIAO ESP32-C6 soldada con pines macho: plástico de 2,5 mm entre la placa perforada y la XIAO. Filas de pines en
# las filas superior y 7.ª de la placa; el USB-C (cara de componentes, hacia el dorso) sobresale 1,6 mm del borde.
_row_top = PB['z1'] - 1.27
_xc_z = _row_top - 7.62
XIAO = dict(x0=PB['x1'] + 1.63 - 21.0, x1=PB['x1'] + 1.63, z0=_xc_z - 8.9, z1=_xc_z + 8.9,
            yf=PB['yb'] + 2.5, yb=PB['yb'] + 3.5)
MPU = dict(x0=DIV_X1 + 2.1, x1=DIV_X1 + 22.1, z0=-19.0, z1=-2.8, yf=-8.0, yb=-6.4)   # GY-521 medido: 20 x 16,2 x 1,6
MPU_HOLE_D = 3.0                  # dos agujeros, en las esquinas del borde largo inferior (lado opuesto a los pines)
SENSOR_C = (-XI + 10.0, -1.0)      # centro de la rejilla (y del chip del sensor)
# AHT20 + BMP280 (módulo morado de ~15,5 x 16, 4 pines VCC GND SCL SDA en un borde): vertical y centrado sobre la
# rejilla, sensores hacia el frente, pines abajo. Se mete primero el extremo superior bajo la pestaña y se baja el de
# los pines. (Medidas de catálogo: confirmar con el módulo en mano.)
HTU = dict(x0=SENSOR_C[0] - 7.75, x1=SENSOR_C[0] + 7.75, z0=-9.0, z1=7.0, yf=-6.0, yb=-4.4)
_mc = (MPU['x0'] + MPU['x1']) / 2
LEDS = [(_mc - 5.0, 5.3), (_mc + 5.0, 5.3)]                              # LED de estado RGB y LED de batería (5 mm)
# Módulo vibrador PWM (placa de ~23 x 21 x 1,6 con motor plano de Ø10 x 2,7; ~5 mm en total; pines VCC GND IN):
# sobre los LEDs, con el motor hacia la batería. Dos agujeros de Ø3 a 15 mm en el borde superior (supuesto).
VIB = dict(x0=_mc - 11.5, x1=_mc + 11.5, z0=-2.0, z1=19.0, y0=-1.6, t=1.6, h=5.0, pitch=15.0, hole_d=3.0, hole_in=2.5)

# Interruptor grande con soporte metálico de 20 mm con agujeros en los extremos (pernos a 14,6 mm entre centros)
SW = dict(cx=XI - 11.5, cy=-3.75, body=(10.0, 7.0, 7.5), bracket=20.0, pitch=14.6, hole_d=2.2,
          lever=(3.0, 2.0), travel=2.5, slot_w=3.5)        # ranura: largo 6,1, ancho 3,5
# Botón de hidratación: pulsador 6 x 6 (alto 5 con el vástago) bajo una tapa impresa de 10 x 7
BTN = dict(cx=SENSOR_C[0], cy=-3.85, cap=(10.0, 7.4), tact=6.0)
BAT = dict(x0=-25.4, x1=25.4, z=20.75, t=6.0)                            # bahía para LiPo 50 x 40 x 6, centrada
SCREWS = [(-30.5, 16.0), (-30.5, -16.0), (30.5, 16.0)]                   # pilares para accesorios (nuevas posiciones)


# ───────── Utilidades ─────────
def box(x0, x1, y0, y1, z0, z1):
    return cq.Workplane().box(x1 - x0, y1 - y0, z1 - z0).translate(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))


def rbox_xz(x0, x1, y0, y1, z0, z1, r):
    """Caja con las aristas paralelas a Y redondeadas (esquinas vistas de frente)."""
    b = box(x0, x1, y0, y1, z0, z1)
    return b.edges("|Y").fillet(r) if r > 0 else b


def cyl(axis, c, r, a0, a1):
    """Cilindro a lo largo de 'Y' (c = (x, z)) o de 'Z' (c = (x, y)) entre a0 y a1."""
    if axis == 'Y':
        s = cq.Solid.makeCylinder(r, a1 - a0, cq.Vector(c[0], a0, c[1]), cq.Vector(0, 1, 0))
    elif axis == 'X':                                  # c = (y, z)
        s = cq.Solid.makeCylinder(r, a1 - a0, cq.Vector(a0, c[0], c[1]), cq.Vector(1, 0, 0))
    else:
        s = cq.Solid.makeCylinder(r, a1 - a0, cq.Vector(c[0], c[1], a0), cq.Vector(0, 0, 1))
    return cq.Workplane(obj=s)


def U(*objs):
    out = objs[0]
    for o in objs[1:]:
        out = out.union(o)
    return out


def text_on(s, size, center, y, depth, inside):
    """Texto en un plano paralelo a la cara frontal. inside=True: legible desde el interior (+Y)."""
    plane = cq.Plane(origin=(center[0], y, center[1]),
                     xDir=(-1, 0, 0) if inside else (1, 0, 0),
                     normal=(0, 1, 0) if inside else (0, -1, 0))
    return cq.Workplane(plane).text(s, size, depth, halign='center', valign='center', font='Sans', kind='bold')


def wedge_x(x0, x1, pts_yz):
    """Prisma a lo largo de X con perfil dado en (y, z)."""
    return (cq.Workplane("YZ", origin=(x0, 0, 0)).polyline(pts_yz).close().extrude(x1 - x0))


# ───────── 1. Carcasa entera y división ─────────
outer = box(-L / 2, L / 2, FRONT, BACK, -H / 2, H / 2).edges().fillet(R_OUT)
inner = box(-XI, XI, FI, BI, -ZI, ZI).edges().fillet(R_OUT - WALL)
shell = outer.cut(inner)
tapa = shell.intersect(box(-L, L, -30, SPLIT, -H, H))
base = shell.intersect(box(-L, L, SPLIT, 30, -H, H))


# ───────── 2. Cierre a presión ─────────
def ring(inset_out, thick, y0, y1):
    """Anillo pegado a las paredes interiores: cara exterior a 'inset_out' de la pared, espesor 'thick'."""
    o = rbox_xz(-XI + inset_out, XI - inset_out, y0, y1, -ZI + inset_out, ZI - inset_out, max(R_OUT - WALL - inset_out, 0.3))
    i = rbox_xz(-XI + inset_out + thick, XI - inset_out - thick, y0 - 1, y1 + 1,
                -ZI + inset_out + thick, ZI - inset_out - thick, max(R_OUT - WALL - inset_out - thick, 0.3))
    return o.cut(i)


LIP_Y0 = SPLIT - LIP_H
lip = ring(LIP_C, LIP_T, LIP_Y0, SPLIT + 0.01)
lip_root = ring(0.0, LIP_C + LIP_T, SPLIT, BI - BAT['t'] - 0.15)   # une la ceja a las paredes de la base (hasta la batería)
# la ceja se interrumpe donde hay piezas junto a la pared
for c in [box(-XI - 1, DIV_X0 + 1.0, -20, 5, ZI - 3, ZI + 1),          # botón (arriba, cámara del sensor)
          box(SW['cx'] - 11.0, XI + 1, -20, 5, ZI - 3, ZI + 1),        # interruptor (arriba)
          box(XI - 3, XI + 1, -20, 5, PB['z0'] - 1.0, ZI + 1.0),          # placa perforada, XIAO y USB-C (derecha)
          box(-XI - 1, -XI + 3, -20, 5, -8.0, 8.0),                    # sensor y ventilación lateral (izquierda)
          box(-XI - 1, DIV_X0, -20, 5, -ZI - 1, -ZI + 3)]:             # ventilación inferior
    lip = lip.cut(c)


def snap(u0, length, d, t, barb_h):
    """Lengüeta tipo puente sobre la pared inferior (z = -d), de u0 a u0 + length, con el diente al centro.
    t: espesor de la parte que flexa; barb_h: cuánto sobresale el diente.
    Devuelve (cortes en la ceja, diente, ranura en la tapa) en coordenadas de la pared inferior."""
    zo = -(d - LIP_C)               # cara exterior de la ceja
    zi = zo + LIP_T                 # cara interior
    y_top = LIP_Y0
    y_bot = LIP_Y0 + SNAP_H
    u1 = u0 + length
    uc = (u0 + u1) / 2
    cuts = [box(u0, u1, y_bot, y_bot + SNAP_SLIT, zo - 0.5, zi + 0.5)]                  # ranura (se imprime como puente)
    if t < LIP_T:
        cuts.append(box(u0, u1, y_top - 1, y_bot, zo + t, zi + 0.5))                    # adelgaza la lengüeta
    # Diente: rampa de entrada desde la punta de la ceja y cara de retención a ~45° (se puede volver a abrir)
    hw = min(5.0, length / 2 - 3.0)
    barb = wedge_x(uc - hw, uc + hw, [(y_top + 0.05, zo + 0.05), (y_top + 1.0, zo - barb_h),
                                      (y_top + 1.6, zo - barb_h), (y_top + 1.6 + BARB_RUN, zo + 0.05)])
    # donde la cara de retención cruza la pared de la tapa (z = -d)
    y_hit = y_top + 1.6 + BARB_RUN * (barb_h - LIP_C) / (barb_h + 0.05)
    groove = box(uc - hw - 0.6, uc + hw + 0.6, y_top - 0.3, y_hit - 0.05, -d - GROOVE, -d + 0.05)
    # refuerzos en los dos extremos de la lengüeta: la ceja se engruesa 1 mm hacia adentro cerca de la raíz
    ribs = U(box(u0 - BUTT_L, u0, SPLIT - BUTT_H, SPLIT + 0.01, zi - 0.01, zi + BUTT_T),
             box(u1, u1 + BUTT_L, SPLIT - BUTT_H, SPLIT + 0.01, zi - 0.01, zi + BUTT_T))
    return U(*cuts), barb, groove, ribs


BUTT_L, BUTT_H, BUTT_T = 3.0, 4.0, 1.2
SNAPS = [  # (pared, centro a lo largo de la pared, largo, espesor, diente)  deformación ≈ 12·diente·espesor/largo² ≈ 2 %
    ('abajo', DIV_X0 + 11.5, 22.0, 1.3, 0.7), ('abajo', DIV_X0 + 35.5, 22.0, 1.3, 0.7),
    ('arriba', DIV_X0 + 13.8, 24.0, 1.3, 0.8)]
for wall, c, ln, t_s, b_s in SNAPS:
    d = ZI if wall in ('abajo', 'arriba') else XI
    # u a lo largo de la pared en el sistema local (pared inferior); después se rota
    if wall == 'abajo':
        rot, u0 = 0, c - ln / 2
    elif wall == 'arriba':
        rot, u0 = 180, -c - ln / 2
    elif wall == 'derecha':
        rot, u0 = -90, c - ln / 2
    else:
        rot, u0 = 90, -c - ln / 2
    cuts, barb, groove, ribs = snap(u0, ln, d, t_s, b_s)
    cuts, barb, groove, ribs = (o.rotate((0, 0, 0), (0, 1, 0), rot) for o in (cuts, barb, groove, ribs))
    ribs = ribs.intersect(box(-XI + 2.5, XI - 2.5, -20, 20, -ZI + 2.5, ZI - 2.5) if wall in ('derecha', 'izquierda')
                          else box(-XI + 2.5, XI - 2.5, -20, 20, -ZI - 1, ZI + 1))
    ribs = ribs.cut(U(box(DIV_X0 - 0.4, DIV_X1 + 0.4, -20, 20, -ZI - 1, ZI + 1),                   # tabique del sensor
                      box(PB['x0'] - 1.0, XI + 1, -20, 20, PB['z0'] - CL - 0.6, XIAO['z1'] + CL + 0.6)))  # placa perforada
    lip = lip.cut(cuts).union(barb).union(ribs)
    tapa = tapa.cut(groove)

lip_root = lip_root.cut(box(XI - 3, XI + 1, SPLIT - 1, SPLIT + 6, XIAO['z0'] - 1.0, XIAO['z1'] + 1.0))   # XIAO y su USB-C
base = base.union(lip).union(lip_root)


# ───────── 3. Aberturas (ambas mitades) ─────────
def through_cuts():
    cuts = []
    for x in (-XI + 5.0, -XI + 10.0, -XI + 15.0):                      # ventilación inferior (cámara del sensor)
        cuts.append(box(x - 0.8, x + 0.8, -4.5, 4.5, -H / 2 - 1, -ZI + 0.5))
    for z in (-6.0, -2.0, 2.0, 6.0):                                    # ventilación lateral izquierda
        cuts.append(box(-L / 2 - 1, -XI + 0.5, -4.5, 4.5, z - 0.8, z + 0.8))
    cuts.append(box(-5, 5, SPLIT - 1.0, SPLIT + 1.0, -H / 2 - 1, -H / 2 + 1.0))   # muesca para abrir (uña o destornillador)
    return U(*cuts)


tc = through_cuts()
tapa = tapa.cut(tc)
base = base.cut(tc)


# ───────── 4. Tapa frontal: piezas y guías ─────────
def hook(edge, a, along, side, y_b, width=4.0, over_b=0.5):
    """Gancho sobre la cara interior frontal que retiene el borde de una placa.
    edge: posición del borde (con holgura) en el eje 'a' ('x' o 'z'); along: centro en el otro eje;
    side: +1 si la placa está hacia +a; y_b: cara trasera de la placa."""
    t = 1.4
    p0, p1 = (edge - side * t, edge) if side > 0 else (edge, edge - side * t)
    p0, p1 = min(p0, p1), max(p0, p1)
    top = y_b + 1.2
    post = box(p0, p1, FI - 0.01, top, along - width / 2, along + width / 2) if a == 'x' else \
        box(along - width / 2, along + width / 2, FI - 0.01, top, p0, p1)
    over = CL + over_b                      # sobresale over_b sobre la placa
    face = edge if side > 0 else edge
    prof = [(y_b + 0.05, face), (y_b + 0.05, face + side * over), (top, face)]   # (y, a): rampa hacia +Y
    if a == 'x':
        lipw = (cq.Workplane("XY").polyline([(prof[0][1], prof[0][0]), (prof[1][1], prof[1][0]), (prof[2][1], prof[2][0])])
                .close().extrude(width).translate((0, 0, along - width / 2)))
    else:
        lipw = (cq.Workplane("YZ").polyline([(prof[0][0], prof[0][1]), (prof[1][0], prof[1][1]), (prof[2][0], prof[2][1])])
                .close().extrude(width).translate((along - width / 2, 0, 0)))
    return post.union(lipw)


def standoff(x, z, y_top, r=1.4):
    return cyl('Y', (x, z), r, FI - 0.01, y_top)


def outline(x0, x1, z0, z1, h=0.4, w=0.5):
    """Contorno en relieve sobre la cara interior frontal (dónde va una pieza)."""
    o = box(x0, x1, FI - 0.01, FI + h, z0, z1)
    return o.cut(box(x0 + w, x1 - w, FI - 1, FI + 1, z0 + w, z1 - w))


POCKET = 0.6
post_adds = []          # se agregan después de los cortes (texto dentro de los rebajes)


def pocket(x0, x1, z0, z1, txt=None, cx=None, cz=None, size=1.4):
    """Rebaje de 0,6 mm en la cara interior donde se pega una pieza suelta, con su nombre en relieve en el fondo."""
    cuts.append(box(x0, x1, FI - POCKET, FI + 0.01, z0, z1))
    if txt:
        post_adds.append(text_on(txt, size, ((x0 + x1) / 2 if cx is None else cx, (z0 + z1) / 2 if cz is None else cz),
                                 FI - POCKET, 0.3, inside=True))


def label(s, cx, cz, size=1.6):
    return text_on(s, size, (cx, cz), FI, 0.4, inside=True)


adds, cuts = [], []

# Tabique de la cámara del sensor (con paso de cables a la altura del canal)
adds.append(box(DIV_X0, DIV_X1, FI - 0.01, SPLIT, -ZI + LIP_C + LIP_T + 0.3, ZI - LIP_C - LIP_T - 0.3))

# LEDs: agujeros y tubos porta-LED
for x, z in LEDS:
    cuts.append(cyl('Y', (x, z), 2.65, FRONT - 1, FI + 0.1))
    t = cyl('Y', (x, z), 3.8, FI - 0.01, -3.6).cut(cyl('Y', (x, z), 2.65, FI - 1, 0))
    adds.append(t)

# Rejilla hexagonal del sensor + anillo grabado
p = 3.0
for i in range(-4, 5):
    for j in range(-4, 5):
        dx = i * p + (p / 2 if j % 2 else 0)
        dz = j * p * 0.866
        if math.hypot(dx, dz) <= 4.0:
            cuts.append(cyl('Y', (SENSOR_C[0] + dx, SENSOR_C[1] + dz), 1.1, FRONT - 1, FI + 0.1))
cuts.append(cyl('Y', SENSOR_C, 6.4, FRONT - 1, FRONT + 0.6).cut(cyl('Y', SENSOR_C, 5.6, FRONT - 2, FRONT + 2)))

# Logo grabado 0,7 mm (rellenar con pintura para que se lea)
cuts.append(text_on("HEATGUARD CLIP", 4.0, (0.0, 15.5), FRONT, -0.7, inside=False))

# Placa perforada: cuatro apoyos de 2 mm en las esquinas, dos ganchos en el borde izquierdo y uno en el inferior. A la derecha la sujetan la ceja de la base y el USB-C.
P = PB
for x in (P['x0'] + 1.3, P['x1'] - 1.3):
    for z in (P['z0'] + 1.3, P['z1'] - 1.3):
        adds.append(box(x - 1.25, x + 1.25, FI - 0.01, P['yf'] - 0.05, z - 1.25, z + 1.25))
for z in (P['z0'] + 6.0, P['z1'] - 6.0):
    adds.append(hook(P['x0'] - CL, 'x', z, +1, P['yb'], width=4.0, over_b=0.5))
adds.append(hook(P['z0'] - CL, 'z', (P['x0'] + P['x1']) / 2, +1, P['yb'], width=4.0, over_b=0.5))
adds.append(outline(P['x0'] - CL, P['x1'] + CL, P['z0'] - CL, P['z1'] + CL))
X = XIAO
uz, uy = (X['z0'] + X['z1']) / 2, X['yb'] + 1.63                    # USB-C en la cara de componentes (hacia el dorso)
# La XIAO entra en la pared: el borde de la placa queda dentro de un rebaje de la pared y el USB-C, al ras de la cara
# exterior, en una abertura a su medida (molde): así la ESP queda fija y el cable entra hasta el fondo.
USB_W, USB_H, USB_CL = 8.94, 3.26, 0.1                              # carcasa del conector USB-C de la XIAO
usb_cut = (cq.Workplane("YZ", origin=(XI - 1.0, 0, 0)).center(uy, uz)
           .rect(USB_H + 2 * USB_CL, USB_W + 2 * USB_CL).extrude(L / 2 + 1 - (XI - 1.0))
           .edges("|X").fillet((USB_H + 2 * USB_CL) / 2 - 0.05))
usb_cut = usb_cut.union(box(L / 2 - 0.5, L / 2 + 1, uy - 2.9, uy + 2.9, uz - 6.0, uz + 6.0))   # rebaje de 0,5 para el enchufe
cuts.append(usb_cut)
cuts.append(box(XI - 1.0, X['x1'] + 0.15, X['yf'] - 0.15, X['yb'] + 0.15, X['z0'] - 0.2, X['z1'] + 0.2))   # borde de la placa

# MPU6050 (GY-521): apoyada en la cara interior; dos pernos que entran en sus agujeros (esquinas del borde inferior)
# y dos ganchos a la altura de la placa
M = MPU
for x in (M['x0'] + 2.0, M['x1'] - 2.0):
    z = M['z0'] + 2.0
    adds.append(cyl('Y', (x, z), MPU_HOLE_D / 2 - 0.25, FI, M['yb'] + 0.8))      # perno Ø2,5
adds.append(hook(M['x0'] - CL + 0.25, 'x', (M['z0'] + M['z1']) / 2, +1, M['yb'], over_b=0.6))   # 0,15 mm de holgura por lado
adds.append(hook(M['x1'] + CL - 0.25, 'x', (M['z0'] + M['z1']) / 2, -1, M['yb'], over_b=0.6))

# Sensor AHT10: cuatro apoyos en las esquinas (el chip queda a 0,4 mm de la rejilla), pestaña fija sobre el extremo
# del chip y dos ganchos laterales junto a los pines
S = HTU
for x in (S['x0'] + 0.9, S['x1'] - 0.9):
    for z in (S['z0'] + 1.0, S['z1'] - 1.0):
        adds.append(box(x - 0.9, x + 0.9, FI - 0.01, S['yf'] - 0.05, z - 1.0, z + 1.0))
zt = S['z1'] + CL
adds.append(box(SENSOR_C[0] - 4.0, SENSOR_C[0] + 4.0, FI - 0.01, S['yb'] + 1.2, zt, zt + 1.4))        # tope superior
adds.append(box(SENSOR_C[0] - 4.0, SENSOR_C[0] + 4.0, S['yb'] + 0.2, S['yb'] + 1.2, zt - 0.8, zt + 0.01))  # pestaña
for edge, side in ((S['x0'] - CL, +1), (S['x1'] + CL, -1)):
    adds.append(hook(edge, 'x', -4.0, side, S['yb'], width=4.0, over_b=0.5))

# Módulo vibrador: dos pilares con perno en sus agujeros (borde superior) y dos apoyos en el borde inferior, por fuera
# de los tubos de los LEDs y por encima del canal de cables
V_ = VIB
for dx in (-V_['pitch'] / 2, V_['pitch'] / 2):
    xh, zh = (V_['x0'] + V_['x1']) / 2 + dx, V_['z1'] - V_['hole_in']
    adds.append(cyl('Y', (xh, zh), 2.6, FI - 0.01, V_['y0']))
    adds.append(cyl('Y', (xh, zh), V_['hole_d'] / 2 - 0.2, V_['y0'] - 0.1, V_['y0'] + V_['t'] + 0.6))
for xs in (V_['x0'] + 0.5, V_['x1'] - 0.5):
    adds.append(box(xs - 1.25, xs + 1.25, FI - 0.01, V_['y0'], V_['z0'] + 3.25, V_['z0'] + 5.75))


# Canal de cables: de la cámara del sensor a la XIAO, entre la antena y el MPU6050
for z in (-2.1, 1.0):
    adds.append(box(DIV_X1, PB['x0'] - 2.0, FI - 0.01, FI + 1.4, z, z + 0.6))
cuts.append(box(DIV_X0 - 0.5, DIV_X1 + 0.5, FI + 0.4, SPLIT + 0.1, -2.6, 1.8))   # paso por el tabique (abierto hasta arriba)

# Interruptor grande: ranura de la palanca, alojamiento y dos pilares con perno para las orejas
sx, sy = SW['cx'], SW['cy']
lw, lt = SW['lever']
cuts.append(box(sx - lw / 2 - SW['travel'] / 2 - 0.3, sx + lw / 2 + SW['travel'] / 2 + 0.3,
                sy - SW['slot_w'] / 2, sy + SW['slot_w'] / 2, ZI - 0.5, H / 2 + 1))
for dx in (-SW['pitch'] / 2, SW['pitch'] / 2):
    adds.append(cyl('Z', (sx + dx, sy), 1.9, ZI - 1.0, ZI + 0.01))                  # pilar Ø3,8 (1 mm)
    adds.append(cyl('Z', (sx + dx, sy), SW['hole_d'] / 2 - 0.15, ZI - 3.0, ZI))     # perno Ø1,9 (largo 2)

# Botón de hidratación: ranura abierta hacia la unión, rebaje para la pestaña de la tapa y alojamiento del pulsador
bx, by = BTN['cx'], BTN['cy']
cw, cd = BTN['cap']
tower = box(bx - 5.6, bx + 5.6, FI - 0.01, -0.6, 12.4, ZI + 0.01)
tower = tower.cut(box(bx - 6.4, bx + 6.4, by - cd / 2 - 0.2, 2, 20.0, ZI + 0.01))     # rebaje de la pestaña
tower = tower.cut(box(bx - 2.1, bx + 2.1, by - 3.5, 2, 17.7, 20.1))                   # vástago
tower = tower.cut(box(bx - 3.35, bx + 3.35, by - 3.35, 2, 14.0, 17.75))               # pulsador 6 x 6 (alto 3,5)
tower = tower.cut(box(bx - 2.6, bx + 2.6, by - 2.6, 2, 12.0, 14.1))                   # patas y cables
adds.append(tower)
cuts.append(box(bx - cw / 2 - 0.3, bx + cw / 2 + 0.3, by - cd / 2 - 0.2, SPLIT + 1, ZI - 0.5, H / 2 + 1))  # ranura del botón
cuts.append(box(bx - 6.4, bx + 6.4, by - cd / 2 - 0.2, SPLIT + 1, 20.0, ZI + 0.01))

tapa = tapa.union(U(*adds)).cut(U(*cuts))
if post_adds:
    tapa = tapa.union(U(*post_adds))


# ───────── 5. Base trasera ─────────
badds, bcuts = [], []
badds.append(box(DIV_X0, DIV_X1, SPLIT, BI - BAT['t'] - 0.2, -ZI + 1.8, ZI - 1.8))   # tabique (hasta la batería)
bcuts.append(box(DIV_X0 - 0.5, DIV_X1 + 0.5, SPLIT - 0.1, 3.0, -2.6, 1.8))        # paso de cables

# Bahía de la batería: paredes bajas (3 mm), 1 mm de holgura total por lado
B = BAT
bay = rbox_xz(B['x0'] - 1.2, B['x1'] + 1.2, BI - 3.0, BI + 0.01, -B['z'] - 1.2, B['z'] + 1.2, 1.5)
bay = bay.cut(rbox_xz(B['x0'], B['x1'], BI - 4, BI + 1, -B['z'], B['z'], 0.8))
bay = bay.cut(box(B['x0'] + 8, B['x1'] - 8, BI - 4, BI + 1, B['z'] - 1, B['z'] + 3))   # salida de los cables
badds.append(bay)

bcuts.append(usb_cut)                                            # USB-C de la XIAO (carga y programación)

# Pilares ciegos para los accesorios (tornillo M2 x 8 desde el accesorio)
for x, z in SCREWS:
    badds.append(cyl('Y', (x, z), 2.6, BI - 4.0, BI + 0.01))
    bcuts.append(cyl('Y', (x, z), 0.85, BI - 3.5, BACK + 1))

base = base.union(U(*badds)).cut(U(*bcuts))
base = base.cut(tc)              # la ceja y la bahía no deben tapar las aberturas


# ───────── 6. Tapa del botón ─────────
cap_top = box(bx - cw / 2, bx + cw / 2, by - cd / 2, by + cd / 2, ZI, H / 2 + 1.5).edges("|Z").fillet(1.2)
cap_top = cap_top.faces(">Z").edges().fillet(0.8)
flange = box(bx - 6.0, bx + 6.0, by - cd / 2, by + cd / 2, ZI - 1.0, ZI)
stem = cyl('Z', (bx, by), 1.5, 19.3, ZI - 0.99)
cap = cap_top.union(flange).union(stem)


# ───────── 7. Exportación (orientadas para imprimir) ─────────
OUT = os.environ.get("HG_OUT", os.path.dirname(os.path.abspath(__file__)))
os.makedirs(OUT, exist_ok=True)
# tapa: cara frontal en la cama (rotar +90° en X: y → z) ; base: dorso en la cama (rotar -90° en X)
tapa_p = tapa.rotate((0, 0, 0), (1, 0, 0), 90).translate((0, 0, -FRONT))
base_p = base.rotate((0, 0, 0), (1, 0, 0), -90).translate((0, 0, BACK))
cap_p = cap.rotate((0, 0, 0), (1, 0, 0), 180).translate((0, 0, H / 2 + 1.5))
def export_clean(obj, path):
    """STL limpio: se quitan triángulos sueltos del teselado y se cierran agujeros mínimos."""
    cq.exporters.export(obj, path, tolerance=0.02, angularTolerance=0.15)
    try:
        import trimesh
        m = trimesh.load(path, force='mesh')
        m.merge_vertices()
        parts = m.split(only_watertight=False)
        m = max(parts, key=lambda c: len(c.faces))
        trimesh.repair.fill_holes(m)
        trimesh.repair.fix_normals(m)
        m.export(path)
    except ImportError:
        pass


for obj, name in ((tapa_p, "HeatGuard_v6_Tapa_Frontal"), (base_p, "HeatGuard_v6_Base_Trasera"), (cap_p, "HeatGuard_v6_Boton_Tapa")):
    export_clean(obj, os.path.join(OUT, name + ".stl"))
    cq.exporters.export(obj, os.path.join(OUT, name + ".step"))
# en posición de armado (para revisar y para el visor)
cq.exporters.export(tapa, os.path.join(OUT, "armado_tapa.stl"), tolerance=0.02, angularTolerance=0.15)
cq.exporters.export(base, os.path.join(OUT, "armado_base.stl"), tolerance=0.02, angularTolerance=0.15)
cq.exporters.export(cap, os.path.join(OUT, "armado_boton.stl"), tolerance=0.02, angularTolerance=0.15)
print("OK", OUT)
