"""
Single-File Deploy Bundler untuk Addin's Pixel World.
Menggabungkan index.html, styles.css, semua file JS, dan 11 gambar PNG (Base64)
menjadi SATU file mandiri di deploy/index.html siap upload ke GitHub Pages / Netlify / Vercel.
"""
import base64
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS_DIR = os.path.join(ROOT, "assets")
DEPLOY_DIR = os.path.join(ROOT, "deploy")
os.makedirs(DEPLOY_DIR, exist_ok=True)


def read_text(rel_path):
    with open(os.path.join(ROOT, rel_path), "r", encoding="utf-8") as f:
        return f.read()


def png_data_uri(filename):
    path = os.path.join(ASSETS_DIR, filename)
    with open(path, "rb") as f:
        b64 = base64.b64encode(f.read()).decode("ascii")
    return f"data:image/png;base64,{b64}"


def build():
    html = read_text("index.html")
    css = read_text("styles.css")

    # 1. Embed semua PNG di styles.css sebagai Base64 data URI
    png_files = [f for f in os.listdir(ASSETS_DIR) if f.lower().endswith(".png")]
    uri_map = {name: png_data_uri(name) for name in png_files}

    for name, uri in uri_map.items():
        css = css.replace(f'url("assets/{name}")', f'url("{uri}")')
        css = css.replace(f"url('assets/{name}')", f"url('{uri}')")
        css = css.replace(f"url(assets/{name})", f"url({uri})")

    # 2. Gabungkan seluruh script sesuai urutan eksekusi & embed PNG di world.js
    js_files = [
        "profile-data.js",
        "js/audio.js",
        "js/music.js",
        "js/sprites.js",
        "js/world.js",
        "js/ui.js",
        "js/main.js",
    ]
    js_chunks = []
    for rel in js_files:
        code = read_text(rel)
        if rel == "js/world.js":
            for name, uri in uri_map.items():
                code = code.replace(f'"assets/{name}"', f'"{uri}"')
                code = code.replace(f"'assets/{name}'", f"'{uri}'")
        # Cegah tag penutup script merusak HTML inline
        code = code.replace("</script>", "<\\/script>")
        js_chunks.append(f"/* === {rel} === */\n{code}")

    bundled_js = "\n\n".join(js_chunks)

    # 3. Ganti <link rel="stylesheet" href="styles.css..."> dengan <style> inline
    html = re.sub(
        r'<link\s+rel="stylesheet"\s+href="styles\.css[^"]*"\s*/?>',
        lambda _: f"<style>\n{css}\n  </style>",
        html,
        count=1,
    )

    # 4. Hapus semua tag <script src="..."> lokal dan gantikan dengan 1 <script> inline
    script_block_re = re.compile(
        r'(?:\s*<script\s+src="(?:profile-data\.js[^"]*|js/[^"]+)"[^>]*></script>)+',
        re.MULTILINE,
    )
    html, count = script_block_re.subn(
        lambda _: f"\n  <script>\n{bundled_js}\n  </script>",
        html,
        count=1,
    )
    if count == 0:
        raise RuntimeError("Gagal menemukan blok tag <script> di index.html")

    out_path = os.path.join(DEPLOY_DIR, "index.html")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(html)

    size_kb = os.path.getsize(out_path) / 1024
    print(f"BERHASIL! File tunggal siap deploy dibuat: {out_path} ({size_kb:.1f} KB)")
    print(f"Total aset PNG ter-embed: {len(uri_map)} file")


if __name__ == "__main__":
    build()
