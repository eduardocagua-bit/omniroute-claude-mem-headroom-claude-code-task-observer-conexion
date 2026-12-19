# grade.py in out [w h] : neon/violet "futurista" grade for real gym photos
import sys
import numpy as np
from PIL import Image, ImageOps
src, out = sys.argv[1], sys.argv[2]
W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (1200, 900)
im = ImageOps.fit(Image.open(src).convert('RGB'), (W, H), Image.LANCZOS)
a = np.asarray(im).astype(np.float32) / 255
lum = a @ np.array([.299, .587, .114], np.float32)
# contrast S-curve, darker mids
a = np.clip((a - .5) * 1.3 + .44, 0, 1)
# desaturate a bit, then split tone: shadows deep violet, highlights pink-white
gray = lum[..., None]
a = a * .7 + gray * .3
sh = np.array([.16, .04, .32]); hi = np.array([1., .86, .97])
t = gray ** .9
tone = sh * (1 - t) + hi * t
a = a * .68 + tone * .32
# smooth diagonal light: magenta from top-left, cyan from bottom-right (screen)
y, x = np.mgrid[0:H, 0:W].astype(np.float32)
d = (x / W + y / H) / 2
mag = np.clip(1 - d * 2.2, 0, 1)[..., None] * np.array([1, .18, .58])
cy = np.clip(d * 2.2 - 1.2, 0, 1)[..., None] * np.array([.2, .95, 1])
light = (mag + cy) * .45
a = 1 - (1 - a) * (1 - light)
# vignette
r = np.sqrt(((x - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2)
v = np.clip(1.15 - r * .55, .35, 1)[..., None]
a = a * v + np.array([.03, .015, .07]) * (1 - v)
Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(out, quality=82)
