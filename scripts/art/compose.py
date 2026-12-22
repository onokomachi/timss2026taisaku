"""作品つき・作品なしの 2まいから、透明な背景＋影の webp を 作る（render.cjs から 呼ばれる）"""
import sys
import numpy as np
from PIL import Image
a, b, W, H, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
rd = lambda f: np.fromfile(f, np.float32).reshape(H, W, 4)[::-1]
A, B = rd(a), rd(b)
lum = lambda x: x[..., 0] * .3 + x[..., 1] * .59 + x[..., 2] * .11
def blur(x, r):
    n = max(1, int(r * 3)); k = np.exp(-.5 * (np.arange(-n, n + 1) / r) ** 2); k /= k.sum(); x = x.astype(np.float64)
    for ax in (0, 1):
        pad = [(0, 0), (0, 0)]; pad[ax] = (n, n)
        x = np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), ax, np.pad(x, pad, 'edge'))
    return x
m = np.clip(A[..., 3], 0, 1)
# 床の影：作品の画素を ぬいて ぼかす（輪かくの にじみを ふせぐ）
fl = 1 - m
floor = np.where(m > .01, 0, lum(A)); w = (m <= .01).astype(np.float32)
r = W / 260
fa = blur(floor, r) / np.maximum(blur(w, r), 1e-3)
ratio = np.clip(fa / np.maximum(blur(lum(B), r * 3), 1e-3), 0, 1)
sh = np.clip((1 - ratio) * .85 - .012, 0, .8)
sh *= np.clip(B[..., 3], 0, 1)  # 遠くの床（地平線）には 影を 出さない
yy, xx = np.mgrid[0:H, 0:W]
edge = np.minimum.reduce([xx / W, 1 - xx / W, yy / H, 1 - yy / H]); sh *= np.clip(edge / .10, 0, 1) ** .8
# 作品の色：画素のうち 作品の分だけを とり出す
col = np.where(m[..., None] > .02, (A[..., :3] - fl[..., None] * (fa[..., None] * np.array([.99, 1, 1.02]))) / np.maximum(m[..., None], .02), 0)
# ふちの 画素は、内がわの色で 塗る（黒い ふちどりを ふせぐ）
solid = (m > .97).astype(np.float64); den = blur(solid, 1.6)
near = np.dstack([blur(col[..., i] * solid, 1.6) / np.maximum(den, 1e-4) for i in range(3)])
col = np.where(((solid < 1) & (den > 1e-3))[..., None], near, col)
x = np.clip(col, 0, None) * .57; x = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); srgb = np.clip(x * 1.03, 0, 1) ** (1 / 2.2)
al = m + sh * fl
rgb = (srgb * m[..., None] + np.array([.30, .36, .46]) * (sh * fl)[..., None]) / np.maximum(al[..., None], 1e-4)
im = Image.fromarray((np.clip(np.dstack([rgb, al]), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
im.save(out, quality=88, method=6, alpha_quality=92); print(out)
