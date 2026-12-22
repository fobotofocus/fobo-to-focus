/* FOBO TO FOCUS - thống kê lượt dùng + Câu lạc bộ (Firebase) */

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyA3ngQokp6lbN57nNSbVLQidlPKKGYNN2w",
  authDomain: "fobotofocus-94f2e.firebaseapp.com",
  projectId: "fobotofocus-94f2e",
  appId: "1:3846752520:web:402690091c6ef18854c4bd"
};

const G = "https://www.gstatic.com/firebasejs/10.12.2/";
const configured = !/YOUR_/.test(FIREBASE_CONFIG.apiKey);
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const GMAIL = /^[a-z0-9._+-]+@gmail\.com$/;
const LEVELS = ["Rất thấp", "Thấp", "Trung bình", "Khá cao", "Cao"];
const TYPES = ["INTJ","INTP","ENTJ","ENTP","INFJ","INFP","ENFJ","ENFP","ISTJ","ISFJ","ESTJ","ESFJ","ISTP","ISFP","ESTP","ESFP"];

let A = {}, auth, db, isAdmin = false, member = null, ready = null, feedUnsubs = [];
try { member = localStorage.getItem("ftf_member"); } catch (e) {}

const st = document.createElement("style");
st.textContent = `
#clb{background:#eaf0f8;min-height:100vh}
.clb-card{background:#fff;border:1px solid var(--line);border-radius:22px;padding:30px;box-shadow:var(--shadow);margin-bottom:22px}
.clb-card h3{color:var(--navy)}
.clb-join{max-width:640px;margin:auto}
.clb-in,.clb-ta{width:100%;padding:13px 14px;border:1px solid var(--line);border-radius:12px;font-size:17px;background:#fff;color:var(--text);margin:8px 0 12px}
.clb-ta{min-height:110px;resize:vertical}
.clb-chk{display:flex;gap:10px;align-items:flex-start;font-size:15.5px;color:var(--muted);margin-bottom:16px}
.clb-chk input{margin-top:5px;width:18px;height:18px}
.clb-msg{margin-top:12px;font-size:15.5px;color:var(--blue);font-weight:700}
.clb-msg.err{color:#a33}
.clb-post{background:#fff;border:1px solid var(--line);border-radius:20px;padding:24px;box-shadow:var(--shadow);margin-bottom:20px}
.clb-meta{display:flex;justify-content:space-between;gap:10px;font-size:14.5px;color:var(--muted);margin-bottom:10px;flex-wrap:wrap}
.clb-text{white-space:pre-wrap;color:var(--text);font-size:17px}
.clb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;margin-top:14px}
.clb-grid img{width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:12px;cursor:pointer;border:1px solid var(--line);transition:.2s}
.clb-grid img:hover{transform:scale(1.03);box-shadow:var(--shadow)}
.clb-hint{font-size:14px;color:var(--muted);margin-top:8px}
.clb-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:16px 0}
.clb-stat{background:#f7f9fc;border:1px solid var(--line);border-radius:14px;padding:16px;text-align:center}
.clb-stat b{display:block;font-size:30px;color:var(--navy);line-height:1.2}
.clb-stat span{font-size:13.5px;color:var(--muted)}
.clb-tbl{width:100%;border-collapse:collapse;font-size:15px;margin-top:10px}
.clb-tbl td,.clb-tbl th{border-bottom:1px solid var(--line);padding:8px 6px;text-align:left}
.clb-bars div{display:flex;gap:10px;align-items:center;font-size:14.5px;margin:6px 0}
.clb-bars span{width:90px;flex-shrink:0}
.clb-bars i{display:block;height:12px;background:var(--navy);border-radius:10px;min-width:2px}
.clb-small{padding:8px 16px!important;font-size:14.5px!important;border-radius:10px!important;box-shadow:none!important;width:auto!important}
.clb-del{background:#f3dcdc!important;color:#7a2222!important}
.clb-adminlink{text-align:center;margin-top:30px}
.clb-adminlink button{background:none;border:0;color:var(--muted);text-decoration:underline;cursor:pointer;font-size:14px}
.clb-modal{position:fixed;inset:0;z-index:2000;background:rgba(15,25,42,.82);display:none;overflow:auto;padding:24px 14px}
.clb-modal.on{display:block}
.clb-box{max-width:820px;margin:auto;background:#fff;border-radius:20px;padding:20px}
.clb-box img{width:100%;border-radius:14px;display:block;max-height:70vh;object-fit:contain;background:#eef3fa}
.clb-cmt{border-bottom:1px solid var(--line);padding:10px 0;font-size:16px}
.clb-cmt small{color:var(--muted);margin-left:8px}
.clb-x{float:right;margin-bottom:10px}
.clb-pc{margin-top:16px;border-top:1px solid var(--line);padding-top:12px}
`;
document.head.appendChild(st);

const nav = $("#navLinks");
if (nav) {
  const li = document.createElement("li");
  li.innerHTML = '<a href="#clb">CLB</a>';
  nav.insertBefore(li, nav.lastElementChild);
  li.firstChild.addEventListener("click", () => { if (typeof closeMenu === "function") closeMenu(); });
}
const ctaRow = $(".cta-box .hero-actions");
if (ctaRow) ctaRow.insertAdjacentHTML("beforeend", '<a href="#clb" class="button button-ghost">Tham gia CLB</a>');

const sec = document.createElement("section");
sec.id = "clb";
sec.style.display = "none";
sec.innerHTML = `<div class="container">
<a href="#home" class="back-link">← Về trang chủ</a>
<div class="section-title"><span class="section-label">CÂU LẠC BỘ</span><h2>FOBO to Focus Club</h2><p>Nơi học sinh thực hành công cụ, chia sẻ và hỗ trợ nhau khi lựa chọn nghề nghiệp.</p></div>
<div id="clbBody"></div>
<div class="clb-adminlink"><button type="button" id="clbAdminBtn">Quản trị viên</button></div>
</div>`;
document.body.insertBefore(sec, $("footer"));

function route() {
  const on = location.hash === "#clb";
  sec.style.display = on ? "" : "none";
  if (on) {
    document.querySelectorAll("header.hero, section").forEach(el => { if (el !== sec) el.style.display = "none"; });
    window.scrollTo(0, 0);
  }
}
window.addEventListener("hashchange", route);
document.addEventListener("click", e => { if (e.target.closest && e.target.closest('a[href^="#"]')) setTimeout(route, 30); });
route();

const fn = $(".fobo-check-note");
if (fn) fn.innerHTML = fn.innerHTML.replace("Câu trả lời chỉ được dùng để tính điểm ngay trên trình duyệt và không được lưu lại.", "Từng câu trả lời không được lưu; chỉ tổng điểm và mức độ được ghi nhận ẩn danh (không kèm tên hay email) để thống kê số lượt sử dụng.");
const mn = $("#chon-nghe .note");
if (mn) mn.insertAdjacentHTML("beforeend", " Nhóm MBTI của kết quả được ghi nhận ẩn danh để thống kê số lượt sử dụng.");

function log(d) {
  if (!ready) return;
  ready.then(() => A.addDoc(A.collection(db, "events"), { ...d, ts: A.serverTimestamp() })).catch(() => {});
}
function hookTools() {
  const sl = $("#solutionList");
  if (sl) {
    let t;
    new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(() => {
        const score = parseInt($("#scoreValue").textContent, 10), level = $("#levelValue").textContent.trim();
        if (score > 0 && LEVELS.includes(level)) log({ kind: "fobo", score, level });
      }, 60);
    }).observe(sl, { childList: true });
  }
  const out = $("#ftOut");
  if (out) {
    new MutationObserver(() => {
      const m = out.querySelector(".ft-top strong");
      if (m && TYPES.includes(m.textContent.trim())) log({ kind: "mbti", mbti: m.textContent.trim(), quiz: !!out.querySelector(".ft-dim") });
    }).observe(out, { childList: true });
  }
}
hookTools();

const body = $("#clbBody");
function setBody(h) { body.innerHTML = h; }
function when(ts) { try { return ts.toDate().toLocaleString("vi-VN"); } catch (e) { return ""; } }
function nick(email) { const p = (email || "").split("@")[0]; return p.slice(0, 2) + "***"; }

function render() {
  if (!configured) {
    setBody('<div class="clb-card"><h3>Chưa kết nối cơ sở dữ liệu</h3><p>Chưa có cấu hình Firebase trong club.js.</p></div>');
    return;
  }
  if (!db) { setBody('<div class="clb-card"><p>Đang kết nối…</p></div>'); return; }
  if (isAdmin) { renderAdmin(); return; }
  if (member) { setBody('<p class="clb-hint" style="margin-bottom:14px">Đã đăng ký với Gmail: <b>' + esc(member) + '</b> · <button type="button" class="button button-secondary clb-small" id="clbLeave">Đổi Gmail</button></p><div id="clbFeed"></div>'); $("#clbLeave").onclick = () => { try { localStorage.removeItem("ftf_member"); } catch (e) {} member = null; render(); }; loadFeed(); return; }
  setBody(`<div class="clb-card clb-join"><h3>Đăng ký tham gia CLB</h3>
<p>Chỉ cần nhập Gmail để xem bài đăng, hình ảnh và bình luận của câu lạc bộ.</p>
<form id="clbForm" novalidate><input class="clb-in" id="clbMail" type="email" placeholder="tenban@gmail.com" autocomplete="email" required>
<label class="clb-chk"><input type="checkbox" id="clbOk"><span>Mình đồng ý để CLB lưu Gmail này nhằm liên hệ và thông báo hoạt động. Nếu dưới 18 tuổi, mình đã được phụ huynh/nhà trường đồng ý.</span></label>
<button class="button" type="submit">Tham gia CLB</button><div class="clb-msg" id="clbMsg"></div></form>
<p class="clb-hint">Đã đăng ký trước đó? Nhập lại cùng Gmail để vào xem bài.</p></div>`);
  $("#clbForm").onsubmit = async e => {
    e.preventDefault();
    const m = $("#clbMsg"), mail = $("#clbMail").value.trim().toLowerCase();
    m.className = "clb-msg";
    if (!GMAIL.test(mail)) { m.textContent = "Vui lòng nhập đúng địa chỉ Gmail (đuôi @gmail.com)."; m.classList.add("err"); return; }
    if (!$("#clbOk").checked) { m.textContent = "Bạn cần tích đồng ý để tiếp tục."; m.classList.add("err"); return; }
    m.textContent = "Đang đăng ký…";
    try {
      await ready;
      try { await A.setDoc(A.doc(db, "members", mail), { email: mail, ts: A.serverTimestamp() }); }
      catch (err) { if (err.code !== "permission-denied") throw err; }
      member = mail;
      try { localStorage.setItem("ftf_member", mail); } catch (x) {}
      render();
    } catch (err) { m.textContent = "Không đăng ký được, vui lòng thử lại sau."; m.classList.add("err"); }
  };
}

function mountPostComments(el, pid) {
  const wrap = document.createElement("div");
  wrap.className = "clb-pc";
  const canCmt = isAdmin || !!member;
  wrap.innerHTML = "<b>Bình luận</b><div class='pc-list'></div>" + (canCmt ? '<textarea class="clb-ta pc-t" maxlength="500" placeholder="Viết bình luận…" style="min-height:70px"></textarea><button type="button" class="button clb-small pc-s">Gửi bình luận</button>' : '<p class="clb-hint">Đăng ký CLB để bình luận.</p>');
  el.appendChild(wrap);
  const list = wrap.querySelector(".pc-list"), cref = A.collection(db, "posts", pid, "comments");
  feedUnsubs.push(A.onSnapshot(A.query(cref, A.orderBy("ts", "asc"), A.limit(100)), snap => {
    list.innerHTML = snap.empty ? '<p class="clb-hint">Chưa có bình luận.</p>' : "";
    snap.forEach(c => {
      const d = c.data(), row = document.createElement("div");
      row.className = "clb-cmt";
      row.innerHTML = "<b>" + esc(d.name) + "</b><small>" + esc(when(d.ts)) + "</small>" + (isAdmin ? ' <button type="button" class="button clb-small clb-del">Xóa</button>' : "") + "<br>" + esc(d.text);
      const b = row.querySelector(".clb-del");
      if (b) b.onclick = () => A.deleteDoc(c.ref);
      list.appendChild(row);
    });
  }, () => {}));
  const send = wrap.querySelector(".pc-s");
  if (send) send.onclick = async () => {
    const ta = wrap.querySelector(".pc-t"), t = ta.value.trim();
    if (!t) return;
    send.disabled = true;
    try { await A.addDoc(cref, { name: isAdmin ? "Admin" : nick(member), text: t.slice(0, 500), ts: A.serverTimestamp() }); ta.value = ""; }
    catch (e) { alert("Không gửi được bình luận."); }
    send.disabled = false;
  };
}

async function loadFeed() {
  const box = $("#clbFeed");
  if (!box) return;
  feedUnsubs.forEach(f => f()); feedUnsubs = [];
  box.innerHTML = '<div class="clb-card"><p>Đang tải bài đăng…</p></div>';
  try {
    await ready;
    const snap = await A.getDocs(A.query(A.collection(db, "posts"), A.orderBy("ts", "desc"), A.limit(20)));
    if (snap.empty) { box.innerHTML = '<div class="clb-card"><p>Chưa có bài đăng nào. Hãy quay lại sau nhé!</p></div>'; return; }
    box.innerHTML = "";
    snap.forEach(d => {
      const p = d.data(), ids = p.photoIds || [], th = p.thumbs || [];
      const el = document.createElement("article");
      el.className = "clb-post";
      el.innerHTML = '<div class="clb-meta"><span>' + esc(when(p.ts)) + "</span>" + (isAdmin ? '<button type="button" class="button clb-small clb-del">Xóa bài</button>' : "") + "</div>" +
        '<div class="clb-text">' + esc(p.text || "") + "</div>" +
        (th.length ? '<div class="clb-grid">' + th.map((s, i) => '<img src="' + s + '" alt="Ảnh ' + (i + 1) + '" data-i="' + i + '">').join("") + '</div><p class="clb-hint">Bấm vào ảnh để xem lớn và bình luận riêng cho ảnh.</p>' : "");
      el.querySelectorAll("img").forEach(im => im.onclick = () => openPhoto(d.id, ids[+im.dataset.i]));
      const del = el.querySelector(".clb-del");
      if (del) del.onclick = async () => { if (confirm("Xóa bài đăng này cùng ảnh và bình luận?")) { await delPost(d.id, ids); loadFeed(); } };
      box.appendChild(el);
      mountPostComments(el, d.id);
    });
  } catch (e) { box.innerHTML = '<div class="clb-card"><p>Không tải được bài đăng. Vui lòng thử lại sau.</p></div>'; }
}

const modal = document.createElement("div");
modal.className = "clb-modal";
document.body.appendChild(modal);
let unsub = null;
function closeModal() { modal.classList.remove("on"); modal.innerHTML = ""; if (unsub) { unsub(); unsub = null; } }
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });

async function openPhoto(pid, phid) {
  if (!phid) return;
  modal.innerHTML = '<div class="clb-box"><p>Đang tải ảnh…</p></div>';
  modal.classList.add("on");
  try {
    const ph = await A.getDoc(A.doc(db, "posts", pid, "photos", phid));
    const canCmt = isAdmin || !!member;
    modal.innerHTML = '<div class="clb-box"><button type="button" class="button button-secondary clb-small clb-x" id="clbClose">Đóng ✕</button><img src="' + (ph.exists() ? ph.data().full : "") + '" alt="Ảnh CLB"><h3 style="margin:16px 0 4px">Bình luận</h3><div id="clbCmts"></div>' +
      (canCmt ? '<textarea class="clb-ta" id="clbCt" maxlength="500" placeholder="Viết bình luận…" style="min-height:70px"></textarea><button type="button" class="button clb-small" id="clbCsend">Gửi bình luận</button>' : '<p class="clb-hint">Đăng ký CLB để bình luận.</p>') + "</div>";
    $("#clbClose").onclick = closeModal;
    const list = $("#clbCmts"), cref = A.collection(db, "posts", pid, "photos", phid, "comments");
    unsub = A.onSnapshot(A.query(cref, A.orderBy("ts", "asc"), A.limit(200)), snap => {
      list.innerHTML = snap.empty ? '<p class="clb-hint">Chưa có bình luận.</p>' : "";
      snap.forEach(c => {
        const d = c.data(), row = document.createElement("div");
        row.className = "clb-cmt";
        row.innerHTML = "<b>" + esc(d.name) + "</b><small>" + esc(when(d.ts)) + "</small>" + (isAdmin ? ' <button type="button" class="button clb-small clb-del">Xóa</button>' : "") + "<br>" + esc(d.text);
        const b = row.querySelector(".clb-del");
        if (b) b.onclick = () => A.deleteDoc(c.ref);
        list.appendChild(row);
      });
    });
    const send = $("#clbCsend");
    if (send) send.onclick = async () => {
      const t = $("#clbCt").value.trim();
      if (!t) return;
      send.disabled = true;
      try { await A.addDoc(cref, { name: isAdmin ? "Admin" : nick(member), text: t.slice(0, 500), ts: A.serverTimestamp() }); $("#clbCt").value = ""; }
      catch (e) { alert("Không gửi được bình luận."); }
      send.disabled = false;
    };
  } catch (e) { modal.innerHTML = '<div class="clb-box"><button type="button" class="button button-secondary clb-small clb-x" id="clbClose">Đóng ✕</button><p>Không tải được ảnh.</p></div>'; $("#clbClose").onclick = closeModal; }
}

async function delPost(pid, ids) {
  const pcs = await A.getDocs(A.collection(db, "posts", pid, "comments"));
  for (const c of pcs.docs) await A.deleteDoc(c.ref);
  for (const phid of ids) {
    const cs = await A.getDocs(A.collection(db, "posts", pid, "photos", phid, "comments"));
    for (const c of cs.docs) await A.deleteDoc(c.ref);
    await A.deleteDoc(A.doc(db, "posts", pid, "photos", phid));
  }
  await A.deleteDoc(A.doc(db, "posts", pid));
}

async function shrink(file, max, q) {
  const url = URL.createObjectURL(file);
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
  const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
  c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  return c.toDataURL("image/jpeg", q);
}

async function count(col, ...w) {
  const r = await A.getCountFromServer(A.query(A.collection(db, col), ...w.map(x => A.where(...x))));
  return r.data().count;
}

async function loadStats() {
  const box = $("#clbStats");
  box.innerHTML = "<p>Đang tính số liệu…</p>";
  try {
    const [visits, uniq, fobo, mbti, mem] = await Promise.all([
      count("events", ["kind", "==", "visit"]), count("events", ["kind", "==", "visit"], ["first", "==", true]),
      count("events", ["kind", "==", "fobo"]), count("events", ["kind", "==", "mbti"]), count("members")
    ]);
    const lv = await Promise.all(LEVELS.map(l => count("events", ["kind", "==", "fobo"], ["level", "==", l])));
    const ty = await Promise.all(TYPES.map(t => count("events", ["kind", "==", "mbti"], ["mbti", "==", t])));
    const bars = (names, vals) => { const mx = Math.max(1, ...vals); return '<div class="clb-bars">' + names.map((n, i) => "<div><span>" + n + '</span><i style="width:' + (vals[i] / mx * 60) + '%"></i><b>' + vals[i] + "</b></div>").join("") + "</div>"; };
    box.innerHTML = '<div class="clb-stats">' +
      [["Lượt truy cập", visits], ["Người truy cập (thiết bị)", uniq], ["Lượt làm FOBO Check", fobo], ["Lượt xem Gợi ý nghề", mbti], ["Thành viên CLB", mem]].map(x => "<div class='clb-stat'><b>" + x[1] + "</b><span>" + x[0] + "</span></div>").join("") +
      "</div><h4>Mức độ FOBO của người làm bài</h4>" + bars(LEVELS, lv) + "<h4 style='margin-top:16px'>Nhóm MBTI</h4>" + bars(TYPES, ty) +
      '<p class="clb-hint">Người truy cập được đếm theo thiết bị/trình duyệt, nên là số ước lượng. Số liệu tính từ lúc gắn tính năng này.</p>';
  } catch (e) { box.innerHTML = "<p class='clb-msg err'>Không đọc được số liệu (kiểm tra Rules và đăng nhập admin).</p>"; }
}

async function loadMembers() {
  const box = $("#clbMembers");
  box.innerHTML = "<p>Đang tải…</p>";
  try {
    const s = await A.getDocs(A.query(A.collection(db, "members"), A.orderBy("ts", "desc"), A.limit(1000)));
    const rows = s.docs.map(d => [d.data().email, when(d.data().ts)]);
    box.innerHTML = "<p><b>" + rows.length + "</b> thành viên · <button type='button' class='button button-secondary clb-small' id='clbCsv'>Tải CSV</button></p><table class='clb-tbl'><tr><th>Gmail</th><th>Đăng ký lúc</th></tr>" + rows.map(r => "<tr><td>" + esc(r[0]) + "</td><td>" + esc(r[1]) + "</td></tr>").join("") + "</table>";
    $("#clbCsv").onclick = () => {
      const csv = "\ufeffgmail,dang_ky_luc\n" + rows.map(r => r.map(v => '"' + v.replace(/"/g, '""') + '"').join(",")).join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      a.download = "thanh-vien-clb.csv"; a.click();
    };
  } catch (e) { box.innerHTML = "<p class='clb-msg err'>Không tải được danh sách.</p>"; }
}

function renderAdmin() {
  setBody(`<div class="clb-card"><h3>Bảng quản trị</h3><p class="clb-hint">Đăng nhập: ${esc(auth.currentUser.email)} · <button type="button" class="button button-secondary clb-small" id="clbOut">Đăng xuất</button></p>
<h4 style="margin-top:18px">Thống kê <button type="button" class="button button-secondary clb-small" id="clbRef">Làm mới</button></h4><div id="clbStats"></div></div>
<div class="clb-card"><h3>Đăng bài mới</h3>
<textarea class="clb-ta" id="clbPt" placeholder="Nội dung bài viết…"></textarea>
<input type="file" id="clbPf" accept="image/*" multiple><p class="clb-hint">Tối đa 6 ảnh mỗi bài; ảnh được tự động nén trước khi đăng.</p>
<button type="button" class="button" id="clbPost" style="margin-top:12px">Đăng bài</button><div class="clb-msg" id="clbPm"></div></div>
<div class="clb-card"><h3>Thành viên</h3><button type="button" class="button button-secondary clb-small" id="clbLm">Xem danh sách</button><div id="clbMembers"></div></div>
<h3 style="margin:26px 0 12px;color:var(--navy)">Bảng tin</h3><div id="clbFeed"></div>`);
  $("#clbOut").onclick = async () => { await A.signOut(auth); await A.signInAnonymously(auth); };
  $("#clbRef").onclick = loadStats; $("#clbLm").onclick = loadMembers;
  $("#clbPost").onclick = async () => {
    const m = $("#clbPm"), text = $("#clbPt").value.trim(), files = [...$("#clbPf").files].slice(0, 6);
    m.className = "clb-msg";
    if (!text && !files.length) { m.textContent = "Hãy nhập nội dung hoặc chọn ảnh."; m.classList.add("err"); return; }
    $("#clbPost").disabled = true; m.textContent = "Đang xử lý ảnh và đăng bài…";
    try {
      const pref = A.doc(A.collection(db, "posts")), ids = [], thumbs = [];
      for (const f of files) {
        let full = await shrink(f, 1280, 0.75);
        if (full.length > 900000) full = await shrink(f, 900, 0.6);
        const pr = A.doc(A.collection(db, "posts", pref.id, "photos"));
        await A.setDoc(pr, { full, ts: A.serverTimestamp() });
        ids.push(pr.id); thumbs.push(await shrink(f, 420, 0.7));
      }
      await A.setDoc(pref, { text, photoIds: ids, thumbs, ts: A.serverTimestamp() });
      $("#clbPt").value = ""; $("#clbPf").value = ""; m.textContent = "Đã đăng bài.";
      loadFeed();
    } catch (e) { m.textContent = "Đăng bài thất bại, vui lòng thử lại."; m.classList.add("err"); }
    $("#clbPost").disabled = false;
  };
  loadStats(); loadFeed();
}

$("#clbAdminBtn").onclick = () => {
  if (!db || isAdmin) return;
  setBody('<div class="clb-card clb-join"><h3>Đăng nhập quản trị</h3><form id="clbLf"><input class="clb-in" id="clbAe" type="email" placeholder="Email admin" required><input class="clb-in" id="clbAp" type="password" placeholder="Mật khẩu" required><button class="button" type="submit">Đăng nhập</button> <button class="button button-secondary" type="button" id="clbBack">Quay lại</button><div class="clb-msg" id="clbLm2"></div></form></div>');
  $("#clbBack").onclick = render;
  $("#clbLf").onsubmit = async e => {
    e.preventDefault();
    try { await A.signInWithEmailAndPassword(auth, $("#clbAe").value.trim(), $("#clbAp").value); }
    catch (x) { const m = $("#clbLm2"); m.textContent = "Sai email hoặc mật khẩu."; m.className = "clb-msg err"; }
  };
};

render();
(async () => {
  if (!configured) return;
  try {
    const [app, au, fs] = await Promise.all([import(G + "firebase-app.js"), import(G + "firebase-auth.js"), import(G + "firebase-firestore.js")]);
    A = { ...au, ...fs };
    const a = app.initializeApp(FIREBASE_CONFIG);
    auth = au.getAuth(a); db = fs.getFirestore(a);
    ready = new Promise(res => {
      au.onAuthStateChanged(auth, u => {
        if (!u) { au.signInAnonymously(auth).catch(() => {}); return; }
        const was = isAdmin;
        isAdmin = !u.isAnonymous;
        res(u);
        if (!db._ftfInit || was !== isAdmin) { db._ftfInit = true; render(); }
      });
    });
    let seen = false; try { seen = sessionStorage.getItem("ftf_seen") === "1"; } catch (e) {}
    if (!seen) {
      let first = false;
      try { let v = localStorage.getItem("ftf_vid"); if (!v) { localStorage.setItem("ftf_vid", Date.now().toString(36) + Math.random().toString(36).slice(2)); first = true; } sessionStorage.setItem("ftf_seen", "1"); } catch (e) {}
      log({ kind: "visit", first });
    }
  } catch (e) { setBody('<div class="clb-card"><p>Không kết nối được máy chủ. Vui lòng thử lại sau.</p></div>'); }
})();

const st2 = document.createElement("style");
st2.textContent = `
.nav-links a{white-space:nowrap}
@media(min-width:1321px){
.nav-links{gap:2px}
.nav-links a{font-size:14px;padding:8px 9px}
.nav-container{padding:13px 18px}
.logo{font-size:19px}
}
@media(max-width:1320px){
.menu-toggle{display:block}
.nav-links{display:none;position:absolute;top:100%;left:0;right:0;background:#fff;flex-direction:column;align-items:stretch;gap:0;padding:8px 18px 16px;border-bottom:1px solid var(--line);box-shadow:0 14px 24px rgba(31,51,84,.12);max-height:calc(100vh - 62px);overflow:auto}
.nav-links.open{display:flex}
.nav-links li a{display:block;padding:14px 10px;border-radius:0;border-bottom:1px solid #edf1f6;font-size:16px}
.nav-links a.cta{margin-top:10px;text-align:center;border-radius:12px;border:0}
}
`;
document.head.appendChild(st2);
const st3 = document.createElement("style");
st3.textContent = `
.clb-banner{max-width:640px;margin:26px auto 0;background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px 18px;font-size:16px;color:var(--muted);box-shadow:var(--shadow)}
.clb-banner a{color:var(--navy);font-weight:800;text-decoration:underline}
`;
document.head.appendChild(st3);
const heroActions = $(".hero-actions");
if (heroActions) {
  heroActions.insertAdjacentHTML("beforeend", '<a href="#clb" class="button button-secondary">Tham gia CLB</a>');
  heroActions.insertAdjacentHTML("afterend", '<div class="clb-banner">🎓 Câu lạc bộ <b>FOBO to Focus</b> đang mở đăng ký. Chỉ cần Gmail để xem bài đăng, hình ảnh và bình luận. <a href="#clb">Tham gia ngay →</a></div>');
}
const st4 = document.createElement("style");
st4.textContent = `
.hero{min-height:auto!important;padding:96px 24px 56px!important;place-items:start center!important}
.hero-content{display:flex;flex-direction:column;align-items:center}
.hero-content>.clb-banner{order:-1;margin:0 auto 18px;width:100%}
.hero h1{margin:16px 0 12px}
.hero-actions{margin-top:24px}
.hero-stats{margin-top:30px}
@media(max-width:760px){
.hero{padding:74px 16px 44px!important}
.hero-content>.clb-banner{padding:11px 14px;font-size:14.5px;margin-bottom:14px;border-radius:14px}
.hero h1{margin:12px 0 10px}
.hero-description{font-size:15.5px}
.hero-actions{margin-top:18px;gap:10px}
.hero-stats{margin-top:22px}
}
`;
document.head.appendChild(st4);
