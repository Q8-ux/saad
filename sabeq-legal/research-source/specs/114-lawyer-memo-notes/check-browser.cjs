// Offline synthetic test only. Network requests are fulfilled locally.
const { DatabaseSync } = require("node:sqlite"),
  { stripTypeScriptTypes } = require("node:module"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
const root = require("node:path").resolve(__dirname, "../..") + "/";
const sql = new DatabaseSync(":memory:");
sql.exec(`CREATE TABLE management_memo_requests (id TEXT PRIMARY KEY, output_text TEXT, status TEXT, error_code TEXT DEFAULT '',input_json TEXT DEFAULT '{}',client_name TEXT DEFAULT 'اختبار', case_number TEXT DEFAULT '',case_type TEXT DEFAULT '',updated_at TEXT);
CREATE TABLE management_memo_revisions(id TEXT PRIMARY KEY,request_id TEXT,revision INTEGER,before_text TEXT,after_text TEXT,before_status TEXT,before_error_code TEXT,created_by TEXT,unique(request_id,revision));`);
sql.exec(fs.readFileSync(root + "drizzle/0017_lawyer_memo_notes.sql", "utf8"));
const db = {
  prepare(q) {
    let stmt = sql.prepare(q),
      params = [];
    return {
      bind(...p) {
        params = p;
        return this;
      },
      run() {
        return { meta: stmt.run(...params) };
      },
      first() {
        return stmt.get(...params);
      },
      all() {
        return { results: stmt.all(...params) };
      },
    };
  },
  batch(stmts) {
    sql.exec("BEGIN");
    try {
      let r = stmts.map((s, i) => (i === 3 ? s.all() : s.run()));
      sql.exec("COMMIT");
      return r;
    } catch (e) {
      sql.exec("ROLLBACK");
      throw e;
    }
  },
};
const read = (n) =>
  fs
    .readFileSync(root + "lib/" + n + ".ts", "utf8")
    .replace(/^import .*$/gm, "")
    .replace(/^export /gm, "");
const auth = read("management-auth").match(
  /async function digest\([\s\S]*?\n}/,
)[0];
const load = stripTypeScriptTypes(
  [
    auth,
    read("legal-voice"),
    read("request-security"),
    read("management-memo-revisions"),
    read("management-lawyer-memo-notes"),
  ].join("\n"),
);
const MOCK = "راجع الطلب الاحتياطي";
let failSourceCheck = false;
const service = Function(
  "getD1",
  "generateText",
  "transcribeArabicLegalAudio",
  load +
    ";return {readLawyerMemoNotes,applyLawyerMemoNotes,transcribeLawyerMemoNote,memoEditState}",
)(
  () => db,
  async ({ input }) => {
    if (failSourceCheck) return original.replace("[م1]", "[م2]");
    return (
      input.split("\n").slice(1).join("\n").split("\n\nبيانات تعريف")[0] +
      "\nتم تعديل الصياغة للمراجعة."
    );
  },
  async (audio, language) => {
    assert.equal(language, "ar");
    assert(audio.size > 100);
    return MOCK;
  },
);
const original =
  "نص تجريبي محفوظ لمراجعة آلية الربط بين الملاحظة والمذكرة دون استخدام بيانات حقيقية أو تغيير أي سجل من سجلات المكتب. [م1] ";
for (let id of ["A", "B", "C", "D"])
  sql
    .prepare(
      "INSERT INTO management_memo_requests (id,output_text,status) VALUES(?,?,?)",
    )
    .run(
      id,
      id === "C" ? "" : original + id,
      id === "D" ? "deleted" : "needs_review",
    );
async function memo(id) {
  const m = sql
    .prepare("SELECT * FROM management_memo_requests WHERE id=?")
    .get(id);
  return {
    ...m,
    source: "hosted",
    client_name: "اختبار " + id,
    has_output: +!!m.output_text,
    edit: await service.memoEditState(id, m.output_text, m.status),
  };
}

const { chromium } = require("playwright");
const src =
  require("node:path").resolve(__dirname, "../../../../sabeq-admin-preview") +
  "/";
const run = async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
    ],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1360, height: 920 },
      permissions: ["microphone"],
    });
    page.setDefaultTimeout(4000);
    page.on("pageerror", (e) => console.log("ERROR", e.message));
    let pending,
      posts = 0,
      transcribed = 0,
      lastPost;
    await page.route("**/*", async (route) => {
      const req = route.request(),
        url = new URL(req.url()),
        action = url.pathname.split("/").pop(),
        id = url.searchParams.get("id");
      if (url.hostname === "localhost") {
        const file = src + (action || "index.html");
        return fs.existsSync(file)
          ? route.fulfill({ path: file })
          : route.fulfill({ status: 404 });
      }
      const headers = {
        "Access-Control-Allow-Origin": "http://localhost",
        "Access-Control-Allow-Headers": "Authorization, Content-Type",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      };
      if (req.method() === "OPTIONS")
        return route.fulfill({ status: 204, headers });
      if (
        !url.pathname.startsWith("/api/management/") ||
        req.headers().authorization !== "Bearer test-local"
      )
        return route.abort();
      try {
        let json;
        if (action === "session")
          json = {
            manager: {
              role: "memo_supervisor",
              name: "اختبار",
              sections: ["memos"],
            },
          };
        else if (action === "memos")
          json = id
            ? { memo: await memo(id) }
            : {
                memos: [
                  await memo("A"),
                  await memo("B"),
                  await memo("C"),
                  { id: "legacy:old", source: "hosted" },
                  { id: "official:rec", source: "official" },
                ],
                hasMore: false,
                officialAvailable: true,
              };
        else if (action === "memo-lawyer-notes-transcribe") {
          const request = new Request(req.url(), {
            method: "POST",
            headers: req.headers(),
            body: req.postDataBuffer(),
          });
          const data = await request.clone().formData();
          assert.equal(data.get("memoId"), "A");
          console.log("audio", data.get("audio").size, data.get("audio").type);
          transcribed++;
          json = await service.transcribeLawyerMemoNote(request);
          await new Promise((r) => (pending = r));
        } else if (action === "memo-lawyer-notes") {
          if (req.method() === "GET")
            json = await service.readLawyerMemoNotes(url);
          else {
            posts++;
            lastPost = req.postDataJSON();
            json = await service.applyLawyerMemoNotes(lastPost, "test");
          }
        } else return route.abort();
        return route.fulfill({ headers, json });
      } catch (e) {
        console.log(e);
        return route.fulfill({
          headers,
          status: e.status || 500,
          json: { error: e.message },
        });
      }
    });
    await page.addInitScript(() =>
      sessionStorage.setItem("sabeq-management-session", "test-local"),
    );
    await page.goto("http://localhost/#memos");
    const rowBtn = (id) =>
      page
        .locator(
          '[data-memo-row-id="' +
            id +
            '"][data-memo-row-action="lawyer-notes"]',
        )
        .first();
    const menu = page.locator('[data-memo-actions="A"]'),
      sheet = page.locator('dialog [data-memo-row-action="lawyer-notes"]'),
      field = page.locator("textarea[name=noteText]"),
      send = page.locator("form[data-form=memo-lawyer-notes] [type=submit]"),
      rec = page.locator("[data-lawyer-notes-record]"),
      close = page.locator("[data-action=close-dialog]");
    await menu.waitFor();
    assert.equal(
      await page.locator("tbody [data-memo-row-action=lawyer-notes]").count(),
      3,
    );
    assert.equal(
      (await menu.locator("..").innerText()).split("\n")[0],
      "ملاحظات المحامي",
    );
    await menu.click();
    await page.locator("dialog[open]").waitFor();
    console.log("menu notes", await sheet.count());
    assert.equal(await sheet.count(), 1);
    await sheet.click();
    await field.fill("تعديل نص المذكرة كتابة");
    await send.click();
    await field.waitFor({ state: "detached" });
    assert.equal(posts, 1);
    assert.equal(lastPost.id, "A");
    assert.equal(lastPost.transcriptText, "");
    assert.equal((await memo("A")).edit.revision, 1);
    await close.click();
    await page.setViewportSize({ width: 390, height: 844 });
    await rowBtn("A").click();
    await field.waitFor();
    assert.equal(
      await page.locator(".lawyer-notes-message p").innerText(),
      "تعديل نص المذكرة كتابة",
    );
    await field.fill("تدقيق الطلبات");
    await rec.click();
    await page.getByText("إيقاف التسجيل", { exact: true }).waitFor();
    assert(await send.isDisabled());
    await page.waitForTimeout(900);
    await rec.click();
    for (let i = 0; i < 60 && !pending; i++) await page.waitForTimeout(50);
    assert(pending);
    console.log("transcribing submit disabled", await send.isDisabled());
    {
      assert(await send.isDisabled());
      assert(await rec.isDisabled());
    }
    pending();
    await page.waitForFunction(
      (t) => document.querySelector("[name=noteText]").value.endsWith(t),
      MOCK,
    );
    assert.equal(await field.inputValue(), "تدقيق الطلبات\n\n" + MOCK);
    await field.fill("تدقيق الطلبات\n\nراجع الصياغة بعد التصحيح");
    await send.click();
    await field.waitFor({ state: "detached" });
    assert.equal(posts, 2);
    assert.equal(lastPost.id, "A");
    assert.equal(lastPost.expectedRevision, 1);
    const notes = sql
      .prepare(
        "select * from management_memo_lawyer_notes where request_id='A' order by rowid",
      )
      .all();
    assert.equal(notes[1].status, "applied");
    console.log("retained removed transcript", !!notes[1].transcript_text);
    assert.equal(notes[1].transcript_text, "");
    assert.equal((await memo("A")).edit.revision, 2);
    assert.equal((await memo("B")).output_text, original + "B");
    assert.equal(
      sql
        .prepare(
          "SELECT before_text FROM management_memo_revisions WHERE revision=1",
        )
        .get().before_text,
      original + "A",
    );
    await assert.rejects(service.applyLawyerMemoNotes(lastPost, "test"), {
      status: 409,
    });
    await close.click();
    await rowBtn("B").click();
    await field.waitFor();
    assert.equal(await page.locator(".lawyer-notes-message").count(), 0);
    await rec.click();
    await page.getByText("إيقاف التسجيل", { exact: true }).waitFor();
    await close.click();
    await page.waitForTimeout(300);
    assert.equal(transcribed, 1);
    await rowBtn("C").click();
    await field.fill("انتظار المسودة التجريبية");
    await send.click();
    await field.waitFor({ state: "detached" });
    assert.equal((await memo("C")).output_text, "");
    assert.equal(
      sql
        .prepare(
          "select status from management_memo_lawyer_notes where request_id='C'",
        )
        .get().status,
      "waiting_for_draft",
    );
    const fresh = await memo("B");
    failSourceCheck = true;
    await assert.rejects(
      service.applyLawyerMemoNotes(
        {
          id: "B",
          noteText: "حافظ على المرجع الأصلي",
          expectedRevision: 0,
          expectedHash: fresh.edit.hash,
        },
        "test",
      ),
      { status: 422 },
    );
    assert.equal((await memo("B")).output_text, original + "B");
    assert.equal((await memo("B")).edit.revision, 0);
    failSourceCheck = false;
    const deleted = await memo("D");
    await assert.rejects(
      service.applyLawyerMemoNotes(
        {
          id: "D",
          noteText: "لا تفتح المحذوف",
          expectedRevision: 0,
          expectedHash: deleted.edit.hash,
        },
        "test",
      ),
      { status: 404 },
    );
    await assert.rejects(
      service.readLawyerMemoNotes(new URL("http://localhost/?id=D")),
      { status: 404 },
    );
    const invalid = new FormData();
    invalid.append("memoId", "D");
    invalid.append("audio", new Blob(["fake"]));
    await assert.rejects(
      service.transcribeLawyerMemoNote(
        new Request("http://localhost/", { method: "POST", body: invalid }),
      ),
      { status: 404 },
    );
    assert.equal(
      sql
        .prepare(
          "SELECT COUNT(*) AS n FROM management_memo_lawyer_notes WHERE request_id='D'",
        )
        .get().n,
      0,
    );
    console.log(
      "typed, voice, history, isolation, stale revision, cancellation, no draft OK",
    );
  } finally {
    await browser.close();
  }
};
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
