const $ = id => document.getElementById(id);

/* Tạo phần tử; chữ luôn được chèn dạng văn bản nên an toàn */
function tao(the, thuocTinh, ...con) {
  const e = document.createElement(the);
  Object.entries(thuocTinh || {}).forEach(([k, v]) => {
    if (k in e) e[k] = v; else e.setAttribute(k, v);
  });
  e.append(...con.filter(c => c !== null && c !== undefined && c !== ''));
  return e;
}

/* Gọi Apps Script. Không gửi cookie, nên không bị lỗi khi đăng nhập nhiều Gmail */
async function goi(ham, ...thamSo) {
  if (!/^https?:\/\/.+/.test(LINK_APPS_SCRIPT)) throw new Error('Chưa điền link Apps Script trong file cauhinh.js.');
  const dung = new AbortController();
  const hen = setTimeout(() => dung.abort(), 45000);
  let chu;
  try {
    const r = await fetch(LINK_APPS_SCRIPT, { method: 'POST', credentials: 'omit', signal: dung.signal,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ham, thamSo }) });
    chu = await r.text();
  } catch (e) {
    throw new Error('Lỗi kết nối, hãy thử lại.');
  } finally { clearTimeout(hen); }
  let r;
  try { r = JSON.parse(chu); }
  catch (e) { throw new Error('Google trả về lỗi. Hãy thử lại; nếu vẫn bị, kiểm tra link trong cauhinh.js và bản triển khai.'); }
  if (r.ok) return r.data;
  const e = new Error(r.loi);
  e.hetPhien = !!r.hetPhien;
  throw e;
}

let henBao;
function bao(chu, loi) {
  const b = $('bao');
  b.textContent = chu; b.className = loi ? 'loi' : ''; b.hidden = false;
  clearTimeout(henBao);
  henBao = setTimeout(() => { b.hidden = true; }, loi ? 6000 : 3000);
}

/* Khóa nút trong lúc chờ để không bấm 2 lần */
async function chay(nut, viec) {
  if (nut) nut.disabled = true;
  try { await viec(); }
  catch (e) { bao(e.message, true); if (e.hetPhien && window.hetPhien) window.hetPhien(); }
  finally { if (nut) nut.disabled = false; }
}

const tien = n => Math.round(n).toLocaleString('vi-VN');
const soVN = n => String(n).replace('.', ',');
const ngayVN = s => s.split('-').reverse().join('/');

/* Số lượng: chấp nhận 4,8 hoặc 4.8; để trống = 0 */
function docSL(chu) {
  const s = chu.trim();
  if (!s) return 0;
  return /^\d+([.,]\d{1,3})?$/.test(s) ? Number(s.replace(',', '.')) : NaN;
}
/* Ô tiền: tự thêm dấu chấm hàng nghìn */
const docTien = o => { const s = o.value.replace(/\D/g, ''); return s ? Number(s) : ''; };
document.addEventListener('input', e => {
  if (e.target.classList.contains('tien')) {
    const n = docTien(e.target);
    e.target.value = n === '' ? '' : tien(n);
  }
});

async function saoChep(o) {
  o.focus(); o.select(); o.setSelectionRange(0, o.value.length);
  let duoc = false;
  try { duoc = document.execCommand('copy'); } catch (e) {}
  if (!duoc) { try { await navigator.clipboard.writeText(o.value); duoc = true; } catch (e) {} }
  bao(duoc ? 'Đã sao chép' : 'Máy không cho sao chép tự động. Hãy nhấn giữ vào nội dung để chép.', !duoc);
}
