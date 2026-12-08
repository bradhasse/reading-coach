"""Generate the app icons: a single-storey lowercase 'a' — the letter form
this app teaches — in paper white on a deep teal rounded square.
Pure stdlib: supersampled 4x for smooth edges, then written as PNG by hand."""
import zlib, struct, os

BG   = (0x0E, 0x5C, 0x6B)
INK  = (0xFF, 0xFD, 0xF7)
STAR = (0xD9, 0x96, 0x2A)
SS   = 4   # supersample factor

def rounded(x, y, n, r):
    """inside a rounded square of side n with corner radius r?"""
    cx = min(max(x, r), n - r)
    cy = min(max(y, r), n - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r or (r <= x <= n - r) or (r <= y <= n - r)

def glyph(x, y, n):
    """single-storey 'a': a ring, plus a stem down its right side, plus a foot."""
    u = n / 100.0
    # the bowl: a ring centred at (43, 58)
    dx, dy = x - 42 * u, y - 58 * u
    d2 = dx * dx + dy * dy
    if (12 * u) ** 2 <= d2 <= (25 * u) ** 2:
        return True
    # the stem down the bowl's right side, a little taller than it
    if 61 * u <= x <= 72 * u and 27 * u <= y <= 83 * u:
        return True
    return False

def build(n):
    big = n * SS
    rows = []
    r = int(big * 0.235)
    for py in range(n):
        row = bytearray()
        for px in range(n):
            hits_bg = hits_ink = 0
            for sy in range(SS):
                for sx in range(SS):
                    X = px * SS + sx + 0.5
                    Y = py * SS + sy + 0.5
                    if not rounded(X, Y, big, r):
                        continue
                    hits_bg += 1
                    if glyph(X, Y, big):
                        hits_ink += 1
            total = SS * SS
            a = hits_bg / total
            ink = hits_ink / total
            # composite ink over bg, then bg over transparency
            if a == 0:
                row += bytes((0, 0, 0, 0))
            else:
                k = ink / a if a else 0
                col = tuple(int(round(BG[i] * (1 - k) + INK[i] * k)) for i in range(3))
                row += bytes((col[0], col[1], col[2], int(round(a * 255))))
        rows.append(bytes(row))
    return rows

def png(path, n):
    rows = build(n)
    raw = b''.join(b'\x00' + r for r in rows)
    def chunk(tag, data):
        c = struct.pack('>I', len(data)) + tag + data
        return c + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)
    out = b'\x89PNG\r\n\x1a\n'
    out += chunk(b'IHDR', struct.pack('>IIBBBBB', n, n, 8, 6, 0, 0, 0))
    out += chunk(b'IDAT', zlib.compress(raw, 9))
    out += chunk(b'IEND', b'')
    open(path, 'wb').write(out)
    print('%-28s %5d x %-4d %6d bytes' % (path, n, n, len(out)))

os.makedirs('icons', exist_ok=True)
for n, name in [(32, 'favicon-32.png'), (180, 'apple-touch-icon.png'),
                (192, 'icon-192.png'), (512, 'icon-512.png')]:
    png(os.path.join('icons', name), n)
