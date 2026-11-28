import pathlib
import re
import urllib.request

directory = pathlib.Path("public/fonts")
agent = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"
for name, family in [("space-grotesk", "Space+Grotesk"), ("inter", "Inter")]:
    request = urllib.request.Request(f"https://fonts.googleapis.com/css2?family={family}:wght@400..700&display=swap", headers={"User-Agent": agent})
    with urllib.request.urlopen(request) as response:
        css = response.read().decode()
    latin = css.rsplit("/* latin */", 1)[-1]
    url = re.search(r"url\(([^)]+\.woff2)\)", latin).group(1)
    urllib.request.urlretrieve(url, directory / f"{name}.woff2")
