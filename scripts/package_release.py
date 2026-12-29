"""Package both downloads from the exact checkout used for the static site."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
stage = root / "stage"
dist = root / "dist"
dist.mkdir(exist_ok=True)


def collect(folder):
    files = {}
    for item in folder.rglob("*"):
        if item.is_symlink():
            raise SystemExit(f"Unexpected symlink at {item}")
        if item.is_file():
            files[item.relative_to(folder).as_posix()] = item
    return files


def pack(label, files):
    output = dist / f"Golem-Factory-{label}.zip"
    with ZipFile(output, "w") as bundle:
        for name, path in sorted(files.items()):
            entry = ZipInfo(name, date_time=(2026, 12, 29, 0, 0, 0))
            entry.external_attr = 0o100644 << 16
            bundle.writestr(entry, path.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(output) as bundle:
        if sorted(bundle.namelist()) != sorted(files):
            raise SystemExit(f"Unexpected paths in {output}")
        for name, item in files.items():
            if item.read_bytes() != bundle.read(name):
                raise SystemExit(f"Archive mismatch for {name}")
    print(f"Verified all {len(files)} files in {output.name}")
    return f"{sha256(output.read_bytes()).hexdigest()}  {output.name}\n"


game = collect(stage)
required = {"index.html", "index.js", "style.css", "NOTICE.txt", "media/foundry.png"}
if missing := required - game.keys():
    raise SystemExit(f"Missing game files {sorted(missing)}")
rules = {name: path.read_bytes() for name, path in collect(root / "src/rules").items()}
if not rules or rules != {name: path.read_bytes() for name, path in collect(stage / "rules").items()}:
    raise SystemExit("Rebuild the Nexus documents from src/rules")

source = {}
for directory in ("src", "scripts", "evidence"):
    for name, path in collect(root / directory).items():
        source[directory + "/" + name] = path
for name in (
    "package.json", "README.md", "build.mjs", "package.sh", "qa.mjs", "systems.mjs",
    "bake.cjs", "bake.js", "packed.cjs", "screencheck.cjs", "endtoend.cjs",
    "webqa.sh", "screencheck.sh", "embed.sh",
):
    source[name] = root / name
for name, path in game.items():
    if name != "index.js" and not name.startswith("rules/"):
        source["stage/" + name] = path

checksums = pack("HTML5", game) + pack("Source", source)
(dist / "SHA256SUMS").write_text(checksums, encoding="utf-8")
print(checksums, end="")
