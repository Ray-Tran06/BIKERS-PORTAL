const express = require('express'), session = require('express-session'), bcrypt = require('bcryptjs'), { DatabaseSync } = require('node:sqlite'), path = require('path');
const db = new DatabaseSync(path.join(__dirname, 'pickbikers.db')); db.exec('PRAGMA foreign_keys=ON');
db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT,email TEXT UNIQUE,phone TEXT,pass TEXT,role TEXT DEFAULT 'Member',status TEXT DEFAULT 'Active',location TEXT DEFAULT '',bio TEXT DEFAULT '',created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS trips(id INTEGER PRIMARY KEY,name TEXT,dest TEXT,origin TEXT,date TEXT,km INT,days INT,cap INT,level TEXT,owner INT REFERENCES users(id) ON DELETE CASCADE,status TEXT DEFAULT 'Active');
CREATE TABLE IF NOT EXISTS joins(tid INT REFERENCES trips(id) ON DELETE CASCADE,uid INT REFERENCES users(id) ON DELETE CASCADE,PRIMARY KEY(tid,uid));
CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY,uid INT REFERENCES users(id) ON DELETE CASCADE,body TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP,status TEXT DEFAULT 'Active');
CREATE TABLE IF NOT EXISTS likes(pid INT REFERENCES posts(id) ON DELETE CASCADE,uid INT REFERENCES users(id) ON DELETE CASCADE,PRIMARY KEY(pid,uid));
CREATE TABLE IF NOT EXISTS comments(id INTEGER PRIMARY KEY,pid INT REFERENCES posts(id) ON DELETE CASCADE,uid INT REFERENCES users(id) ON DELETE CASCADE,body TEXT);`);
const Q = (s, ...a) => db.prepare(s).all(...a), Q1 = (s, ...a) => db.prepare(s).get(...a), R = (s, ...a) => db.prepare(s).run(...a);
const esc = s => String(s ?? '').trim().replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ago = s => { const m = (Date.now() - new Date(s.replace(' ', 'T') + 'Z')) / 6e4; return m < 1 ? 'vừa xong' : m < 60 ? Math.floor(m) + ' phút trước' : m < 1440 ? Math.floor(m / 60) + ' giờ trước' : Math.floor(m / 1440) + ' ngày trước' };
if (!Q1('SELECT COUNT(*) c FROM users').c) { // dữ liệu mẫu lần chạy đầu
    const mk = (n, e, r, l) => R('INSERT INTO users(name,email,phone,pass,role,location) VALUES(?,?,?,?,?,?)', n, e, '0900000000', bcrypt.hashSync(r == 'Admin' ? 'Admin@123' : 'Member@123', 10), r, l).lastInsertRowid;
    const a = mk('Admin', 'admin@pickbikers.vn', 'Admin', 'Huế'), q = mk('Minh Quân', 'quan@mail.com', 'Member', 'Hà Nội'), t = mk('Thu Trang', 'trang@mail.com', 'Member', 'Hà Nội'), k = mk('Văn Khoa', 'khoa@mail.com', 'Member', 'TP.HCM');
    [['Hà Giang Loop', 'Hà Giang', 'Hà Nội', '2026-12-05', 680, 4, 15, 'Khó', q], ['Đèo Hải Vân Sunrise', 'Đà Nẵng', 'Huế', '2026-11-22', 120, 1, 20, 'Dễ', a], ['Tây Bắc Mùa Lúa Chín', 'Mù Cang Chải', 'Hà Nội', '2026-12-12', 520, 3, 12, 'Vừa', t], ['Đà Lạt Cao Nguyên', 'Đà Lạt', 'TP.HCM', '2027-01-09', 310, 2, 16, 'Vừa', k], ['Phong Nha Adventure', 'Quảng Bình', 'Huế', '2026-12-20', 260, 2, 15, 'Dễ', a], ['Cực Bắc Lũng Cú', 'Lũng Cú', 'Hà Nội', '2027-02-01', 900, 5, 10, 'Khó', q]]
        .forEach(x => { const id = R('INSERT INTO trips(name,dest,origin,date,km,days,cap,level,owner) VALUES(?,?,?,?,?,?,?,?,?)', ...x).lastInsertRowid; R('INSERT INTO joins VALUES(?,?)', id, x[8]) });
    R('INSERT INTO posts(uid,body) VALUES(?,?)', q, 'Vừa hoàn thành Hà Giang Loop, đường đèo Mã Pí Lèng quá đỉnh! 🏍️');
    R('INSERT INTO posts(uid,body) VALUES(?,?)', t, 'Tips: kiểm tra phanh và dầu nhớt trước mỗi chuyến đi xa.');
}
// Bổ sung chuyến mẫu cho cả database hiện có, không tạo trùng khi khởi động lại.
const additionalTrips = [
    ['Sa Pa – Đèo Ô Quy Hồ', 'Sa Pa', 'Hà Nội', '2026-12-19', 320, 3, 12, 'Vừa', 'quan@mail.com'],
    ['Vịnh Hạ Long cuối tuần', 'Hạ Long', 'Hà Nội', '2026-12-26', 170, 2, 20, 'Dễ', 'trang@mail.com'],
    ['Ninh Bình – Tràng An', 'Tràng An, Ninh Bình', 'Hà Nội', '2027-01-02', 100, 2, 18, 'Dễ', 'khoa@mail.com'],
    ['Cao Bằng – Thác Bản Giốc', 'Thác Bản Giốc, Cao Bằng', 'Hà Nội', '2027-01-16', 350, 3, 12, 'Vừa', 'quan@mail.com'],
    ['Tam Đảo săn mây', 'Tam Đảo', 'Hà Nội', '2027-01-30', 90, 1, 15, 'Dễ', 'trang@mail.com'],
    ['Hội An – Bán đảo Sơn Trà', 'Hội An, Đà Nẵng', 'Huế', '2027-02-06', 160, 2, 16, 'Dễ', 'admin@pickbikers.vn'],
    ['Quy Nhơn – Eo Gió', 'Eo Gió, Quy Nhơn', 'Đà Nẵng', '2027-02-20', 320, 3, 12, 'Vừa', 'trang@mail.com'],
    ['Nha Trang – Vĩnh Hy', 'Vĩnh Hy, Ninh Thuận', 'Nha Trang', '2027-03-06', 220, 2, 14, 'Vừa', 'khoa@mail.com'],
    ['Buôn Ma Thuột – Hồ Lắk', 'Hồ Lắk, Đắk Lắk', 'Đà Lạt', '2027-03-20', 190, 2, 12, 'Vừa', 'khoa@mail.com'],
    ['Mũi Né – Bàu Trắng', 'Bàu Trắng, Mũi Né', 'TP.HCM', '2027-04-03', 220, 2, 18, 'Dễ', 'khoa@mail.com'],
    ['Cần Thơ – Chợ nổi Cái Răng', 'Cần Thơ', 'TP.HCM', '2027-04-17', 170, 2, 15, 'Dễ', 'trang@mail.com'],
    ['Măng Đen – Kon Tum', 'Măng Đen, Kon Tum', 'Pleiku', '2027-05-01', 150, 2, 12, 'Vừa', 'quan@mail.com'],
    ['Côn Đảo cuối tuần', 'Côn Đảo', 'Vũng Tàu', '2027-05-15', 180, 3, 10, 'Vừa', 'admin@pickbikers.vn'],
    ['Đồng Văn – Mèo Vạc', 'Mèo Vạc, Hà Giang', 'Hà Nội', '2027-05-29', 420, 3, 12, 'Khó', 'quan@mail.com'],
    ['Phú Yên – Gành Đá Đĩa', 'Gành Đá Đĩa, Phú Yên', 'Quy Nhơn', '2027-06-12', 120, 2, 12, 'Dễ', 'trang@mail.com']
];
const fallbackOwner = Q1('SELECT id FROM users ORDER BY id LIMIT 1');
if (!fallbackOwner) throw new Error('Không thể thêm chuyến mẫu khi chưa có tài khoản người dùng.');
additionalTrips.forEach(([name, dest, origin, date, km, days, cap, level, email]) => {
    if (Q1('SELECT 1 FROM trips WHERE name=? AND date=?', name, date)) return;
    const owner = Q1('SELECT id FROM users WHERE email=?', email) || fallbackOwner;
    const id = R('INSERT INTO trips(name,dest,origin,date,km,days,cap,level,owner) VALUES(?,?,?,?,?,?,?,?,?)', name, dest, origin, date, km, days, cap, level, owner.id).lastInsertRowid;
    R('INSERT OR IGNORE INTO joins(tid,uid) VALUES(?,?)', id, owner.id);
});
const app = express();
app.use(express.json({ limit: '50kb' }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.use('/style.css', express.static(path.join(__dirname, 'style.css')));
app.use('/app.js', express.static(path.join(__dirname, 'app.js')));
app.use('/images', express.static(path.join(__dirname, 'images')));
app.use(session({ secret: process.env.SECRET || 'pick-bikers-dev-secret', resave: false, saveUninitialized: false, cookie: { httpOnly: true, sameSite: 'lax', maxAge: 6048e5 } }));
const bad = (res, m, c = 400) => res.status(c).json({ error: m });
const need = (req, res, next) => { const u = req.session.uid && Q1('SELECT * FROM users WHERE id=?', req.session.uid); if (!u || u.status != 'Active') return bad(res, 'Vui lòng đăng nhập', 401); req.u = u; next() };
const adm = (req, res, next) => req.u.role == 'Admin' ? next() : bad(res, 'Chỉ Admin được thực hiện', 403);
const cnt = `(SELECT COUNT(*) FROM joins j WHERE j.tid=t.id)`;
app.get('/api/state', (req, res) => {
    const me = (req.session.uid && Q1(`SELECT id,name,email,phone,role,location,bio FROM users WHERE id=? AND status='Active'`, req.session.uid)) || null, id = me ? me.id : 0;
    const trips = Q(`SELECT t.id,t.name n,t.dest d,t.origin "from",t.date,t.km,t.days,t.cap "max",t.level lv,u.name o,(t.owner=?) mine,${cnt} p FROM trips t JOIN users u ON u.id=t.owner WHERE t.status='Active' ORDER BY t.date`, id);
    const pt = db.prepare('SELECT u.name FROM joins j JOIN users u ON u.id=j.uid WHERE j.tid=? LIMIT 8'); trips.forEach(t => t.parts = pt.all(t.id).map(x => x.name));
    const joined = {}; Q('SELECT tid FROM joins WHERE uid=?', id).forEach(r => joined[r.tid] = 1);
    const cm = db.prepare('SELECT body FROM comments WHERE pid=? ORDER BY id');
    const posts = Q(`SELECT p.id,u.name u,p.created t,p.body c,(SELECT COUNT(*) FROM likes l WHERE l.pid=p.id) l,(p.uid=?) mine FROM posts p JOIN users u ON u.id=p.uid WHERE p.status='Active' ORDER BY p.id DESC LIMIT 50`, id);
    posts.forEach(p => { p.t = ago(p.t); p.cm = cm.all(p.id).map(x => x.body) });
    const out = { me, trips, joined, posts, stats: { users: Q1('SELECT COUNT(*) c FROM users').c, trips: trips.length, posts: posts.length } };
    if (me && me.role == 'Admin') out.admin = { users: Q('SELECT id,name,email,role,status FROM users'), trips: Q(`SELECT t.id,t.name n,u.name o,t.date,${cnt} p,t.status FROM trips t JOIN users u ON u.id=t.owner`), posts: Q(`SELECT p.id,u.name u,p.body c,substr(p.created,1,10) date,p.status FROM posts p JOIN users u ON u.id=p.uid`) };
    res.json(out)
});
app.post('/api/register', (req, res) => {
    const b = req.body, name = esc(b.name), email = String(b.email || '').trim().toLowerCase(), phone = String(b.phone || '').trim(), pw = String(b.password || '');
    if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || !/^0\d{9}$/.test(phone) || pw.length < 8 || !/\d/.test(pw)) return bad(res, 'Dữ liệu không hợp lệ');
    if (Q1('SELECT 1 FROM users WHERE email=?', email)) return bad(res, 'Email đã được đăng ký', 409);
    const id = R('INSERT INTO users(name,email,phone,pass) VALUES(?,?,?,?)', name, email, phone, bcrypt.hashSync(pw, 10)).lastInsertRowid;
    req.session.regenerate(() => { req.session.uid = id; res.json({ ok: 1 }) })
});
app.post('/api/login', (req, res) => {
    const u = Q1('SELECT * FROM users WHERE email=?', String(req.body.email || '').trim().toLowerCase());
    if (!u || !bcrypt.compareSync(String(req.body.password || ''), u.pass)) return bad(res, 'Email hoặc mật khẩu không đúng', 401);
    if (u.status != 'Active') return bad(res, 'Tài khoản đã bị khóa', 403);
    req.session.regenerate(() => { req.session.uid = u.id; res.json({ ok: 1 }) })
});
app.post('/api/logout', (req, res) => req.session.destroy(() => res.json({ ok: 1 })));
app.put('/api/me', need, (req, res) => { const n = esc(req.body.name); if (n.length < 2) return bad(res, 'Tên không hợp lệ'); R('UPDATE users SET name=?,location=?,bio=? WHERE id=?', n, esc(req.body.location).slice(0, 60), esc(req.body.bio).slice(0, 300), req.u.id); res.json({ ok: 1 }) });
app.post('/api/trips', need, (req, res) => {
    const b = req.body, v = [esc(b.name), esc(b.dest), esc(b.origin), String(b.date || ''), Math.round(+b.km), Math.round(+b.days), Math.round(+b.cap), b.level];
    if (v[0].length < 3 || !v[1] || !v[2] || !/^\d{4}-\d\d-\d\d$/.test(v[3]) || !(v[4] > 0) || !(v[5] > 0) || !(v[6] >= 2 && v[6] <= 100) || !['Dễ', 'Vừa', 'Khó'].includes(v[7])) return bad(res, 'Thông tin chuyến đi chưa hợp lệ');
    const id = R('INSERT INTO trips(name,dest,origin,date,km,days,cap,level,owner) VALUES(?,?,?,?,?,?,?,?,?)', ...v, req.u.id).lastInsertRowid; R('INSERT INTO joins VALUES(?,?)', id, req.u.id); res.json({ id })
});
app.post('/api/trips/:id/join', need, (req, res) => {
    const t = Q1(`SELECT cap,(SELECT COUNT(*) FROM joins WHERE tid=trips.id) n FROM trips WHERE id=? AND status='Active'`, req.params.id);
    if (!t) return bad(res, 'Không tìm thấy chuyến đi', 404);
    if (Q1('SELECT 1 FROM joins WHERE tid=? AND uid=?', req.params.id, req.u.id)) return res.json({ ok: 1 });
    if (t.n >= t.cap) return bad(res, 'Chuyến đi đã hết chỗ', 409);
    R('INSERT INTO joins VALUES(?,?)', req.params.id, req.u.id); res.json({ ok: 1 })
});
app.delete('/api/trips/:id/join', need, (req, res) => { R('DELETE FROM joins WHERE tid=? AND uid=?', req.params.id, req.u.id); res.json({ ok: 1 }) });
app.post('/api/posts', need, (req, res) => { const c = esc(req.body.body); if (!c || c.length > 1000) return bad(res, 'Nội dung không hợp lệ'); R('INSERT INTO posts(uid,body) VALUES(?,?)', req.u.id, c); res.json({ ok: 1 }) });
app.post('/api/posts/:id/like', need, (req, res) => {
    if (!Q1(`SELECT 1 FROM posts WHERE id=? AND status='Active'`, req.params.id)) return bad(res, 'Không tìm thấy bài', 404);
    R(Q1('SELECT 1 FROM likes WHERE pid=? AND uid=?', req.params.id, req.u.id) ? 'DELETE FROM likes WHERE pid=? AND uid=?' : 'INSERT INTO likes(pid,uid) VALUES(?,?)', req.params.id, req.u.id); res.json({ ok: 1 })
});
app.post('/api/posts/:id/comments', need, (req, res) => {
    const c = esc(req.body.body); if (!c || c.length > 300) return bad(res, 'Bình luận không hợp lệ');
    if (!Q1(`SELECT 1 FROM posts WHERE id=? AND status='Active'`, req.params.id)) return bad(res, 'Không tìm thấy bài', 404);
    R('INSERT INTO comments(pid,uid,body) VALUES(?,?,?)', req.params.id, req.u.id, c); res.json({ ok: 1 })
});
const T = { users: 'users', trips: 'trips', posts: 'posts' };
const chk = (req, res, next) => { if (!T[req.params.t]) return bad(res, 'Sai loại', 404); if (req.params.t == 'users' && req.params.id == req.u.id) return bad(res, 'Không thể thao tác trên chính mình'); next() };
app.patch('/api/admin/:t/:id', need, adm, chk, (req, res) => { R(`UPDATE ${T[req.params.t]} SET status=CASE status WHEN 'Active' THEN 'Suspended' ELSE 'Active' END WHERE id=?`, req.params.id); res.json({ ok: 1 }) });
app.delete('/api/admin/:t/:id', need, adm, chk, (req, res) => { R(`DELETE FROM ${T[req.params.t]} WHERE id=?`, req.params.id); res.json({ ok: 1 }) });
app.use((e, req, res, next) => { console.error(e); bad(res, 'Lỗi máy chủ', 500) });
const PORT = process.env.PORT || 3000; app.listen(PORT, () => console.log('PICK BIKERS chạy tại http://localhost:' + PORT));
