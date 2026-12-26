"""Exercise the production build with fixture API responses and local media."""

import os, wave, io
from playwright.sync_api import sync_playwright
import http.server, threading, functools


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path == "/api/service":
            self.send_response(200)
            self.send_header("content-type", "application/json")
            self.end_headers()
            self.wfile.write(b'{"bot":false,"ai":false}')
        elif self.path == "/api/news":
            self.send_response(200)
            self.end_headers()
            self.wfile.write(
                b"<rss><channel><item><title>Test Feed</title><link>https://www.antaranews.com/tekno</link></item></channel></rss>"
            )
        else:
            super().do_GET()


srv = http.server.ThreadingHTTPServer(
    ("127.0.0.1", 0), functools.partial(Handler, directory="dist")
)
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = "http://127.0.0.1:" + str(srv.server_port) + "/"
p = sync_playwright().start()
b = p.chromium.launch(executable_path=os.environ.get("CHROME_PATH"))
errors = []


def watch(t):
    t.on("pageerror", lambda e: (errors.append(str(e)), print("ERROR", e)))
    t.set_default_timeout(5000)


t = b.new_page(
    viewport={"width": 390, "height": 844},
    reduced_motion="reduce",
    is_mobile=True,
    has_touch=True,
)
watch(t)
t.goto(url, wait_until="networkidle")


def click(s):
    t.locator(s).first.click()


def tab(x):
    click("nav [data-go=" + x + "]")


def play():
    for s in ["#skipDoor", "#guest", "#launch"]:
        click(s)


def quit_b():
    print("Errors", len(errors))
    b.close()
    p.stop()
    srv.shutdown()
    assert not errors, errors


widths = [
    (320, 680),
    (360, 800),
    (390, 844),
    (412, 915),
    (768, 1024),
    (1024, 768),
    (1440, 900),
    (844, 390),
    (640, 320),
]
issues = []
count = 0


def check_size(page):
    global count
    count += 1
    r = t.evaluate(
        """() => [innerWidth,document.documentElement.scrollWidth,...Array.from(document.querySelectorAll('main button, #entry button,header button')).filter(el=>el.offsetWidth && el.scrollWidth>el.clientWidth+4 && !el.closest('.track,.billboard,.tool,.homeGrid') && !el.querySelector('.mascot')).map(x=>x.className+' '+x.innerText.slice(0,30))]"""
    )
    if r[0] < r[1] or len(r) > 2:
        issues.append([page, r])


def size(w, h):
    t.set_viewport_size(dict(width=w, height=h))


for it in ["doors", "proceed", "guest", "launch"]:
    for w, h in widths:
        size(w, h)
        check_size(it)
    click("#" + it)
for m in [0, 1]:
    tab("theme")
    click('[data-mode="' + str(m) + '"]')
    for s in ["home", "menu", "device", "tools", "theme"]:
        tab(s)
        for w, h in widths:
            size(w, h)
            check_size(s)
print(count, "viewport checks")
assert not issues, issues
t.evaluate("localStorage.clear();history.replaceState(null,'','/')")
size(390, 844)
t.reload(wait_until="networkidle")

tested = []


def check(ok, name):
    assert ok, name
    tested.append(name)


def txt(s):
    return t.locator(s).first.inner_text()


def val(s, v):
    t.locator("#" + s).fill(str(v))


def tool(id):
    tab("tools")
    click('#tools [data-go="' + id + '"]' + (".tool" if id == "wallet" else ""))


def submit():
    click("#run button")


def acted(name, ex):
    check(ex.lower() in txt("#work").lower(), name)


def reach(s):
    t.locator(s).first.wait_for(state="visible", timeout=3000)


click("#doors")
click("#proceed")
click("#swap")
val("uname", "XenTrial")
val("pwd", "local-test-123")
click("#reveal")
check(t.locator("#pwd").get_attribute("type") == "text", "Reveal password")
click("#submit")
click("#launch")
check("XenTrial" in txt("#home"), "created")
click("#profile")
val("username", "Sailor")
click("#prefs button")
click("[data-act=logout]")
click("#skipDoor")
val("uname", "XenTrial")
val("pwd", "wrong-test")
click("#submit")
t.wait_for_function("document.querySelector('#error').innerText.includes('salah')")
check("salah" in txt("#error"), "wrong password rejected")
val("pwd", "local-test-123")
click("#submit")
click("#launch")
check("Sailor" in txt("#home"), "profile roundtrip")
check("Sailor" not in t.evaluate("JSON.stringify(localStorage)"), "profile encrypted")
click("#burger")
click("#modal [data-act=logout]")
play()
check("Sailor" not in txt("#home"), "guest distinct")
for who in ["burger", "quick", "support"]:
    click("#" + who)
    check(t.locator("#modal").is_visible(), who)
    t.keyboard.press("Escape")
tab("menu")
click("#menu .pager button:last-child")
check("2/7" in txt("#menu .pager"), "next")
t.locator("#menu .deck").press("ArrowLeft")
check("1/7" in txt("#menu .pager"), "prev")
d = t.locator("#menu .deck").bounding_box()
y = d["y"] + 80
t.mouse.move(222, y)
t.mouse.down()
t.mouse.move(115, y, steps=4)
t.mouse.up()
check("2/7" in txt("#menu .pager"), "swipe")
for section, count in [("menu", 7), ("device", 6)]:
    for i in range(count):
        tab(section)
        click('#%s .dots [data-index="%s"]' % (section, i))
        select = "#" + section + " .choice .primary"
        target = t.locator(select).get_attribute("data-go")
        click(select)
        check(t.url.endswith("#" + target), target + " route")
        if section == "device":
            click("#refresh")
            if i == 0:
                click("#register")
            reach("#refresh")
tab("tools")
check(t.locator(".tool").count() == 18, "18 categories")
tool("social")
for k in ["Followers", "Views", "Subscribers"]:
    val(k, 20)
submit()
acted("social", "20 followers")
tool("unique")
val("names", "Xin")
submit()
acted("validation", "dua nama")
val("names", "A\nB")
submit()
check(txt("#output") in ["A", "B"], "name picker")
tool("islam")
click("#count")
check(txt("#count") == "1", "tasbih")
click("#minus")
click("#reset")
tool("wallet")
val("amount", 14000)
val("note", "buku")
submit()
acted("ledger", "14.000")
click('[data-delete="0"]')
acted("delete", "Rp 0")
tool("gram")
val("post", "<b>first</b>")
submit()
acted("story", "<b>first</b>")
tool("hosting")
val("project", "Demo")
val("url", "https://example.org")
submit()
acted("hosting", "Demo")
tool("latency")
submit()
t.wait_for_function(
    'document.querySelector("#output").innerText.includes("ms")', timeout=1500
)
acted("ping", "ms")
tool("web")
submit()
check(
    t.frame_locator("#output iframe").locator("h1").inner_text() == "XEN", "web preview"
)
tool("ai")
reach("#ai .action")
check("xinai.my.id" in t.locator("#ai .action").get_attribute("href"), "AI")
tool("game")
for i in range(12):
    if t.locator(".board button").nth(i).is_disabled():
        continue
    t.locator(".board button").nth(i).click()
    for j in range(i + 1, 12):
        if t.locator(".board button").nth(j).is_disabled():
            continue
        t.locator(".board button").nth(j).click()
        if t.locator(".board button").nth(i).is_disabled():
            break
        t.wait_for_function(
            "!document.querySelector('.board button.flipped:not(:disabled)')"
        )
        t.locator(".board button").nth(i).click()
acted("game", "Selesai")
tool("network")
click("#refresh")
acted("network", "Status")
tool("file")
t.set_input_files("#fileInput", "public/192.png")
acted("metadata", "192.png")
tool("contact")
val("person", "Xen")
val("phone", "+62123456789")
with t.expect_download() as info:
    submit()
check("FN:Xen" in info.value.path().read_text(), "vCard")
tool("download")
with t.expect_download() as info:
    click(".gallery a")
check(info.value.path().stat().st_size > 10000, "art download")
tool("quote")
val("quote", "Ocean")
val("author", "Xin")
submit()
reach("#output a")
with t.expect_download() as info:
    click("#output a")
check(info.value.path().stat().st_size > 10000, "quote")
tool("stream")
movie = t.evaluate(
    """async()=>{let c=document.createElement('canvas');c.width=160;c.height=90;let ctx=c.getContext('2d');let s=c.captureStream(15),r=new MediaRecorder(s,{mimeType:'video/webm'});let url=new Promise(resolve=>{r.ondataavailable=async e=>resolve([...new Uint8Array(await e.data.arrayBuffer())])});r.start();let f=0;await new Promise(resolve=>{let i=setInterval(()=>{ctx.fillRect(0,0,++f,18);if(f===25){clearInterval(i);resolve()}},60)});r.stop();return await url}"""
)
t.set_input_files(
    "#fileInput",
    {"name": "test.webm", "mimeType": "video/webm", "buffer": bytes(movie)},
)
t.wait_for_function("document.querySelector('video').readyState>1", timeout=3000)
check(t.locator("video").evaluate("v=>v.videoWidth") == 160, "local movie")
for m in ["anime", "drama"]:
    tool(m)
    val("title", "Ocean")
    val("ep", 3)
    submit()
    click('[data-plus="0"]')
    acted(m, "Episode 4")
click("#burger")
click("#modal [data-go=notes]")
val("note", "abc")
submit()
click("#profile")
with t.expect_download() as info:
    click("#export")
check(info.value.path().read_text() == "abc", "notes")
click("#burger")
click("#modal [data-go=music]")
f = io.BytesIO()
with wave.open(f, "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(8000)
    w.writeframes(bytes(80000))
t.set_input_files(
    "#files",
    [
        {"name": v + ".wav", "mimeType": "audio/wav", "buffer": f.getvalue()}
        for v in ["one", "two"]
    ],
)
t.wait_for_function("!document.querySelector('audio').paused", timeout=3000)
click("#forward")
check("two" in txt("#track"), "next track")
click("#back")
click("#mix")
click("#repeat")
click("#full")
click("#full")
tab("theme")
check(
    t.locator("#mini").is_visible() and not t.locator("audio").evaluate("a=>a.paused"),
    "mini player",
)
click("#toggle")
click('[data-mode="1"]')
click('[data-set="2"]')
t.reload()
play()
check(
    t.locator("body").evaluate("b=>b.classList.contains('comic')"), "comic persistence"
)
tab("theme")
click("#resetColors")
tab("tools")
val("findTool", "anime")
check(t.locator("#tools .tool:visible").count() == 1, "filter category")
tool("ai")
val("subject", "Laut biru")
click("#keepPrompt")
check("Laut biru" in txt("#shelf"), "save prompt")
click("#usePrompt")
check("Laut biru" in t.input_value("#prompt"), "prompt to chat")
t.select_option("#engine", "guide")
click("#hintList button")
reach("#messages .jump")
check("Musik" in txt("#messages .jump"), "local guide")
click("#newChat")
click("#threads")
click('[data-thread="0"]')
reach("#messages .jump")
check("Putar lagu" in txt("#messages"), "chat history")
tab("menu")
click('#menu [data-index="2"]')
click("#menu .choice .primary")
val("handle", "contoh_testing_bot")
click("#saveBot")
check("contoh_testing_bot" in txt("#savedBots"), "local bot handle")
click('[data-example="1"]')
val("command", "/sapa")
val("meaning", "Halo")
click("#commands button")
check("sapa - Halo" in txt("#formatted"), "bot command")
tool("drama")
click('[data-add-title="0"]')
click('[data-plus="0"]')
click('[data-minus="0"]')
check("Episode 0" in txt("#work"), "series progress")
tool("file")
click("#fileExample")
reach("#media img")
check("voyage.webp" in txt("#media"), "sample file")
tool("web")
val("html", "<h1>Bahari</h1>")
click("#saveWeb")
val("html", "<p>edit</p>")
click("#openWeb")
check("Bahari" in t.input_value("#html"), "restore web draft")
with t.expect_download() as dl:
    click("#getWeb")
check("Bahari" in dl.value.path().read_text(), "export HTML")
click("#burger")
click("#modal [data-go=tutorial]")
click("#work [data-go=stream]")
t.locator("#tour").evaluate("v=>v.play()")
t.wait_for_function('document.querySelector("#tour").currentTime>0')
check(
    t.locator("#tour").evaluate("v=>v.videoWidth>=320 && v.duration===24"), "video tour"
)
click("#burger")
click("#modal [data-go=music]")
click("#originalTrack")
t.wait_for_function('document.querySelector("audio").currentTime>0')
check(
    "Layar Malam" in txt("#track") and t.locator("audio").evaluate("v=>v.duration>=31"),
    "included audio",
)
val("filterMusic", "malam")
check(t.locator("#playlist .song").count() == 1, "filter songs")
click("#playlist [data-remove]")
check(t.locator("audio").evaluate("v=>v.paused"), "remove track")
t.evaluate("navigator.serviceWorker.ready.then(r=>true)")
t.context.set_offline(True)
t.reload()
play()
tab("tools")
check(t.locator(".tool").count() == 18, "offline")
tool("stream")
t.locator("#tour").evaluate("v=>v.play()")
t.locator("#tour").evaluate("v=>v.currentTime=12")
t.wait_for_function('document.querySelector("#tour").currentTime>12')
check(t.locator("#tour").evaluate("v=>!v.paused"), "offline video seek")
check(
    t.evaluate(
        """async()=>{const r=await fetch('/layar-malam.mp3',{headers:{Range:'bytes=19-27'}});return r.status===206 && (await r.blob()).size===9}"""
    ),
    "offline audio range",
)
t.context.set_offline(False)
print("Passed", len(tested), tested)
quit_b()
