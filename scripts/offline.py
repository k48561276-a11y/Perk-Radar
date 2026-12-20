"""Package the audited standalone snapshot, never a working directory."""
from hashlib import sha256
from pathlib import Path
import json
import re
import zipfile

root = Path(__file__).resolve().parents[1]
html = (root / "dist/pages.html").read_bytes()
data = json.loads(re.search(br'<script id="seed" type="application/json">(.*?)</script>', html, re.S)[1])
if data["news"] or any(s in html for s in (
        b'SMTP_PASSWORD=', b'WECOM_WEBHOOK=', b'RADAR_WEBHOOK=', b'file:///C:', b'/radar.json',
        b'webhook/send?key=', b'/Users/', b'ghp_', b'github_pat_')):
    raise ValueError("Review snapshot for private content")
if len({x["id"] for x in data["items"]}) != len(data["items"]):
    raise ValueError("Duplicate ID")
dest = root / "docs/Perk-Radar.zip"
notice = """Perk Radar · AI 福利雷达
解压后打开 Perk-Radar.html。收藏和本机周榜保存在浏览器。
Open Perk-Radar.html. Links require Internet. This snapshot does not run background checks.
Hourly setup, source files and updates    https://github.com/k48561276-a11y/Perk-Radar
See LICENSE. Browser dependency notices are embedded in the document.
"""
with zipfile.ZipFile(dest, "w", zipfile.ZIP_DEFLATED) as package:
    for name, data in (("Perk-Radar.html", html), ("LICENSE", (root / "LICENSE").read_bytes()),
                       ("README.txt", notice.encode("utf-8-sig"))):
        info = zipfile.ZipInfo(name)
        info.compress_type = zipfile.ZIP_DEFLATED
        package.writestr(info, data)
with zipfile.ZipFile(dest) as package:
    if package.testzip():
        raise ValueError("Invalid ZIP")
digest = sha256(dest.read_bytes()).hexdigest()
(root / "docs/SHA256SUMS.txt").write_bytes(f"{digest}  Perk-Radar.zip\n".encode())
print(digest, dest.stat().st_size)
