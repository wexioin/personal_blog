from pathlib import Path
import re
import shutil

root = Path(__file__).resolve().parents[1] / "app"

def remove_tree(path: Path) -> None:
    if not path.exists():
        return
    for child in sorted(path.rglob("*"), reverse=True):
        if child.is_file() or child.is_symlink():
            child.unlink()
        elif child.is_dir():
            child.rmdir()
    path.rmdir()

# These routes need a server. The public site is the reading pages.
remove_tree(root / "api")
remove_tree(root / "write")
shutil.copyfile(Path(__file__).resolve().parent / "actions-stub.ts", root / "actions.ts")

for page in root.rglob("page.tsx"):
    text = page.read_text()
    if "generateStaticParams" not in text:
        continue
    text = re.sub(r"export const dynamicParams = .*?\n", "", text)
    text = text.replace(
        "export function generateStaticParams",
        "export const dynamicParams = false;\n\nexport function generateStaticParams",
        1,
    )
    page.write_text(text)
