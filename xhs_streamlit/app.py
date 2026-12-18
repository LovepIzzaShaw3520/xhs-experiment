import streamlit as st
import streamlit.components.v1 as components
from pathlib import Path
import json, base64, re

st.set_page_config(page_title="旅行内容阅读体验调查", layout="wide", initial_sidebar_state="collapsed")
ROOT = Path(__file__).parent
GROUPS = ("search-basic", "search-reviewed", "browse-basic", "browse-reviewed")
group = st.query_params.get("group", "")
if group and group not in GROUPS:
    st.error("无效的实验组链接")
    st.stop()
try:
    settings = dict(st.secrets.get("experiment", {}))
except Exception:
    settings = {}
base = str(settings.get("public_app_url", "")).rstrip("/")
if not base:
    try:
        base = "https://" + st.context.headers["Host"]
    except Exception:
        base = "http://localhost:8501"
url = str(settings.get("supabase_url", ""))
key = str(settings.get("supabase_publishable_key", ""))
if bool(url) != bool(key):
    st.error("数据库配置不完整")
    st.stop()
def js(name):
    return (ROOT / "src" / name).read_text(encoding="utf-8")
def strip_module(s):
    return re.sub(r"(?m)^export ", "", re.sub(r"(?m)^import .*?;\s*$", "", s))
def literal(x):
    return json.dumps(x, ensure_ascii=False).replace("<", "\\u003c")
config = "\n".join("const " + k + " = " + literal(v) + ";" for k,v in {"SUPABASE_URL":url,"SUPABASE_PUBLISHABLE_KEY":key,"PUBLIC_APP_URL":base,"STACKBLITZ_PROJECT_URL":"","GROUP":group}.items())
data = strip_module(js("data.js"))
# Keep each original module in its own lexical scope.
data += "\nreturn {isDemo,appUrl,startResponse,submitResponse,currentAdmin,adminLogin,adminLogout,readAllRows};"
stimulus = strip_module(js("stimulus.js"))
photos = {p.name:"data:image/webp;base64,"+base64.b64encode(p.read_bytes()).decode() for p in (ROOT/"public/static").glob("*.webp")}
stimulus = stimulus.replace("/static/${file}", "${PHOTOS[file]}")
stimulus += "\nreturn {feedMarkup,postMarkup,overlayMarkup,panelMarkup,suggestionsMarkup,updatePostPhoto,cards};"
if group:
    entry = strip_module(js("app.js")).replace("const slug = pathMatch ? pathMatch[1] : location.hash.split('/').pop();", "const slug = GROUP;")
    entry = "const {feedMarkup,postMarkup,overlayMarkup,panelMarkup,suggestionsMarkup,updatePostPhoto,cards} = (()=>{const PHOTOS="+literal(photos)+";"+stimulus+"})();\n"+entry
else:
    entry = strip_module(js("admin.js"))
    entry = entry.replace("appUrl + '#/e/' + slug", "appUrl + '/?group=' + encodeURIComponent(slug)")
    entry = entry.replace("以下是四个 StackBlitz 演示入口。", "以下是四个 Streamlit 固定分组入口。")
    entry = entry.replace("并填写 PUBLIC_APP_URL", "并设置 public_app_url")
css = js("style.css") + js("stimulus.css")
loader = "const createClient = SUPABASE_URL ? (await import('https://esm.sh/@supabase/supabase-js@2.49.4')).createClient : null;"
script = config + "\n" + loader + "\nconst {isDemo,appUrl,startResponse,submitResponse,currentAdmin,adminLogin,adminLogout,readAllRows} = (()=>{" + data + "})();\n" + entry
body = "participant" if group else "admin"
html = f'''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>{css}</style></head><body class="{body}"><main id="app"></main><script type="module">try {{ {script} }} catch(e) {{ document.querySelector('#app').textContent = '页面初始化失败：' + e.message; }}</script></body></html>'''
st.markdown("""<style>[data-testid="stHeader"], [data-testid="stToolbar"] {display:none;} .block-container {padding:0!important;max-width:100%!important;} iframe {width:100%;height:100dvh!important;border:0;} </style>""", unsafe_allow_html=True)
components.html(html, height=850, scrolling=True)
