"""Clockwork players. The hands, valves and resonators follow the dispatched note."""

from math import cos, exp, pi, sin

import skia

from duet_picture import (
    CREAM,
    GOLD,
    INK,
    MINT,
    RED,
    WHITE,
    burst,
    disc,
    paint,
    polygon,
    rect,
)
from hit_picture import NIGHT, PINK

COLORS = {"Keys": MINT, "Horn": GOLD, "Bell": PINK}
SHADOW = {"Keys": 0xFF138A89, "Horn": 0xFFE77428, "Bell": 0xFFD64877}


def oval(c, x, y, rx, ry, ink):
    c.drawOval(skia.Rect.MakeLTRB(x - rx, y - ry, x + rx, y + ry), paint(ink))


def rod(c, a, b, width, ink):
    c.drawLine(*a, *b, paint(ink, width))
    for x, y in (a, b):
        disc(c, x, y, width / 2, ink)


def joint(c, a, b, col):
    rod(c, a, b, 28, INK)
    rod(c, a, b, 16, col)
    disc(c, *a, 16, INK)
    disc(c, *a, 8, CREAM)


def keybed(c, note, pulse, phase):
    rect(c, -135, 58, 270, 107, INK, 17)
    rect(c, -130, 63, 260, 95, RED, 11)
    rect(c, -118, 75, 236, 72, INK, 5)
    target = {"G": 0, "A": 1, "B": 2, "D": 4}.get(note)
    for j in range(7):
        push = 9 * pulse if target == j else 0
        rect(
            c,
            -115 + 33 * j,
            79 + push,
            31,
            64 - push,
            MINT if target == j else CREAM,
            3,
        )
    # Seven white keys, G through F.
    for j in (0, 1, 3, 4):
        rect(c, -92 + 33 * j, 77, 19, 37, INK, 4)
    for side in (-1, 1):
        active = target is not None and side == (-1 if target < 3 else 1)
        x = -100 + 33 * target if active else side * 83
        y = 99 - 42 * (1 - pulse) if active else 37 + 5 * phase
        elbow = (154 * side, 28)
        joint(c, (side * 94, -3), elbow, MINT)
        joint(c, elbow, (x, y), CREAM)
        for dx in (-11, 0, 11):
            rect(c, x + dx - 7, y + 2, 14, 22, INK, 6)
            rect(c, x + dx - 5, y + 3, 10, 18, CREAM, 5)
        disc(c, x, y, 21, INK)
        disc(c, x, y, 16, CREAM)


def brass(c, note, pulse, phase):
    c.save()
    c.translate(-5, 57 - 6 * pulse)
    c.rotate(-7 - 8 * pulse + 2 * phase)
    for size, ink in ((36, INK), (24, GOLD), (7, CREAM)):
        c.drawRoundRect(skia.Rect.MakeXYWH(-92, 0, 163, 70), 32, 32, paint(ink, size))
    rod(c, (-115, -1), (111, -1), 32, INK)
    rod(c, (-115, -1), (111, -1), 21, GOLD)
    rod(c, (-107, -5), (110, -5), 5, CREAM)
    for i in range(3):
        x = i * 32 - 60
        offset = 12 * pulse if (i == 0) == (note == "D") else 0
        rect(c, x - 10, -30 + offset, 20, 95, INK, 7)
        rect(c, x - 6, -30 + offset, 12, 89, CREAM, 5)
        rect(c, x - 13, -36 + offset, 26, 12, INK, 5)
    polygon(c, [(48, -16), (134, -72), (134, 72), (48, 14)], INK)
    polygon(c, [(56, -12), (131, -61), (131, 61), (56, 10)], GOLD)
    polygon(c, [(63, -9), (126, -49), (126, -26)], CREAM)
    for r, ink in ((72, INK), (65, CREAM), (57, RED), (37, INK)):
        oval(c, 134, 0, r * 0.43, r, ink)
    disc(c, 134, 0, 10 + 4 * pulse, GOLD)
    joint(c, (-93, -69), (-134, -23), GOLD)
    joint(c, (-134, -23), (-99, 13), CREAM)
    joint(c, (49, -53), (14, -62 + 12 * pulse), GOLD)
    rod(c, (14, -62 + 12 * pulse), (-18, -45 + 12 * pulse), 25, INK)
    rod(c, (14, -62 + 12 * pulse), (-18, -45 + 12 * pulse), 17, CREAM)
    disc(c, -91, 16, 19, INK)
    disc(c, -91, 16, 13, CREAM)
    c.restore()


def chime(c, note, pulse, phase):
    c.save()
    c.translate(0, 63)
    c.rotate(11 * pulse * (-1 if note == "B" else 1))
    disc(c, 0, -83, 23, INK)
    disc(c, 0, -83, 14, GOLD)
    for radius, ink in ((99, INK), (91, GOLD)):
        disc(c, 0, 9, radius, ink)
    oval(c, -37, -41, 17, 11, CREAM)
    rect(c, -123, 20, 246, 66, INK, 7)
    rect(c, -114, 23, 228, 18, CREAM, 9)
    rect(c, -108, 52, 216, 18, RED, 7)
    c.restore()
    for side in (-1, 1):
        hit = side == (-1 if note == "B" else 1)
        tip = (side * (164 - 57 * pulse * hit), 49 + 19 * phase)
        joint(c, (side * 82, -9), tip, PINK)
        disc(c, *tip, 24, INK)
        disc(c, *tip, 17, CREAM)


INSTRUMENTS = {"Keys": keybed, "Horn": brass, "Bell": chime}


def face(c, name, phase, pulse, blink, look):
    bright, shade = COLORS[name], SHADOW[name]
    c.save()
    c.translate(0, -98 - 10 * pulse + phase * 5)
    c.rotate(3 * phase + (5 if name == "Horn" else -5) * pulse)
    if name == "Bell":
        rod(c, (0, -56), (0, -117), 15, INK)
        c.save()
        c.translate(0, -117)
        c.rotate(phase * 120)
        for side in (-1, 1):
            oval(c, side * 33, 0, 32, 13, CREAM)
        disc(c, 0, 0, 13, RED)
        c.restore()
    else:
        tip = (phase * 16, -128)
        rod(c, (0, -68), tip, 11, INK)
        disc(c, *tip, 22, INK)
        disc(c, *tip, 16, RED if name == "Keys" else MINT)
        disc(c, tip[0] - 5, tip[1] - 6, 5, CREAM)
    for side in (-1, 1):
        rect(c, side * 115 - 18, -35, 36, 80, INK, 14)
        rect(c, side * 115 - 12, -30, 24, 68, shade, 10)
    r = {"Keys": 26, "Horn": 74, "Bell": 50}[name]
    rect(c, -118, -78, 236, 173, INK, r)
    rect(c, -111, -72, 222, 160, shade, r - 5)
    rect(c, -111, -72, 222, 145, bright, r - 5)
    rect(c, -95, -55, 190, 107, INK, 35)
    rect(c, -86, -48, 172, 87, NIGHT, 31)
    for side in (-1, 1):
        x = side * 40 + look
        if blink:
            rect(c, x - 15, -13, 30, 7, CREAM, 3)
        else:
            oval(c, x, -12, 14 + 3 * pulse, 24 + 3 * pulse, CREAM)
            disc(c, x + look * 0.6, -10, 8, INK)
            disc(c, x + look * 0.6 + 2, -14, 3, WHITE)
        rect(c, side * 67 - 10, 13, 20, 7, RED, 3)
    if pulse > 0.45 and name == "Horn":
        disc(c, 0, 18, 11, GOLD)
        disc(c, 0, 18, 6, INK)
    else:
        path = skia.Path()
        path.moveTo(-16, 13)
        path.quadTo(0, 28 + 9 * pulse, 16, 13)
        c.drawPath(path, paint(CREAM, 5))
    c.restore()


def musician(c, name, x, y, scale, local, note, phase, index):
    c.save()
    c.translate(x, y)
    c.scale(scale, scale)
    pulse = exp(-4.5 * phase) if note else 0
    sway = sin(pi * 2 * local + index * 2.1)
    oval(c, 0, 195, 155, 15, 0x66000000)
    for side in (-1, 1):
        joint(c, (side * 59, 104), (side * 68, 174), CREAM)
        rect(c, side * 70 - 38, 159, 76, 38, INK, 16)
        rect(c, side * 70 - 33, 164, 66, 24, COLORS[name], 11)
    rect(c, -106, -38, 212, 186, INK, 39)
    rect(c, -98, -31, 196, 167, SHADOW[name], 31)
    rect(c, -89, -24, 178, 147, COLORS[name], 24)
    c.translate(0, -6 * pulse)
    face(
        c,
        name,
        sway,
        pulse,
        (local + 0.35 * index) % 2.63 < 0.085,
        cos(local * 3 + index) * 6,
    )
    INSTRUMENTS[name](c, note, pulse, sway)
    c.restore()


def sparks(c, x, y, phase, accent):
    # Scatter the accent behind the player and settle before the next beat.
    for j in range(13):
        angle = 2 * pi * j / 13 + phase * 0.33
        radius = 158 + 92 * (1 - (1 - phase) ** 3)
        c.save()
        c.translate(x + cos(angle) * radius, y + sin(angle) * radius * 0.84)
        c.rotate(phase * 125 + j * 29)
        burst(
            c,
            (20 if j % 2 else 14) * (1 - phase) ** 0.65,
            accent if j % 2 else CREAM,
            4,
        )
        c.restore()
