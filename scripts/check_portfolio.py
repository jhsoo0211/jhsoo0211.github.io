"""Validate local portfolio assets and internal links (network-free)."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

root = Path(__file__).resolve().parents[1]
errors = []
count = 0
class Links(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.source = source
    def handle_starttag(self, tag, attrs):
        global count
        for name, value in attrs:
            if name not in ("href", "src", "poster") or not value:
                continue
            parsed = urlsplit(value.strip())
            if parsed.scheme or parsed.netloc or not parsed.path:
                continue
            pathname = unquote(parsed.path)
            dest = (root / pathname.lstrip("/") if pathname.startswith("/") else self.source.parent / pathname).resolve()
            if not dest.is_relative_to(root):
                errors.append(f"{self.source.relative_to(root)}: outside checkout {value}")
                continue
            if dest.is_dir():
                dest = dest / "index.html"
            count += 1
            if not dest.is_file() or dest.stat().st_size == 0:
                errors.append(f"{self.source.relative_to(root)}: missing or empty {value}")

for source in sorted(root.rglob("*.html")):
    if ".git" in source.parts:
        continue
    p = Links(source)
    p.feed(source.read_text(encoding="utf-8"))
    p.close()

if errors:
    print("\n".join(errors))
    raise SystemExit(1)
if count == 0:
    raise SystemExit("No local links checked")
print(f"Passed: {count} local links/assets checked")
