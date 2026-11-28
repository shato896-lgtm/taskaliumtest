# 相棒の3Dモデルを、アプリ用の軽い .glb にする（Blender で実行する）
#   "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P tools/pal3d.py -- [--src 素材フォルダ] [形態ID ...]
# 元のモデルは art/models/<形態>.glb（重いので git に入れない）。無ければ --src のフォルダから tools/pal3d.json の src の名前で写す
# 出力は src/assets/pals3d/<形態>.glb。向きをそろえ（頭が -x・上が +y・-1〜1 に収める）、ポリゴンを減らし、色の画像だけ残す
# 静止画（src/assets/pals/*.webp）は、このあと npm run build してから node tools/pal-stills.js で作る
import bpy, bmesh, json, os, sys, math, shutil, tempfile
import numpy as np
from mathutils import Euler, Matrix, Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
CFG = {k: v for k, v in json.load(open(os.path.join(ROOT, 'tools/pal3d.json'), encoding='utf-8')).items() if k != '_'}
MODELS, OUT = os.path.join(ROOT, 'art/models'), os.path.join(ROOT, 'src/assets/pals3d')
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
src_dir = args[args.index('--src') + 1] if '--src' in args else None
ids = [a for a in args if a in CFG] or list(CFG)
TRIS, TEX = 5000, 1024  # 既定のポリゴン数（三角形）と色の画像の辺


def find_image(mat):
    """材質の Base Color の元をたどって画像を探す"""
    if not mat or not mat.node_tree:
        return None
    nodes = mat.node_tree.nodes
    bsdf = next((n for n in nodes if n.type == 'BSDF_PRINCIPLED'), None)
    seen, stack = set(), [l.from_node for l in bsdf.inputs['Base Color'].links] if bsdf else []
    while stack:
        n = stack.pop()
        if n in seen:
            continue
        seen.add(n)
        if n.type == 'TEX_IMAGE' and n.image:
            return n.image
        stack += [l.from_node for i in n.inputs for l in i.links]
    imgs = [n.image for n in nodes if n.type == 'TEX_IMAGE' and n.image]
    return imgs[0] if imgs else None


def recolor(img, c):
    """色相をずらす・色を掛ける（同じ形で色違いの形態用）"""
    if not c.get('hue') and not c.get('tint'):
        return
    a = np.array(img.pixels[:], dtype=np.float32).reshape(-1, 4)
    rgb = a[:, :3]
    if c.get('hue'):  # YIQ で色相を回す
        t = math.radians(c['hue']); co, si = math.cos(t), math.sin(t)
        to = np.array([[.299, .587, .114], [.596, -.274, -.322], [.211, -.523, .312]], dtype=np.float32)
        rot = np.array([[1, 0, 0], [0, co, -si], [0, si, co]], dtype=np.float32)
        rgb = rgb @ (np.linalg.inv(to) @ rot @ to).T
    if c.get('tint'):
        rgb = rgb * np.array(c['tint'], dtype=np.float32)
    a[:, :3] = np.clip(rgb, 0, 1)
    img.pixels.foreach_set(a.ravel())


def drop_strays(bm):
    """体から離れて浮いている小さなかけら（元のモデルのごみ）を消す。体の範囲の中にある目などは残す"""
    bm.verts.ensure_lookup_table(); seen, isl = set(), []
    for v in bm.verts:
        if v.index in seen: continue
        stack, part = [v], []; seen.add(v.index)
        while stack:
            a = stack.pop(); part.append(a)
            for e in a.link_edges:
                b = e.other_vert(a)
                if b.index not in seen: seen.add(b.index); stack.append(b)
        isl.append(part)
    main = max(isl, key=len); lo = [min(v.co[i] for v in main) for i in range(3)]; hi = [max(v.co[i] for v in main) for i in range(3)]
    pad = [(hi[i] - lo[i]) * .05 for i in range(3)]
    for part in isl:
        if part is main or len(part) > len(bm.verts) * .1: continue
        ctr = [sum(v.co[i] for v in part) / len(part) for i in range(3)]
        if any(ctr[i] < lo[i] - pad[i] or ctr[i] > hi[i] + pad[i] for i in range(3)):
            bmesh.ops.delete(bm, geom=part, context='VERTS')


def build(k, c):
    src = os.path.join(MODELS, k + '.glb')
    if not os.path.exists(src):
        if not src_dir:
            print(f'SKIP {k}: {src} が無い（--src で素材フォルダを指定）'); return
        os.makedirs(MODELS, exist_ok=True); shutil.copyfile(os.path.join(src_dir, c['src']), src)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    tmp = os.path.join(tempfile.gettempdir(), 'pal3d_in.glb'); shutil.copyfile(src, tmp)  # 日本語のパスを避ける
    bpy.ops.import_scene.gltf(filepath=tmp)
    obs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    img = find_image(obs[0].active_material)
    # 1つにまとめて、置き方（親や回転）を頂点に焼き込む
    for o in obs:
        o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix()
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = ob = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    me = ob.data
    for r in ('rot', 'tilt'):
        me.transform(Euler([math.radians(v) for v in c.get(r, [0, 0, 0])]).to_matrix().to_4x4())
    bm = bmesh.new(); bm.from_mesh(me)
    size = max((max(v.co[i] for v in bm.verts) - min(v.co[i] for v in bm.verts)) for i in range(3))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=size * 1e-5)
    if c.get('loose'):
        drop_strays(bm)
    bm.to_mesh(me); bm.free()
    n = sum(len(p.vertices) - 2 for p in me.polygons)
    m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, c.get('tris', TRIS) / n); m.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier='d')
    # 中心を原点に、いちばん長い辺を 2 に
    vs = np.array([v.co[:] for v in me.vertices]); lo, hi = vs.min(0), vs.max(0)
    me.transform(Matrix.Diagonal((*(2 / (hi - lo).max(),) * 3, 1)) @ Matrix.Translation(Vector(-(lo + hi) / 2)))
    for p in me.polygons: p.use_smooth = True
    # 材質は色の画像だけ（金属・凹凸の画像は使わない）
    t = c.get('tex', TEX); img.scale(t, t); recolor(img, c)
    mat = bpy.data.materials.new(k); mat.use_nodes = True
    bsdf = mat.node_tree.nodes['Principled BSDF']; bsdf.inputs['Metallic'].default_value = 0; bsdf.inputs['Roughness'].default_value = 1
    tn = mat.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = img
    mat.node_tree.links.new(tn.outputs['Color'], bsdf.inputs['Base Color'])
    me.materials.clear(); me.materials.append(mat)
    os.makedirs(OUT, exist_ok=True); out = os.path.join(OUT, k + '.glb')
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_image_format='WEBP', export_image_quality=82,
                              export_texcoords=True, export_normals=True, export_tangents=False, export_materials='EXPORT', export_vertex_color='NONE',
                              export_animations=False, export_skins=False, export_morph=False, export_yup=True, export_apply=True, export_extras=False)
    quantize(out)
    print(f'OK {k} tris={sum(len(p.vertices) - 2 for p in me.polygons)} verts={len(me.vertices)} {os.path.getsize(out) // 1024}KB', flush=True)


def quantize(path):
    """頂点の数値を小さい整数にして約半分の大きさにする（glTF の KHR_mesh_quantization。位置 int16・法線 int8・UV uint16）"""
    b = open(path, 'rb').read()
    jl = int.from_bytes(b[12:16], 'little'); j = json.loads(b[20:20 + jl]); bin0 = b[20 + jl + 8:]
    def data(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32}[a['componentType']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
        return np.frombuffer(bin0, dtype=dt, count=a['count'] * n, offset=o).reshape(a['count'], n) if n > 1 else np.frombuffer(bin0, dtype=dt, count=a['count'], offset=o)
    prim = j['meshes'][0]['primitives'][0]; at = prim['attributes']
    parts, views, accs = [], [], []
    def add(arr, ctype, typ, norm, stride=None, target=34962, mm=None):
        off = sum(len(p) for p in parts); raw = arr.tobytes(); raw += b'\0' * (-len(raw) % 4); parts.append(raw)
        v = {'buffer': 0, 'byteOffset': off, 'byteLength': len(raw)}
        if stride: v['byteStride'] = stride
        if target: v['target'] = target
        views.append(v); a = {'bufferView': len(views) - 1, 'componentType': ctype, 'count': len(arr), 'type': typ}
        if norm: a['normalized'] = True
        if mm: a['min'], a['max'] = mm
        accs.append(a); return len(accs) - 1
    pos = np.clip(data(at['POSITION']), -1, 1); q = np.zeros((len(pos), 4), np.int16); q[:, :3] = np.round(pos * 32767)
    lo, hi = q[:, :3].min(0), q[:, :3].max(0)
    na = {'POSITION': add(q, 5122, 'VEC3', True, 8, mm=([int(x) / 32767 for x in lo], [int(x) / 32767 for x in hi]))}
    nr = np.zeros((len(pos), 4), np.int8); nr[:, :3] = np.round(np.clip(data(at['NORMAL']), -1, 1) * 127); na['NORMAL'] = add(nr, 5120, 'VEC3', True, 4)
    uv = data(at['TEXCOORD_0'])
    na['TEXCOORD_0'] = add(np.round(uv * 65535).astype(np.uint16), 5123, 'VEC2', True) if uv.min() >= 0 and uv.max() <= 1 else add(uv.astype(np.float32), 5126, 'VEC2', False)
    idx = data(prim['indices']); prim['indices'] = add(idx.astype(np.uint16 if idx.max() < 65536 else np.uint32), 5123 if idx.max() < 65536 else 5125, 'SCALAR', False, target=34963)
    prim['attributes'] = na
    for im in j.get('images', []):  # 画像はそのまま写す
        v = j['bufferViews'][im['bufferView']]; o = v.get('byteOffset', 0)
        parts.append(bin0[o:o + v['byteLength']] + b'\0' * (-v['byteLength'] % 4))
        views.append({'buffer': 0, 'byteOffset': sum(len(p) for p in parts[:-1]), 'byteLength': v['byteLength']}); im['bufferView'] = len(views) - 1
    j['bufferViews'], j['accessors'] = views, accs
    blob = b''.join(parts); j['buffers'] = [{'byteLength': len(blob)}]
    j['extensionsUsed'] = sorted(set(j.get('extensionsUsed', [])) | {'KHR_mesh_quantization'})
    j['extensionsRequired'] = sorted(set(j.get('extensionsRequired', [])) | {'KHR_mesh_quantization'})
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    out = b'glTF' + (2).to_bytes(4, 'little') + (12 + 8 + len(js) + 8 + len(blob)).to_bytes(4, 'little')
    out += len(js).to_bytes(4, 'little') + b'JSON' + js + len(blob).to_bytes(4, 'little') + b'BIN\0' + blob
    open(path, 'wb').write(out)


for k in ids:
    build(k, CFG[k])
