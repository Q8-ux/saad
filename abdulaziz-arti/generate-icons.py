import math, struct, zlib
from pathlib import Path
root=Path(__file__).resolve().parent
def png(n):
    def chunk(t,d): return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    rows=[]
    for iy in range(n):
        y=(iy+.5)*512/n; row=bytearray([0])
        for ix in range(n):
            x=(ix+.5)*512/n; c=(37,46,41)
            if 74<x<438 and 74<y<438 and min(x-74,438-x,y-74,438-y)<7: c=(173,139,80)
            if ((x-253)/129)**2+((y-254)/108)**2<=1 and not (((x-344)/60)**2+((y-317)/48)**2<1): c=(223,197,141)
            for a,b in [(173,250),(202,197),(260,184),(320,206)]:
                if (x-a)**2+(y-b)**2<15**2: c=(37,46,41)
            dx,dy=114,-187; t=((x-246)*dx+(y-322)*dy)/(dx*dx+dy*dy)
            if 0<=t<=1 and abs((x-246)*dy-(y-322)*dx)/math.hypot(dx,dy)<8: c=(248,245,238)
            if ((x-231)/22)**2+((y-347)/18)**2<1: c=(248,245,238)
            row.extend(c)
        rows.append(bytes(row))
    return b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>2I5B',n,n,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(rows),9))+chunk(b'IEND',b'')
for n in (192,512): (root/f'icon-{n}.png').write_bytes(png(n))
