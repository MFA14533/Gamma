"""Optional maintenance step. Run with fontTools and Brotli before a release."""
from io import BytesIO
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
fonts = root / 'public' / 'fonts'
text_files = [root / "index.html", *root.glob("src/**/*.ts*"),
              *root.glob("src/**/*.css"), *root.glob("scripts/service-*.mjs"),
              *root.glob("dist/**/*.html")]
used = {ord(c) for file in text_files for c in file.read_text(encoding="utf-8")}
# Keep Latin, Latin Extended-A, combining marks, punctuation and currency
# for enquiry fields in addition to all characters in the rendered copy.
keep = (used | set(range(0x20, 0x180)) | set(range(0x300, 0x370))
        | set(range(0x2000, 0x2070)) | {0x20AC, 0x20BA, 0x20BF})
outputs = {}
for original in sorted(fonts.glob("font-*.ttf")):
    dest = original.with_suffix(".woff2")
    font = TTFont(original, recalcTimestamp=False)
    selected = keep.intersection(font.getBestCmap())
    opt = subset.Options()
    opt.hinting = False
    opt.layout_features = ["*"]
    worker = subset.Subsetter(options=opt)
    worker.populate(unicodes=selected)
    worker.subset(font)
    font.flavor = "woff2"
    output = BytesIO()
    font.save(output)
    output.seek(0)
    check = TTFont(output)
    actual = set(check.getBestCmap())
    assert selected <= actual, original
    assert all(ord(c) in actual for c in "ĞğÜüŞşİıÖöÇçÂâÎîÛû")
    assert check["name"].getDebugName(14) == TTFont(original)["name"].getDebugName(14)
    outputs[dest] = output.getvalue()
for dest, data in outputs.items():
    print(dest.name, dest.stat().st_size, "->", len(data))
    dest.write_bytes(data)
