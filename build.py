"""Generates index.html and work/*.html from content.json. Run: python3 build.py"""
import json, html
from pathlib import Path

C = json.loads(Path("content.json").read_text())
e = html.escape

ALT = {
    "map": "A map drawn as filled and hollow squares with scattered cross marks for water.",
    "ring": "A circular chart built from hundreds of small outlined circles.",
    "stitch": "A leafy branch in cross-stitch on a visible grid.",
    "land": "Two mountain ridges and a moon drawn in short horizontal lines.",
    "ten": "A pixel counter that climbs from 1 to 10, then shows YEARS as confetti falls.",
    "shop": "A kirana store drawn in pixels: a KIRANA CLUB sign ringed with bulbs, a striped awning, stocked shelves, a counter with jars, grain sacks and a shopper walking past.",
    "truck": "A goods truck loaded with sacks driving along a road, drawn in pixels, with a dotted route leading to a location pin.",
    "waffle": "A pink pixel waffle on a plate, with butter, red strawberry slices, syrup dripping over the edge and steam rising.",
    "reel": "A pixel film strip scrolling past a large play button, with sparkles twinkling around it.",
}
MARK = {
    "square": '<rect width="10" height="10" style="fill:var(--accent)"/>',
    "circle": '<circle cx="5" cy="5" r="4" style="fill:none;stroke:var(--accent)" stroke-width="1.4"/>',
    "cross": '<path d="M1 1L9 9M9 1L1 9" style="stroke:var(--accent)" stroke-width="1.6"/>',
    "dash": '<rect y="4" width="10" height="2" style="fill:var(--accent)"/>',
    "grid": '<g style="fill:var(--accent)"><rect width="2" height="2"/><rect x="4" width="2" height="2"/><rect x="8" width="2" height="2"/><rect y="4" width="2" height="2"/><rect x="8" y="4" width="2" height="2"/><rect y="8" width="2" height="2"/><rect x="4" y="8" width="2" height="2"/><rect x="8" y="8" width="2" height="2"/><rect x="4" y="4" width="2" height="2"/></g>',
}
LAYOUT = [("span-7", ""), ("span-5", " drop"), ("span-5", ""), ("span-7", "")]

LOGO = ('<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><rect width="5" height="5" style="fill:var(--accent)"/>'
        '<rect x="6.5" y="6.5" width="5" height="5" style="fill:var(--accent)"/><rect x="13" width="5" height="5" style="fill:var(--accent)"/>'
        '<rect y="13" width="5" height="5" style="fill:var(--accent)"/><rect x="13.5" y="13.5" width="4" height="4" style="fill:none;stroke:var(--accent)"/></svg>')

def mark(m): return f'<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">{MARK[m]}</svg>'

def jsonld(obj):
    return '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False).replace("</", "<\\/") + "</script>"

def person():
    return {"@type": "Person", "@id": C["site_url"] + "/#person", "name": C["full_name"],
            "jobTitle": ["Product Designer", "UI/UX Designer", "Creative Designer"],
            "description": C["lede"], "url": C["site_url"] + "/", "image": C["site_url"] + "/og.png",
            "email": "mailto:" + C["email"],
            "worksFor": {"@type": "Organization", "name": "FarMart"},
            "address": {"@type": "PostalAddress", "addressLocality": "Gurugram", "addressRegion": "Haryana", "addressCountry": "IN"},
            "knowsAbout": ["Product design", "UI/UX design", "Interaction design", "Design systems", "Prototyping", "Visual design", "Motion design", "Brand identity", "AI-assisted design and prototyping"],
            "sameAs": [u for n, u in C["socials"]]}

def head(title, desc, root, path="/", image="/og.png", ld=None):
    url = C["site_url"] + path
    img = C["site_url"] + image
    ld_html = jsonld({"@context": "https://schema.org", "@graph": ld}) if ld else ""
    return head_inner(title, desc, root).replace("__OG__", f"""<link rel="canonical" href="{url}">
<meta name="author" content="{e(C['full_name'])}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:locale" content="en_IN">
{ld_html}
<meta property="og:url" content="{url}">
<meta property="og:site_name" content="Abhishek Yadav">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(title)}">
<meta name="twitter:image" content="{img}">
<meta name="twitter:title" content="{e(title)}">
<meta name="twitter:description" content="{e(desc)}">""")

def head_inner(title, desc, root):
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#1B1621">
<script>
  (function () {{ var t = null; try {{ t = localStorage.getItem('theme'); }} catch (e) {{}}
    if (!(t === 'dark' || t === 'light' || (t === 'ember' && localStorage.getItem('ember') === 'true'))) t = 'dark';
    document.documentElement.setAttribute('data-theme', t); }})();
  window.themeColors = function () {{
    var s = getComputedStyle(document.documentElement), g = function (n) {{ return s.getPropertyValue('--' + n).trim(); }};
    return {{ page: g('page'), ink: g('ink'), meta: g('meta'), field: g('field'), mark: g('mark'), soft: g('soft'), deep: g('deep'),
      accent: g('accent'), night: g('night'), footer: g('footer-bg'), ta: g('t-a'), tb: g('t-b'), tc: g('t-c'), td: g('t-d'), dark: g('scheme') === 'dark' }};
  }};
</script>
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:type" content="website">
__OG__
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500&family=Geist+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&family=Noto+Sans+Devanagari:wght@400;500&display=swap">
<link rel="stylesheet" href="{root}assets/styles.css">
<script>window.va = window.va || function () {{ (window.vaq = window.vaq || []).push(arguments); }}; window.si = window.si || function () {{ (window.siq = window.siq || []).push(arguments); }};</script>
<script defer src="/_vercel/insights/script.js"></script>
<script defer src="/_vercel/speed-insights/script.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
"""

def nav(home):
    pre = "" if home else "/"
    return f"""<header class="nav" id="nav">
  <a class="logo" href="/">{LOGO}{e(C['name'])}</a>
  <nav class="nav-links" aria-label="Main">
    <a href="{pre}#work">Work</a>
    <a href="{pre}#about">About</a>
    <a href="/resume">Resume</a>
    <button class="theme-toggle" type="button" data-sound-toggle aria-pressed="false" aria-label="Turn sound on">
      <svg class="spk" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 6h3l4-4h2v14H9l-4-4H2z" fill="currentColor"/><g class="waves"><rect x="13" y="7" width="2" height="4" fill="currentColor"/><rect x="15" y="4" width="2" height="10" fill="currentColor"/></g><g class="mute"><rect x="12" y="6" width="2" height="2" fill="currentColor"/><rect x="14" y="8" width="2" height="2" fill="currentColor"/><rect x="16" y="10" width="2" height="2" fill="currentColor"/><rect x="16" y="6" width="2" height="2" fill="currentColor"/><rect x="12" y="10" width="2" height="2" fill="currentColor"/></g></svg>
    </button>
    <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch colour theme">
      <svg class="sun" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><rect x="6" y="6" width="6" height="6" fill="currentColor"/><rect x="8" y="0" width="2" height="3" fill="currentColor"/><rect x="8" y="15" width="2" height="3" fill="currentColor"/><rect x="0" y="8" width="3" height="2" fill="currentColor"/><rect x="15" y="8" width="3" height="2" fill="currentColor"/><rect x="2" y="2" width="2" height="2" fill="currentColor"/><rect x="14" y="2" width="2" height="2" fill="currentColor"/><rect x="2" y="14" width="2" height="2" fill="currentColor"/><rect x="14" y="14" width="2" height="2" fill="currentColor"/></svg>
      <svg class="moon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M7 1h5v2H9v2H7v8h2v2h3v2H7v-2H5v-2H3V5h2V3h2z" fill="currentColor"/><rect x="12" y="11" width="4" height="2" fill="currentColor"/><rect x="14" y="9" width="2" height="2" fill="currentColor"/></svg>
    </button>
    <a class="btn-line" href="{pre}#contact"><span class="cta-full">Get in touch</span><span class="cta-short">Contact</span></a>
  </nav>
</header>
"""

def phone_attr():
    import base64
    return base64.b64encode((C["phone"] + "|" + C["phone_label"]).encode()).decode()[::-1]

def footer(root):
    socials = "\n".join(f'        <a href="{e(u)}" rel="me">{e(n)}</a>' for n, u in C["socials"])
    return f"""<div class="band"><canvas data-pattern="band" data-instant aria-hidden="true"></canvas></div>
<footer class="footer" id="contact">
  <div class="garden" data-garden hidden><canvas aria-hidden="true"></canvas><p class="garden-text" data-garden-text></p></div>
  <div>
    <h2>Have a project in mind?</h2>
    <a class="email" href="mailto:{e(C['email'])}">{e(C['email_label'])}</a>
    <a class="phone" data-phone="{phone_attr()}" href="/resume">Phone number on the resume</a>
  </div>
  <div class="foot-row">
    <div class="socials">
{socials}
    </div>
    <div class="socials">
      <button class="linkbtn" type="button" data-voice-open>Talk to my AI</button>
      <a href="/resume">Resume</a>
      <a href="/play">Play</a>
      <button class="linkbtn" type="button" data-open-snake>Snake</button>
      <button class="linkbtn" type="button" data-open-stickers>Stickers <span data-sticker-count>0/10</span></button>
      <span class="hint">press <kbd>?</kbd> for secrets</span>
    </div>
    <span>© 2026 {e(C['full_name'])}</span>
  </div>
</footer>
<button class="sprout" type="button" data-sprout aria-label="Sprout, the portfolio mascot. It grows as you scroll. Click to water it.">
  <canvas aria-hidden="true"></canvas>
</button>
<div class="sprout-bubble" data-sprout-bubble role="status" aria-live="polite" hidden></div>
<div class="voice" data-voice data-agent="{e(C['agent_id'])}" data-email="{e(C['email'])}" data-state="idle">
  <div class="voice-note-wrap">
    <div class="voice-note" data-voice-note hidden role="status"></div>
    <button class="voice-dismiss" type="button" data-voice-dismiss aria-label="Dismiss">×</button>
  </div>
  <p class="voice-caption" data-voice-caption aria-live="polite"></p>
  <button class="voice-pill" type="button" data-voice-start aria-label="Talk to Abhishek's AI voice agent">
    <canvas class="voice-icon" data-voice-icon aria-hidden="true"></canvas><span class="full">Talk to my portfolio</span><span class="short">Talk</span>
  </button>
  <div class="voice-bar" role="group" aria-label="Voice call with Abhishek's AI">
    <canvas class="voice-orb" data-voice-orb aria-hidden="true"></canvas>
    <div class="voice-mid"><span class="voice-status" data-voice-status aria-live="polite"></span><canvas class="voice-wave" data-voice-wave aria-hidden="true"></canvas></div>
    <span class="voice-time" data-voice-time>00:00</span>
    <button class="voice-end" type="button" data-voice-end aria-label="End call"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2"/></svg></button>
  </div>
  <p class="voice-privacy">Conversations are saved as text, never audio, so Abhishek can see what visitors ask.</p>
</div>
<dialog class="snake-dialog" id="snake-dialog" aria-label="Grid Snake">
  <div class="game-bar"><span>Grid Snake</span><button type="button" data-close>Close</button></div>
  <canvas class="snake-canvas"></canvas>
  <div class="game-foot" data-score>Score 0</div>
</dialog>
<script>
  (function () {{
    var root = document.documentElement, mq = window.matchMedia('(prefers-color-scheme: dark)');
    function current() {{ return root.getAttribute('data-theme') || (mq.matches ? 'dark' : 'light'); }}
    function order() {{ var o = ['light', 'dark']; try {{ if (localStorage.getItem('ember') === 'true') o.push('ember'); }} catch (e) {{}} return o; }}
    function label() {{ var b = document.querySelector('[data-theme-toggle]'); if (b) {{ var o = order(), n = o[(o.indexOf(current()) + 1) % o.length]; b.setAttribute('aria-label', 'Switch to ' + n + ' theme'); }} }}
    function changed() {{ label(); window.dispatchEvent(new Event('themechange')); }}
    var btn = document.querySelector('[data-theme-toggle]');
    if (btn) btn.addEventListener('click', function () {{
      var o = order(), next = o[(o.indexOf(current()) + 1) % o.length]; root.setAttribute('data-theme', next);
      try {{ localStorage.setItem('theme', next); }} catch (e) {{}}
      changed();
    }});
    mq.addEventListener('change', function () {{ if (!root.getAttribute('data-theme')) changed(); }});
    label();
  }})();
  document.querySelectorAll('[data-phone-text]').forEach(function (n) {{
    try {{ n.textContent = atob(n.getAttribute('data-phone-text').split('').reverse().join('')).split('|')[1]; }} catch (e) {{}}
  }});
  document.querySelectorAll('[data-phone]').forEach(function (a) {{
    try {{ var v = atob(a.getAttribute('data-phone').split('').reverse().join('')).split('|');
      a.href = 'tel:' + v[0]; a.textContent = v[1]; a.setAttribute('aria-label', 'Call ' + v[1]); }} catch (e) {{}}
  }});
  (function () {{ var n = document.getElementById('nav'); function f() {{ n.classList.toggle('scrolled', window.scrollY > 8); }} f(); window.addEventListener('scroll', f, {{ passive: true }}); }})();
</script>
<script src="{root}assets/patterns.js" defer></script>
<script src="{root}assets/games.js" defer></script>
<script src="{root}assets/portrait-data.js" defer></script>
<script type="application/json" id="voice-kb">{json.dumps({k: v for k, v in C.get("voice_kb", {}).items() if k != "system_prompt"}, ensure_ascii=False).replace("</", "<\\/")}</script>
<script src="{root}assets/voice-local.js" defer></script>
<script src="{root}assets/voice-gemini.js" defer></script>
<script src="{root}assets/voice.js" defer></script>
<script src="{root}assets/portrait.js" defer></script>
<script src="{root}assets/sprout.js" defer></script>
<script src="{root}assets/cursor.js" defer></script>
<script src="{root}assets/fun.js" defer></script>
</body>
</html>
"""

def index():
    P = C["projects"]
    idx = "\n".join(f'          <a href="/work/{p["slug"]}">{mark(p["mark"])}{e(p["title"])}</a>' for p in P)
    cards = []
    # pairs alternate 7+5 (the second one dropped) and 5+7; an odd card out at the end becomes one wide card
    layout = []
    for k in range(len(P)):
        if k == len(P) - 1 and len(P) % 2 == 1: layout.append(("wide", ""))
        else: layout.append(LAYOUT[k % 4])
    for p, (span, drop) in zip(P, layout):
        cards.append(f"""      <a class="card {span}{drop}" href="/work/{p['slug']}">
        <div class="card-art" style="view-transition-name: art-{p['slug']}"><canvas data-pattern="{p['pattern']}" role="img" aria-label="{ALT[p['pattern']]}"></canvas></div>
        <div class="card-title"><h3>{e(p['title'])}</h3><span class="meta">{e(p['client'])}, {e(p['year'])}</span></div>
        <p>{e(p['summary'])}</p>
        <span class="more">View case study</span>
      </a>""")
    R = C["resume"]
    rows = []
    for k, j in enumerate(R["jobs"]):
        now = "present" in j["dates"]
        tag = '<span class="xp-now"><i aria-hidden="true"></i>Now</span>' if now else ""
        rows.append(f"""      <li class="xp-row">
        <span class="xp-dates">{e(j['dates'])}{tag}</span>
        <div class="xp-role"><h3>{e(j['role'])}</h3><span class="xp-co">{e(j['company'])}</span></div>
        <p class="xp-text">{e(j['short'])}</p>
      </li>""")
    for deg, school, yrs in []:
        rows.append(f"""      <li class="xp-row xp-edu">
        <span class="xp-dates">{e(yrs)}</span>
        <div class="xp-role"><h3>{e(deg)}</h3><span class="xp-co">{e(school)}</span></div>
        <p class="xp-text">Education</p>
      </li>""")
    xp = "\n".join(rows)
    facts = "\n".join(f'      <div class="fact"><span class="label">{e(k)}</span><span>{e(v)}</span></div>' for k, v in C["facts"])
    body = f"""<main id="main">
  <section class="hero">
    <div class="hero-copy">
      <p class="label hero-role">Product, UI/UX and creative designer</p>
      <div class="hero-main">
        <h1>{e(C['name'])}</h1>
        <p class="lede">{e(C['lede'])}</p>
        <div class="ctas">
          <a class="btn btn-solid" href="#work">See selected work</a>
          <a class="btn btn-ghost" href="#contact">Get in touch</a>
        </div>
      </div>
      <div class="index">
        <div class="label" style="font-size:11px">Index</div>
        <div class="index-grid">
{idx}
        </div>
      </div>
    </div>
    <div class="hero-art">
      <canvas data-hero role="img" aria-label="A slowly turning 3D flower with rounded petals, drawn in dithered pixels; it tilts toward the cursor and the pixels stir where you point."></canvas>
      <button class="play-btn" type="button" data-breakout aria-pressed="false">Play Breakout</button>
      <div class="fig">Fig. 1, dithered bloom</div>
    </div>
  </section>

  <section class="work" id="work">
    <div class="section-head"><h2>Selected work</h2><div class="label">{["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"][len(C["projects"]) - 1]} projects</div></div>
    <div class="work-grid">
{chr(10).join(cards)}
    </div>
  </section>

  <section class="experience" id="experience">
    <div class="section-head"><h2>Experience</h2><a class="label" href="/resume">Full resume</a></div>
    <ol class="xp">
{xp}
    </ol>
  </section>

  <section class="about" id="about">
    <div class="about-side">
      <div class="label">About</div>
      <div class="portrait"><canvas data-portrait role="img" aria-label="Portrait of Abhishek drawn in dots"></canvas></div>
      <button class="portrait-toggle" type="button" data-portrait-toggle aria-pressed="false">Stitch it</button>
    </div>
    <p class="about-text">{e(C['about'])}</p>
    <div class="facts">
{facts}
    </div>
  </section>
</main>
"""
    ld = [person(), {"@type": "WebSite", "@id": C["site_url"] + "/#site", "url": C["site_url"] + "/", "name": C["full_name"] + ", Product Designer", "inLanguage": "en-IN", "author": {"@id": C["site_url"] + "/#person"}}]
    return head(f"{C['full_name']} | Product Designer, UI/UX & Creative Designer", "Abhishek Yadav is a product designer, UI/UX designer and creative designer in Gurugram, India. Case studies in B2B, B2C, branding and AI-built products.", "/", "/", "/og.png", ld) + nav(True) + body + footer("/")

def render_sections(secs):
    out = []
    for x in secs:
        t = x["type"]
        lab = f'<div class="label">{e(x["label"])}</div>' if x.get("label") else '<div class="label"></div>'
        if t == "text":
            body = (f'<p class="big">{e(x["big"])}</p>' if x.get("big") else "") + "".join(f"<p>{e(p)}</p>" for p in x.get("body", []))
            out.append(f'<section class="cs-block">{lab}<div class="copy">{body}</div></section>')
        elif t == "quote":
            out.append(f'<section class="cs-block"><div class="label"></div><blockquote class="pull">{e(x["text"])}</blockquote></section>')
        elif t == "list":
            items = "".join(f"<li>{e(i)}</li>" for i in x["items"])
            intro = f'<p>{e(x["intro"])}</p>' if x.get("intro") else ""
            out.append(f'<section class="cs-block">{lab}<div class="copy">{intro}<ul class="ticks">{items}</ul></div></section>')
        elif t == "hierarchy":
            tiers = "".join(f'<li><span class="tier-n">{n+1}</span><span class="tier-t">{e(a)}</span><span class="tier-d">{e(d)}</span></li>' for n, (a, d) in enumerate(x["tiers"]))
            out.append(f"""<section class="cs-block">{lab}<div class="copy"><p>{e(x['intro'])}</p>
        <div class="hier">
          <div class="mock" aria-hidden="true"><div class="m1">1</div><div class="m2">2</div><div class="m3"><i></i><i></i><i></i></div><div class="m4">4</div></div>
          <ol class="tiers">{tiers}</ol>
        </div><p>{e(x['note'])}</p></div></section>""")
        elif t == "figures":
            def fig(it):
                lbl, sz = it[0], it[1]
                if len(it) > 2:
                    src, alt, cap = it[2], it[3], it[4] if len(it) > 4 else ""
                    capt = f'<figcaption>{e(cap)}</figcaption>' if cap else ""
                    try:
                        from PIL import Image as _I
                        iw, ih = _I.open(src.lstrip("/")).size
                    except Exception:
                        iw, ih = 1200, 800
                    return f'<figure class="figure has-img {sz}"><img src="{e(src)}" alt="{e(alt)}" loading="lazy" decoding="async" width="{iw}" height="{ih}">{capt}</figure>'
                return f'<div class="figure {sz}"><span>[{e(lbl)}]</span></div>'
            figs = "".join(fig(it) for it in x["items"])
            cap = f'<p class="fig-cap">{e(x["caption"])}</p>' if x.get("caption") else ""
            out.append(f'<section class="cs-block figs">{figs}{cap}</section>')
        elif t == "chips":
            chips = "".join(f'<li>{e(i)}</li>' for i in x["items"])
            out.append(f'<section class="cs-block">{lab}<div class="copy"><p>{e(x["intro"])}</p><ul class="chips">{chips}</ul></div></section>')
        elif t == "process":
            steps = "".join(f'<li><span>{n+1:02d}</span>{e(st)}</li>' for n, st in enumerate(x["steps"]))
            out.append(f'<section class="cs-block">{lab}<div class="copy"><ol class="process">{steps}</ol><p>{e(x["note"])}</p></div></section>')
        elif t == "compare":
            cols = "".join(f'<div class="cmp"><span class="cmp-day">{e(dy)}</span><h3>{e(nm)}</h3><span class="cmp-mood">{e(md)}</span><p>{e(tx)}</p></div>' for dy, nm, md, tx in x["items"])
            out.append(f'<section class="cs-block">{lab}<div class="copy"><div class="compare">{cols}</div></div></section>')
        elif t == "scale":
            n = len(x["items"])
            rows = "".join(f'<li><span class="sc-sq" style="--s:{round(1 - k / n, 3)}" aria-hidden="true"></span><span class="sc-t">{e(a)}</span><span class="sc-d">{e(dd)}</span></li>' for k, (a, dd) in enumerate(x["items"]))
            out.append(f'<section class="cs-block">{lab}<div class="copy"><p>{e(x["intro"])}</p><ol class="scale">{rows}</ol><p>{e(x["note"])}</p></div></section>')
        elif t == "decisions":
            rows = "".join(f'<li><span class="dc-n">{k + 1:02d}</span><div><h3>{e(a)}</h3><p>{e(dd)}</p></div></li>' for k, (a, dd) in enumerate(x["items"]))
            out.append(f'<section class="cs-block">{lab}<div class="copy"><ol class="decisions">{rows}</ol></div></section>')
        elif t == "team":
            ppl = "".join(f'<li><a href="{e(u)}" rel="noopener" target="_blank"><span class="tm-mark" aria-hidden="true"></span>{e(n)}<span class="tm-go">LinkedIn</span></a></li>' for n, u in x["members"])
            out.append(f'<section class="cs-block">{lab}<div class="copy"><p>{e(x["intro"])}</p><ul class="team">{ppl}</ul><p class="team-note">{e(x.get("outro", ""))}</p></div></section>')
        elif t == "numbers":
            cells = "".join(f'<div class="num"><span class="num-v">{e(v)}</span><span class="num-l">{e(l)}</span></div>' for v, l in x["items"])
            out.append(f'<section class="cs-block"><div class="numbers">{cells}</div></section>')
        elif t == "controls":
            hd = "".join(f'<th scope="col">{e(h)}</th>' for h in x["head"])
            rows = "".join("<tr>" + f'<th scope="row">{e(r[0])}</th>' + "".join(f"<td>{e(v)}</td>" for v in r[1:]) + "</tr>" for r in x["rows"])
            out.append(f'<section class="cs-block">{lab}<div class="copy"><div class="tbl-wrap"><table class="ctrl"><thead><tr>{hd}</tr></thead><tbody>{rows}</tbody></table></div><p>{e(x.get("note", ""))}</p></div></section>')
        elif t == "annot":
            try:
                from PIL import Image as _I
                iw, ih = _I.open(x["src"].lstrip("/")).size
            except Exception:
                iw, ih = 1400, 800
            pins = "".join(f'<span class="pin" style="left:{m[1]}%;top:{m[2]}%" aria-hidden="true">{e(m[0])}</span>' for m in x["marks"])
            legend = "".join(f'<li><span class="pin-n">{e(m[0])}</span>{e(m[3])}</li>' for m in x["marks"] if m[3])
            out.append(f'<section class="cs-block">{lab}<div class="copy"><figure class="annot"><div class="annot-img"><img src="{e(x["src"])}" alt="{e(x["alt"])}" loading="lazy" decoding="async" width="{iw}" height="{ih}">{pins}</div><ol class="annot-legend">{legend}</ol><figcaption>{e(x.get("caption", ""))}</figcaption></figure></div></section>')
        elif t == "tall":
            imgs = ""
            for src, alt in x["items"]:
                try:
                    from PIL import Image as _I
                    iw, ih = _I.open(src.lstrip("/")).size
                except Exception:
                    iw, ih = 560, 1000
                imgs += f'<img src="{e(src)}" alt="{e(alt)}" loading="lazy" decoding="async" width="{iw}" height="{ih}">'
            notes = "".join(f"<li>{e(n)}</li>" for n in x["notes"])
            out.append(f'<section class="cs-block">{lab}<div class="tall-imgs">{imgs}</div><div class="tall-notes"><ul class="ticks">{notes}</ul><p class="fig-cap">{e(x.get("caption", ""))}</p></div></section>')
        elif t == "phones":
            ph = ""
            for src, alt, cap in x["items"]:
                try:
                    from PIL import Image as _I
                    iw, ih = _I.open(src.lstrip("/")).size
                except Exception:
                    iw, ih = 716, 1600
                ph += f'<figure class="phone"><div class="phone-frame"><img src="{e(src)}" alt="{e(alt)}" loading="lazy" decoding="async" width="{iw}" height="{ih}"></div><figcaption>{e(cap)}</figcaption></figure>'
            out.append(f'<section class="cs-block">{lab}<div class="copy"><p>{e(x["intro"])}</p></div><div class="phones">{ph}</div></section>')
        elif t == "films":
            cells = "".join(f'<figure class="ad"><video src="{e(v["src"])}" poster="{e(v["poster"])}" controls playsinline preload="none" width="1280" height="720" aria-label="{e(v["title"])}: {e(v["alt"])}"></video><figcaption><span class="ad-t">{e(v["title"])}</span><span class="ad-d">{e(v["len"])}</span>{e(v["caption"])}</figcaption></figure>' for v in x["items"])
            intro = f'<div class="copy"><p>{e(x["intro"])}</p></div>' if x.get("intro") else ""
            out.append(f'<section class="cs-block">{lab}{intro}<div class="ads">{cells}</div></section>')
        elif t == "film":
            out.append(f'<section class="cs-block">{lab}<figure class="film"><video src="{e(x["src"])}" poster="{e(x["poster"])}" controls playsinline preload="none" width="1280" height="720"></video><figcaption>{e(x.get("caption", ""))}</figcaption></figure></section>')
        elif t == "stat":
            out.append(f'<section class="cs-block">{lab}<div class="copy"><p class="stat"><span class="stat-v">{e(x["value"])}</span><span class="stat-u">{e(x["unit"])}</span></p><p>{e(x["note"])}</p></div></section>')
    return "\n    ".join(out)

def reel_button(p):
    r = p.get("reel")
    if not r: return ""
    return f'<button class="reel-watch" type="button" data-reel-open-inline><span class="rw-icon" aria-hidden="true"></span>Watch the {e(r.get("length", "60-second"))} version<span class="rw-sub">with sound</span></button>'

def reel_player(p):
    r = p.get("reel")
    if not r: return ""
    poster = f' poster="{e(r["poster"])}"' if r.get("poster") else ""
    return f"""<div class="reel" data-reel data-slug="{e(p['slug'])}" data-src="{e(r['src'])}" data-captions="{e(r.get('captions', ''))}">
  <button class="reel-mini" type="button" data-reel-open aria-label="Play Abhishek's walkthrough of {e(p['title'])} with sound">
    <video src="{e(r['src'])}"{poster} muted loop playsinline preload="metadata" aria-hidden="true"></video>
    <span class="reel-tag"><span class="rt-sound" aria-hidden="true"></span>Tap for sound</span>
  </button>
  <button class="reel-hide" type="button" data-reel-hide aria-label="Hide the video">×</button>
</div>
<dialog class="reel-dialog" id="reel-dialog" aria-label="Walkthrough of {e(p['title'])}">
  <div class="rp">
    <video playsinline{poster}></video>
    <div class="rp-bar">
      <button type="button" class="rp-btn" data-rp-play aria-label="Play"><span class="rp-ico"></span></button>
      <div class="rp-track" data-rp-bar role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="rp-fill" data-rp-fill></div></div>
      <span class="rp-time" data-rp-time>0:00 / 0:00</span>
      <button type="button" class="rp-btn rp-txt" data-rp-cc aria-pressed="true" aria-label="Captions" hidden>CC</button>
      <button type="button" class="rp-btn rp-txt" data-rp-mute aria-pressed="false" aria-label="Mute">Sound</button>
      <button type="button" class="rp-btn rp-txt" data-rp-close aria-label="Close video">Close</button>
    </div>
  </div>
</dialog>
<script src="/assets/reel.js" defer></script>
"""

def case(i):
    P = C["projects"]; p = P[i]; nxt = P[(i + 1) % len(P)]
    if p.get("sections"):
        body_html = render_sections(p["sections"])
    else:
        g = lambda k, d: e(p.get(k, d))
        body_html = render_sections([
            {"type": "text", "label": "Overview", "big": p.get("overview", "[The one-paragraph version of this project.]")},
            {"type": "figures", "items": [["Hero image", "full"]]},
            {"type": "text", "label": "The problem", "body": [p.get("problem", "[What wasn't working, for whom, and how you knew.]")]},
            {"type": "text", "label": "Process", "body": [p.get("process", "[Research, directions you explored, and the decision that shaped the rest.]")]},
            {"type": "figures", "items": [["Image", "half"], ["Image", "half"]]},
            {"type": "text", "label": "Outcome", "body": [p.get("outcome", "[What shipped and what it achieved. Real numbers if you have them.]")]},
        ])
    body = f"""<main id="main">
  <div class="cs-hero" style="view-transition-name: art-{p['slug']}"><canvas data-pattern="{p['pattern']}" data-instant role="img" aria-label="{ALT[p['pattern']]}"></canvas></div>
  <section class="cs-head">
    <a class="back label" href="/#work">Back to work</a>
    <h1>{e(p['title'])}</h1>
    <p class="summary">{e(p['summary'])}</p>
    {reel_button(p)}
    {f'<a class="btn btn-solid play-link" href="{e(p["link"]["href"])}" target="_blank" rel="noopener">{e(p["link"]["label"])}<span aria-hidden="true">↗</span></a>' if p.get("link") else ""}
    <div class="cs-meta">
      <div class="fact"><span class="label">Client</span><span>{e(p['client'])}</span></div>
      <div class="fact"><span class="label">Year</span><span>{e(p['year'])}</span></div>
      <div class="fact"><span class="label">Role</span><span>{e(p['role'])}</span></div>
      <div class="fact"><span class="label">Deliverables</span><span>{e(p.get('deliverables', '[What you shipped]'))}</span></div>
      {f'<div class="fact"><span class="label">Team</span><span>{e(p["team"])}</span></div>' if p.get("team") else ""}
    </div>
  </section>
  <div class="cs-body">
    {body_html}
  </div>
  <a class="next" href="/work/{nxt['slug']}"><span class="label">Next project</span><span class="serif">{e(nxt['title'])}</span></a>
</main>
{reel_player(p)}"""
    kind = p.get("seo_kind", "Case study")
    ttl = f"{p['title']}: {kind} | {C['full_name']}"
    work = {"@type": "CreativeWork", "name": p["title"], "headline": f"{p['title']}: {kind}", "description": p["summary"],
            "url": C["site_url"] + f"/work/{p['slug']}", "image": C["site_url"] + f"/og/{p['slug']}.jpg",
            "author": {"@id": C["site_url"] + "/#person"}, "keywords": p.get("seo_keywords", "")}
    if p["year"].isdigit(): work["dateCreated"] = p["year"]
    ld = [person(), work, {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Work", "item": C["site_url"] + "/#work"},
            {"@type": "ListItem", "position": 2, "name": p["title"], "item": C["site_url"] + f"/work/{p['slug']}"}]}]
    return head(ttl, p.get("seo_desc", p["summary"]), "/", f"/work/{p['slug']}", f"/og/{p['slug']}.jpg", ld) + nav(False) + body + footer("/")

def play():
    threads = [("A", "var(--t-a)", "Petals", '<circle class="sym" cx="11" cy="11" r="3" fill="#fff"/>'),
               ("B", "var(--t-b)", "Petal edges", '<circle class="sym" cx="11" cy="11" r="3" fill="none" stroke="#fff" stroke-width="1.3"/>'),
               ("C", "var(--t-c)", "Heart and stem", '<path class="sym" d="M8 8l6 6M14 8l-6 6" stroke="#fff" stroke-width="1.4"/>'),
               ("D", "var(--t-d)", "Leaves", '<rect class="sym" x="8" y="8" width="6" height="6" fill="none" stroke="#fff"/>')]
    btns = "\n".join(f'          <button class="thread" type="button" data-thread="{k}" aria-pressed="false"><svg class="swatch" viewBox="0 0 22 22" aria-hidden="true"><rect width="22" height="22" style="fill:{c}"/>{sym}</svg>{e(label)}<span class="key">{i+1}</span></button>'
                      for i, (k, c, label, sym) in enumerate(threads))
    body = f"""<main id="main">
  <section class="play-head">
    <a class="label" href="/">Back home</a>
    <h1>Stitch the flower</h1>
    <p>Each cell shows a faint symbol. Pick the thread with the matching symbol, then click or drag across the hoop to stitch. Finish the flower as fast as you can.</p>
  </section>
  <section class="stitch" data-stitch>
    <div class="hoop"><canvas role="img" aria-label="Cross-stitch grid of a flower to fill in"></canvas></div>
    <div class="side">
      <div class="threads" role="group" aria-label="Threads">
{btns}
      </div>
      <div class="stats">
        <div class="fact"><span class="label">Progress</span><span data-progress>0%</span></div>
        <div class="fact"><span class="label">Time</span><span data-time>0.0 s</span></div>
        <div class="fact"><span class="label">Wrong stitches</span><span data-miss>0</span></div>
        <div class="fact"><span class="label">Best time</span><span data-best>None yet</span></div>
      </div>
      <p class="msg" data-msg aria-live="polite"></p>
      <div class="ctas"><button class="btn btn-ghost" type="button" data-clear style="background:none;cursor:pointer;font-family:inherit">Clear the hoop</button></div>
      <div class="more-games">
        <span class="label">More games</span>
        <div class="ctas">
          <a class="btn btn-solid" href="/#top">Halftone Breakout</a>
          <button class="btn btn-ghost" type="button" data-open-snake style="background:none;cursor:pointer;font-family:inherit">Grid Snake</button>
        </div>
      </div>
    </div>
  </section>
</main>
"""
    return head(f"Play, {C['name']}", "Stitch the flower, a small cross-stitch game.", "/", "/play", "/og.png") + nav(False) + body + footer("/")

def notfound():
    body = """<main id="main">
  <section class="play-head">
    <span class="label">Error 404</span>
    <h1>This page wandered off the grid.</h1>
    <p>While you're here, have a round of Snake. Arrow keys or swipe to move. Or head back to the <a href="/">home page</a>.</p>
  </section>
  <section class="inline-snake" data-snake-inline aria-label="Grid Snake">
    <canvas class="snake-canvas"></canvas>
    <div class="game-foot" data-score>Score 0</div>
  </section>
</main>
"""
    return head(f"Not found, {C['name']}", "Page not found.", "/") + nav(False) + body + footer("/")

def resume():
    R = C["resume"]
    jobs = "\n".join(f"""      <article class="job">
        <div class="job-head"><h3>{e(j['role'])}, {e(j['company'])}</h3><span class="meta">{e(j['dates'])}</span></div>
        <ul>{''.join(f'<li>{e(x)}</li>' for x in j['points'])}</ul>
      </article>""" for j in R["jobs"])
    skills = "\n".join(f'      <div class="skill"><span class="label">{e(k)}</span><p>{e(v)}</p></div>' for k, v in R["skills"])
    edu = "\n".join(f'      <div class="job-head"><h3>{e(a)}, {e(b)}</h3><span class="meta">{e(c)}</span></div>' for a, b, c in R["education"])
    body = f"""<main id="main" class="resume">
  <section class="cs-head">
    <a class="back label" href="/">Back home</a>
    <h1>{e(C['full_name'])}</h1>
    <p class="summary">{e(R['title'])}, Gurugram, Haryana</p>
    <p class="print-only contact-line">{e(C['email'])}   ·   <span data-phone-text="{phone_attr()}"></span>   ·   linkedin.com/in/ydvabhishek   ·   portfolio-ruby-kappa-tt8k4o39g1.vercel.app</p>
    <div class="resume-links">
      <a class="btn btn-solid" href="/abhishek-yadav-resume.pdf" download>Download PDF</a>
      <a class="btn btn-ghost" href="mailto:{e(C['email'])}">{e(C['email'])}</a>
      <a class="btn btn-ghost" data-phone="{phone_attr()}" href="#">Phone</a>
      <a class="btn btn-ghost" href="{e(C['linkedin'])}" rel="me">LinkedIn</a>
    </div>
  </section>
  <div class="cs-body">
    <section class="cs-block"><div class="label">Summary</div><div class="copy"><p class="big">{e(R['summary'])}</p></div></section>
    <section class="cs-block"><div class="label">Experience</div><div class="copy jobs">
{jobs}
    </div></section>
    <section class="cs-block"><div class="label">Skills</div><div class="copy skills">
{skills}
    </div></section>
    <section class="cs-block"><div class="label">Education</div><div class="copy">
{edu}
    </div></section>
  </div>
</main>
"""
    return head(f"Resume | {C['full_name']}, Product Designer & UI/UX Designer", f"Resume of {C['full_name']}, a product designer, UI/UX designer and creative designer in Gurugram, India. Experience at FarMart, Kirana Club and Roarink.", "/", "/resume", "/og.png", [person()]) + nav(False) + body + footer("/")

Path("resume.html").write_text(resume())
Path("index.html").write_text(index())
Path("play.html").write_text(play())
Path("404.html").write_text(notfound())
Path("work").mkdir(exist_ok=True)
for i, p in enumerate(C["projects"]):
    Path(f"work/{p['slug']}.html").write_text(case(i))
print("built", 1 + len(C["projects"]), "pages")
