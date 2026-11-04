"""Assemble the Jonty export from capture.json.
Usage: python3 -I assemble.py <capture.json> <repo dir> <out dir>
"""
import base64, csv, glob, html, json, os, re, shutil, sys

cap_path, repo, out = sys.argv[1:4]
tools = os.path.dirname(os.path.abspath(__file__))
pages = json.load(open(cap_path))
if os.path.exists(out):
    shutil.rmtree(out)
for d in ["assets/css", "assets/js", "assets/images", "shared", "pages", "aspnet/Pages", "preview"]:
    os.makedirs(os.path.join(out, d), exist_ok=True)

# ---------- assets ----------
css = glob.glob(os.path.join(repo, "dist/assets/*.css"))
assert len(css) == 1
shutil.copy(css[0], os.path.join(out, "assets/css/hd-site.css"))
shutil.copy(os.path.join(tools, "hd-extras.css"), os.path.join(out, "assets/css/hd-extras.css"))
shutil.copy(os.path.join(tools, "hd-site.js"), os.path.join(out, "assets/js/hd-site.js"))
logos = {}
for name in ["logo.png", "logo-reversed.png"]:
    src = os.path.join(repo, "src/assets", name)
    shutil.copy(src, os.path.join(out, "assets/images", name))
    logos[open(src, "rb").read()] = "/assets/images/" + name
shutil.copy(os.path.join(repo, "public/favicon.ico"), os.path.join(out, "assets/images/favicon.ico"))

def fix_images(s):
    def repl(m):
        data = base64.b64decode(m.group(2))
        if data not in logos:
            raise SystemExit("unknown inline image")
        return 'src="' + logos[data] + '"'
    s = re.sub(r'src="data:image/(png|jpeg);base64,([^"]+)"', repl, s)
    s = re.sub(r'src="/assets/[^"]*logo-reversed[^"]*"', 'src="/assets/images/logo-reversed.png"', s)
    s = re.sub(r'src="/assets/logo[^"]*\.png"', 'src="/assets/images/logo.png"', s)
    return s

header = fix_images(pages[0]["header"])
footer = fix_images(pages[0]["footer"])
whatsapp = pages[0]["whatsapp"]

# ---------- page titles and descriptions ----------
idx = open(os.path.join(repo, "index.html")).read()
home_title = html.unescape(re.search(r"<title>(.*?)</title>", idx).group(1)).replace(" — ", " | ")
home_desc = html.unescape(re.search(r'name="description" content="(.*?)"', idx).group(1))

def short(t, n=155):
    t = re.sub(r"\s+", " ", t).strip()
    if len(t) <= n:
        return t
    cut = t[:n].rsplit(" ", 1)[0].rstrip(",.;:")
    return cut + "..."

def meta(p):
    if p["route"] == "/":
        return home_title, home_desc
    title = p.get("title") or (short(p["h1"], 60) + " | Handyman Direct")
    return title, short(p["firstP"])

def file_part(route):
    return "index" if route == "/" else route.strip("/")

HEAD = """<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="/assets/images/favicon.ico">
<link rel="stylesheet" href="/assets/css/hd-site.css">
<link rel="stylesheet" href="/assets/css/hd-extras.css">"""
SCRIPT = '<script src="/assets/js/hd-site.js"></script>'

open(os.path.join(out, "shared/head.html"), "w").write(
    "<!-- Put inside <head>, after the page's own <title> and meta description. -->\n" + HEAD + "\n")
open(os.path.join(out, "shared/header.html"), "w").write(
    "<!-- Site header: goes at the top of <body> in the master page. -->\n" + header + "\n")
open(os.path.join(out, "shared/footer.html"), "w").write(
    "<!-- Site footer, floating WhatsApp button and script: go at the end of <body> in the master page. -->\n"
    + footer + "\n" + whatsapp + "\n" + SCRIPT + "\n")

# ---------- content fragments, ASP.NET pages, preview pages ----------
rows = []
master_preview_tpl = """<!doctype html>
<html lang="en">
<head>
<title>{title}</title>
<meta name="description" content="{desc}">
{head}
</head>
<body>
<div class="min-h-screen flex flex-col bg-background">
{header}
{main}
{footer}
</div>
{whatsapp}
{script}
</body>
</html>
"""

def preview_path(route):
    return os.path.join(out, "preview", route.strip("/"), "index.html")

exported = {p["route"] for p in pages}

def relativise(s, here):
    base = os.path.dirname(here)
    def link(m):
        attr, url = m.group(1), m.group(2)
        path, _, rest = url.partition("?")
        if path.startswith("/assets/"):
            return f'{attr}="{os.path.relpath(os.path.join(out, path.lstrip("/")), base)}"'
        if path in exported:
            return f'{attr}="{os.path.relpath(preview_path(path), base)}"'
        return m.group(0)
    s = re.sub(r'(href|src)="(/[^"]*)"', link, s)
    def opt(m):
        path = m.group(1)
        return f'<option value="{os.path.relpath(preview_path(path), base)}"' if path in exported else m.group(0)
    return re.sub(r'<option value="(/[^"]*)"', opt, s)

for p in pages:
    title, desc = meta(p)
    main = p["main"]
    fp = file_part(p["route"])
    frag = os.path.join(out, "pages", fp + ".html")
    os.makedirs(os.path.dirname(frag), exist_ok=True)
    open(frag, "w").write(f"<!-- {p['route']} | title: {title} -->\n{main}\n")

    aspx = os.path.join(out, "aspnet/Pages", ("Default" if fp == "index" else fp) + ".aspx")
    os.makedirs(os.path.dirname(aspx), exist_ok=True)
    open(aspx, "w").write(
        f'<%@ Page Title="{title.replace(chr(34), chr(39))}" MetaDescription="{desc.replace(chr(34), chr(39))}" Language="C#" '
        f'MasterPageFile="~/Site.Master" AutoEventWireup="true" %>\n\n'
        f'<asp:Content ID="MainContent" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">\n{main}\n</asp:Content>\n')

    pp = preview_path(p["route"])
    os.makedirs(os.path.dirname(pp), exist_ok=True)
    full = master_preview_tpl.format(title=html.escape(title), desc=html.escape(desc), head=HEAD, header=header,
                                     main=main, footer=footer, whatsapp=whatsapp, script=SCRIPT)
    open(pp, "w").write(relativise(full, pp))
    rows.append([p["route"], "pages/" + fp + ".html", "aspnet/Pages/" + ("Default" if fp == "index" else fp) + ".aspx", title, desc])

# ---------- master page ----------
master = f"""<%@ Master Language="C#" AutoEventWireup="true" %>
<!DOCTYPE html>
<html lang="en">
<head runat="server">
    <title></title>
{HEAD}
    <asp:ContentPlaceHolder ID="head" runat="server" />
</head>
<body>
    <form id="form1" runat="server">
        <div class="min-h-screen flex flex-col bg-background">
{header}
            <asp:ContentPlaceHolder ID="ContentPlaceHolder1" runat="server" />
{footer}
        </div>
{whatsapp}
    </form>
    {SCRIPT}
</body>
</html>
"""
open(os.path.join(out, "aspnet/Site.Master.example"), "w").write(master)

with open(os.path.join(out, "page-list.csv"), "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["route", "content_fragment", "aspx_page", "title", "meta_description"])
    w.writerows(rows)

# ---------- links that point outside the 97 exported pages ----------
outside = {}
for p in pages + [{"main": header + footer + whatsapp, "route": "(header/footer)"}]:
    for url in re.findall(r'href="(/[^"#]*)', p["main"]):
        path = url.split("?")[0]
        if path not in exported and not path.startswith("/assets/"):
            outside.setdefault(path, set()).add(url if "?" not in url else path + "?...")
json.dump({k: sorted(v) for k, v in sorted(outside.items())}, open(os.path.join(tools, "outside-links.json"), "w"), indent=1)
print("pages", len(rows), "| links outside the export:", ", ".join(sorted(outside)))
