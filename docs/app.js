const G = ['#7c2d12', '#1e3a5f', '#14532d', '#581c87', '#713f12', '#134e4a'];
let trips = [], joined = {}, posts = [], users = [], atrips = [], aposts = [], me = null, stats = { users: 0, trips: 0, posts: 0 };
const favoriteTripIds = new Set((localStorage.getItem('pickBikersFavoriteTrips') || '').split(',').filter(Boolean));
let tripPage = 1;
let demoMode = false;
const demoTripData = [
    ['Hà Giang Loop', 'Hà Giang', 'Hà Nội', '2026-12-05', 680, 4, 15, 'Khó', 'Minh Quân'],
    ['Đèo Hải Vân Sunrise', 'Đà Nẵng', 'Huế', '2026-11-22', 120, 1, 20, 'Dễ', 'Admin'],
    ['Tây Bắc Mùa Lúa Chín', 'Mù Cang Chải', 'Hà Nội', '2026-12-12', 520, 3, 12, 'Vừa', 'Thu Trang'],
    ['Đà Lạt Cao Nguyên', 'Đà Lạt', 'TP.HCM', '2027-01-09', 310, 2, 16, 'Vừa', 'Văn Khoa'],
    ['Phong Nha Adventure', 'Quảng Bình', 'Huế', '2026-12-20', 260, 2, 15, 'Dễ', 'Admin'],
    ['Cực Bắc Lũng Cú', 'Lũng Cú', 'Hà Nội', '2027-02-01', 900, 5, 10, 'Khó', 'Minh Quân'],
    ['Sa Pa – Đèo Ô Quy Hồ', 'Sa Pa', 'Hà Nội', '2026-12-19', 320, 3, 12, 'Vừa', 'Minh Quân'],
    ['Vịnh Hạ Long cuối tuần', 'Hạ Long', 'Hà Nội', '2026-12-26', 170, 2, 20, 'Dễ', 'Thu Trang'],
    ['Ninh Bình – Tràng An', 'Tràng An, Ninh Bình', 'Hà Nội', '2027-01-02', 100, 2, 18, 'Dễ', 'Văn Khoa'],
    ['Cao Bằng – Thác Bản Giốc', 'Thác Bản Giốc, Cao Bằng', 'Hà Nội', '2027-01-16', 350, 3, 12, 'Vừa', 'Minh Quân'],
    ['Tam Đảo săn mây', 'Tam Đảo', 'Hà Nội', '2027-01-30', 90, 1, 15, 'Dễ', 'Thu Trang'],
    ['Hội An – Bán đảo Sơn Trà', 'Hội An, Đà Nẵng', 'Huế', '2027-02-06', 160, 2, 16, 'Dễ', 'Admin'],
    ['Quy Nhơn – Eo Gió', 'Eo Gió, Quy Nhơn', 'Đà Nẵng', '2027-02-20', 320, 3, 12, 'Vừa', 'Thu Trang'],
    ['Nha Trang – Vĩnh Hy', 'Vĩnh Hy, Ninh Thuận', 'Nha Trang', '2027-03-06', 220, 2, 14, 'Vừa', 'Văn Khoa'],
    ['Buôn Ma Thuột – Hồ Lắk', 'Hồ Lắk, Đắk Lắk', 'Đà Lạt', '2027-03-20', 190, 2, 12, 'Vừa', 'Văn Khoa'],
    ['Mũi Né – Bàu Trắng', 'Bàu Trắng, Mũi Né', 'TP.HCM', '2027-04-03', 220, 2, 18, 'Dễ', 'Văn Khoa'],
    ['Cần Thơ – Chợ nổi Cái Răng', 'Cần Thơ', 'TP.HCM', '2027-04-17', 170, 2, 15, 'Dễ', 'Thu Trang'],
    ['Măng Đen – Kon Tum', 'Măng Đen, Kon Tum', 'Pleiku', '2027-05-01', 150, 2, 12, 'Vừa', 'Minh Quân'],
    ['Côn Đảo cuối tuần', 'Côn Đảo', 'Vũng Tàu', '2027-05-15', 180, 3, 10, 'Vừa', 'Admin'],
    ['Đồng Văn – Mèo Vạc', 'Mèo Vạc, Hà Giang', 'Hà Nội', '2027-05-29', 420, 3, 12, 'Khó', 'Minh Quân'],
    ['Phú Yên – Gành Đá Đĩa', 'Gành Đá Đĩa, Phú Yên', 'Quy Nhơn', '2027-06-12', 120, 2, 12, 'Dễ', 'Thu Trang']
];

function demoState() {
    const saved = localStorage.getItem('pickBikersDemoTrips');
    const extra = saved ? JSON.parse(saved) : [];
    const demoTrips = [...demoTripData, ...extra].map((x, i) => ({
        id: i + 1, n: x[0], d: x[1], from: x[2], date: x[3], km: x[4], days: x[5], max: x[6], lv: x[7], o: x[8],
        mine: 0, p: i === 0 ? 8 : i === 1 ? 6 : 3, parts: [x[8], 'Minh Quân', 'Thu Trang'].filter((v, index, arr) => arr.indexOf(v) === index)
    }));
    let demoPosts = [
        { id: 1, u: 'Minh Quân', t: '15 phút trước', c: 'Vừa hoàn thành Hà Giang Loop, đường đèo Mã Pí Lèng quá đỉnh! 🏍️', l: 12, mine: 0, cm: ['Cung đường tuyệt!'] },
        { id: 2, u: 'Thu Trang', t: '2 giờ trước', c: 'Tips: kiểm tra phanh và dầu nhớt trước mỗi chuyến đi xa.', l: 8, mine: 0, cm: [] }
    ];
    try { demoPosts = JSON.parse(localStorage.getItem('pickBikersDemoPosts') || 'null') || demoPosts } catch (_) { }
    return { me: me || (() => { try { return JSON.parse(localStorage.getItem('pickBikersDemoMe') || 'null') } catch (_) { return null } })(), trips: demoTrips, joined: JSON.parse(localStorage.getItem('pickBikersDemoJoined') || '{}'), posts: demoPosts, stats: { users: 4, trips: demoTrips.length, posts: demoPosts.length } };
}

async function demoApi(method, url, body) {
    if (url === '/state') return demoState();
    if (url === '/login') {
        const u = { id: 1, name: body.email === 'admin@pickbikers.vn' ? 'Admin' : 'Minh Quân', email: body.email, phone: '0900000000', role: body.email === 'admin@pickbikers.vn' ? 'Admin' : 'Member', location: 'Việt Nam', bio: '' };
        me = u; localStorage.setItem('pickBikersDemoMe', JSON.stringify(u)); return { ok: 1 };
    }
    if (url === '/register') {
        const u = { id: 99, name: body.name, email: body.email, phone: body.phone, role: 'Member', location: '', bio: '' };
        me = u; localStorage.setItem('pickBikersDemoMe', JSON.stringify(u)); return { ok: 1 };
    }
    if (url === '/logout') { me = null; localStorage.removeItem('pickBikersDemoMe'); return { ok: 1 } }
    if (url === '/trips' && method === 'POST') {
        const saved = JSON.parse(localStorage.getItem('pickBikersDemoTrips') || '[]');
        const trip = [body.name, body.dest, body.origin, body.date, Number(body.km), Number(body.days), Number(body.cap), body.level, me ? me.name : 'Minh Quân'];
        saved.push(trip); localStorage.setItem('pickBikersDemoTrips', JSON.stringify(saved));
        return { id: demoState().trips.length + 1 };
    }
    const tripMatch = url.match(/^\/trips\/(\d+)\/join$/);
    if (tripMatch) {
        const joinedSaved = JSON.parse(localStorage.getItem('pickBikersDemoJoined') || '{}');
        if (method === 'POST') joinedSaved[tripMatch[1]] = 1; else delete joinedSaved[tripMatch[1]];
        localStorage.setItem('pickBikersDemoJoined', JSON.stringify(joinedSaved)); return { ok: 1 };
    }
    if (url === '/posts' && method === 'POST') {
        const saved = JSON.parse(localStorage.getItem('pickBikersDemoPosts') || 'null') || [
            { id: 1, u: 'Minh Quân', t: '15 phút trước', c: 'Vừa hoàn thành Hà Giang Loop, đường đèo Mã Pí Lèng quá đỉnh! 🏍️', l: 12, mine: 0, cm: ['Cung đường tuyệt!'] },
            { id: 2, u: 'Thu Trang', t: '2 giờ trước', c: 'Tips: kiểm tra phanh và dầu nhớt trước mỗi chuyến đi xa.', l: 8, mine: 0, cm: [] }
        ];
        saved.unshift({ id: Date.now(), u: me ? me.name : 'Khách', t: 'vừa xong', c: body.body, l: 0, mine: 1, cm: [] });
        localStorage.setItem('pickBikersDemoPosts', JSON.stringify(saved)); return { ok: 1 };
    }
    const likeMatch = url.match(/^\/posts\/(\d+)\/like$/);
    if (likeMatch) {
        const saved = JSON.parse(localStorage.getItem('pickBikersDemoPosts') || 'null');
        if (saved) { const post = saved.find(p => String(p.id) === likeMatch[1]); if (post) post.l = (post.l || 0) + 1; localStorage.setItem('pickBikersDemoPosts', JSON.stringify(saved)); }
        return { ok: 1 };
    }
    const commentMatch = url.match(/^\/posts\/(\d+)\/comments$/);
    if (commentMatch) {
        const saved = JSON.parse(localStorage.getItem('pickBikersDemoPosts') || 'null');
        if (saved) { const post = saved.find(p => String(p.id) === commentMatch[1]); if (post) post.cm.push(body.body); localStorage.setItem('pickBikersDemoPosts', JSON.stringify(saved)); }
        return { ok: 1 };
    }
    return { ok: 1 };
}

const api = async (method, url, body) => {
    if (demoMode) return demoApi(method, url, body);
    try {
        const r = await fetch('/api' + url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
        const j = await r.json().catch(() => ({}));
        if (r.status === 404 && (r.headers.get('content-type') || '').includes('text/html')) { demoMode = true; return demoApi(method, url, body) }
        if (!r.ok) throw new Error(j.error || 'Lỗi');
        return j;
    } catch (error) {
        if (error instanceof TypeError) { demoMode = true; return demoApi(method, url, body) }
        throw error;
    }
};
async function load() {
    const s = await api('GET', '/state');
    me = s.me;
    trips = s.trips;
    joined = s.joined;
    posts = s.posts;
    stats = s.stats;
    const a = s.admin || {};
    users = (a.users || []).map(u => [u.id, u.name, u.email, u.role, u.status]);
    atrips = (a.trips || []).map(t => [t.id, t.n, t.o, t.date, t.p, t.status]);
    aposts = (a.posts || []).map(p => [p.id, p.u, p.c.slice(0, 40), p.date, p.status]);
}
async function doLogout() { await api('POST', '/logout'); await load(); toast('Đã đăng xuất'); if (location.hash == '#home') route(); else location.hash = '#home' }
const cloneTemplate = id => document.getElementById(id).content.firstElementChild.cloneNode(true);
function newTrip() {
    if (!me) { toast('Vui lòng đăng nhập'); location.hash = '#login'; return }
    $('#ov').replaceChildren(cloneTemplate('new-trip-modal'));
    $('#n').onclick = () => $('#ov').innerHTML = '';
    $('#y').onclick = () => api('POST', '/trips', { name: $('#nn').value, dest: $('#nd').value, origin: $('#no').value, date: $('#ndt').value, km: $('#nk').value, days: $('#ny').value, cap: $('#nc').value, level: $('#nl').value }).then(async r => { $('#ov').innerHTML = ''; await load(); toast('✔ Đã tạo chuyến đi'); location.hash = '#trip-' + r.id }).catch(x => $('#ne').textContent = x.message)
}
const $ = s => document.querySelector(s), app = $('#app');
const ini = n => n.split(' ').map(w => w[0]).slice(-2).join('');
const av = n => `<span class="av">${ini(n)}</span>`;
const cov = i => `data-cover="${(((i - 1) % 6) + 6) % 6 + 1}"`;
function tcard(t, withActions = false) {
    const favorite = favoriteTripIds.has(String(t.id));
    const tools = withActions ? `<div class="trip-card-tools"><button class="trip-tool ${favorite ? 'is-favorite' : ''}" type="button" data-favorite="${t.id}" aria-label="${favorite ? 'Bỏ khỏi yêu thích' : 'Thêm vào yêu thích'}" aria-pressed="${favorite}" title="${favorite ? 'Bỏ khỏi yêu thích' : 'Thêm vào yêu thích'}">${favorite ? '★' : '☆'}</button><button class="trip-tool" type="button" data-share="${t.id}" aria-label="Chia sẻ chuyến đi" title="Chia sẻ">↗</button></div>` : '';
    return `<article class="card trip-card"><div class="cov trip-card-cover" ${cov(t.id)}></div>${tools}<div class="pad"><h3>${t.n}</h3><p class="m">📍 ${t.from} → ${t.d}<br>📅 ${t.date} · ${t.km} km · ${t.days} ngày<br>👥 ${t.p}/${t.max} · <span class="badge ${t.lv}">${t.lv}</span></p><a class="btn s" href="#trip-${t.id}">Xem chuyến đi</a></div></article>`;
}
function toast(m) { const e = document.createElement('div'); e.className = 'toast'; e.textContent = m; document.body.append(e); setTimeout(() => e.remove(), 2200) }
function modal(msg, ok, danger) { const dialog = cloneTemplate('confirm-modal'); dialog.querySelector('[data-modal-message]').textContent = msg; dialog.querySelector('[data-modal-confirm]').classList.toggle('d', !!danger); $('#ov').replaceChildren(dialog); dialog.querySelector('[data-modal-cancel]').onclick = () => $('#ov').replaceChildren(); dialog.querySelector('[data-modal-confirm]').onclick = () => { $('#ov').replaceChildren(); ok() } }
const pages = {
    home() {
        const page = cloneTemplate('page-home');
        page.querySelector('.marq div').innerHTML = ['HÀ GIANG', 'ĐÈO HẢI VÂN', 'TÂY BẮC', 'ĐÀ LẠT', 'PHONG NHA', 'LŨNG CÚ'].map(x => x + '<b>✦</b>').join('').repeat(4);
        page.querySelector('#home-trips').innerHTML = trips.slice(0, 4).map(t => tcard(t)).join('');
        page.querySelector('#home-riders').textContent = stats.users;
        page.querySelector('#home-trip-count').textContent = stats.trips;
        page.querySelector('#home-post-count').textContent = stats.posts;
        page.querySelector('#home-destinations').textContent = new Set(trips.map(t => t.d)).size;
        page.querySelector('#home-posts').innerHTML = posts.map(postHTML).join('');
        return page;
    },
    login() { return cloneTemplate('page-login') },
    register() { return cloneTemplate('page-register') },
    trips() { return cloneTemplate('page-trips') },
    trip(id) {
        const t = trips.find(x => String(x.id) === String(id));
        if (!t) {
            const page = cloneTemplate('page-server-error');
            page.querySelector('h2').textContent = 'Không tìm thấy chuyến đi';
            page.querySelector('p').textContent = 'Chuyến đi có thể đã bị gỡ hoặc liên kết không còn tồn tại.';
            return page;
        }
        const page = cloneTemplate('page-trip'), joinedTrip = joined[t.id];
        page.querySelector('[data-trip-cover]').setAttribute('data-cover', (((t.id - 1) % 6) + 6) % 6 + 1);
        page.querySelector('[data-trip-name]').textContent = t.n;
        page.querySelector('[data-trip-destination]').textContent = t.d;
        page.querySelector('[data-trip-organizer]').innerHTML = `${av(t.o)} ${t.o}`;
        page.querySelector('[data-trip-origin]').textContent = t.from;
        page.querySelector('[data-trip-date]').textContent = t.date;
        page.querySelector('[data-trip-distance]').textContent = t.km;
        page.querySelector('[data-trip-days]').textContent = t.days;
        page.querySelector('[data-trip-level]').textContent = t.lv;
        page.querySelector('[data-trip-level]').className = t.lv;
        page.querySelector('[data-trip-capacity]').textContent = t.max;
        page.querySelector('[data-trip-participant-count]').textContent = t.p;
        page.querySelector('[data-trip-participants]').innerHTML = (t.parts || []).map(av).join('');
        page.querySelector('[data-trip-organizer-card]').innerHTML = `${av(t.o)} ${t.o}`;
        page.querySelector('[data-trip-spots]').textContent = t.max - t.p;
        page.querySelector('[data-trip-capacity-card]').textContent = t.max;
        page.querySelector('#jb').textContent = joinedTrip ? 'Leave Trip' : 'Join Trip';
        page.querySelector('#jb').classList.toggle('d', !!joinedTrip);
        return page;
    },
    community() {
        const page = cloneTemplate('page-community');
        page.querySelector('[data-community-avatar]').innerHTML = av(me ? me.name : '?');
        page.querySelector('#pl').innerHTML = posts.map(postHTML).join('');
        page.querySelector('[data-community-trips]').innerHTML = trips.slice(0, 3).map(t => t.n).join('<br>');
        page.querySelector('[data-community-riders]').textContent = stats.users;
        page.querySelector('[data-community-posts]').textContent = stats.posts;
        return page;
    }
};
function postHTML(p, i) { return `<div class="card pad post-card"><div class="row">${av(p.u)}<div><b>${p.u}</b><br><span class="m">${p.t}</span></div></div><p>${p.c}</p><div class="row"><a data-l="${p.id}">👍 ${p.l}</a><a>💬 ${p.cm.length}</a><a>↗ Share</a></div>${p.cm.map(c => `<p class="m">— ${c}</p>`).join('')}<div class="row comment-actions"><input data-c="${p.id}" placeholder="Viết bình luận..."><button class="btn s" data-cs="${p.id}">Gửi</button></div></div>` }
const data = { u: () => users, t: () => atrips, p: () => aposts };
function renderTripResults() {
    const q = $('#q').value.trim().toLocaleLowerCase('vi'), from = $('#date-from').value, to = $('#date-to').value;
    const minValue = $('#km-min').value, maxValue = $('#km-max').value;
    const minKm = minValue === '' ? null : Number(minValue), maxKm = maxValue === '' ? null : Number(maxValue);
    const minError = minKm !== null && (!Number.isFinite(minKm) || minKm < 0);
    const maxError = maxKm !== null && (!Number.isFinite(maxKm) || maxKm < 0);
    const rangeError = minError || maxError || (minKm !== null && maxKm !== null && minKm > maxKm);
    const dateError = from && to && from > to;
    const summary = $('#trip-summary'), results = $('#tg'), pagination = $('#trip-pagination');
    if (rangeError || dateError) {
        summary.textContent = rangeError ? 'Khoảng quãng đường không hợp lệ.' : 'Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.';
        results.innerHTML = `<div class="card pad empty-results"><h3>Kiểm tra lại bộ lọc</h3><p class="m">${summary.textContent}</p></div>`;
        pagination.replaceChildren();
        return;
    }

    const minSeats = Number($('#free-seats').value);
    const filtered = trips.filter(t => {
        const searchable = [t.n, t.d, t.from, t.o].join(' ').toLocaleLowerCase('vi');
        const freeSeats = t.max - t.p;
        return searchable.includes(q) &&
            (!from || t.date >= from) &&
            (!to || t.date <= to) &&
            (minKm === null || t.km >= minKm) &&
            (maxKm === null || t.km <= maxKm) &&
            (!$('#level').value || t.lv === $('#level').value) &&
            freeSeats >= minSeats &&
            (!$('#favorites-only').checked || favoriteTripIds.has(String(t.id)));
    });
    const sorters = {
        'date-asc': (a, b) => a.date.localeCompare(b.date),
        'date-desc': (a, b) => b.date.localeCompare(a.date),
        'distance-asc': (a, b) => a.km - b.km,
        'distance-desc': (a, b) => b.km - a.km,
        'name-asc': (a, b) => a.n.localeCompare(b.n, 'vi'),
        'seats-desc': (a, b) => (b.max - b.p) - (a.max - a.p)
    };
    filtered.sort(sorters[$('#trip-sort').value]);
    const pageSize = Number($('#page-size').value);
    const pageCount = Math.ceil(filtered.length / pageSize);
    tripPage = Math.min(tripPage, Math.max(pageCount, 1));
    const first = (tripPage - 1) * pageSize;
    const currentTrips = filtered.slice(first, first + pageSize);
    results.innerHTML = currentTrips.length
        ? currentTrips.map(t => tcard(t, true)).join('')
        : '<div class="card pad empty-results"><h3>Không tìm thấy chuyến đi</h3><p class="m">Thử đổi từ khóa hoặc bộ lọc khác.</p></div>';
    summary.textContent = filtered.length
        ? `Hiển thị ${first + 1}–${first + currentTrips.length} trong ${filtered.length} chuyến đi`
        : 'Không có chuyến đi phù hợp với bộ lọc.';
    const firstPage = Math.max(1, Math.min(tripPage - 2, pageCount - 4));
    const lastPage = Math.min(pageCount, firstPage + 4);
    const pageButtons = Array.from({ length: lastPage - firstPage + 1 }, (_, i) => firstPage + i);
    pagination.innerHTML = pageCount > 1
        ? `<button class="btn g s" type="button" data-page="${tripPage - 1}" ${tripPage === 1 ? 'disabled' : ''}>‹ Trước</button>${pageButtons.map(page => `<button class="btn ${page === tripPage ? '' : 'g'} s" type="button" data-page="${page}" aria-current="${page === tripPage ? 'page' : 'false'}">${page}</button>`).join('')}<button class="btn g s" type="button" data-page="${tripPage + 1}" ${tripPage === pageCount ? 'disabled' : ''}>Sau ›</button>`
        : '';
    results.querySelectorAll('[data-favorite]').forEach(button => button.onclick = () => {
        const id = button.dataset.favorite;
        if (favoriteTripIds.has(id)) favoriteTripIds.delete(id);
        else favoriteTripIds.add(id);
        localStorage.setItem('pickBikersFavoriteTrips', [...favoriteTripIds].join(','));
        if ($('#favorites-only').checked) tripPage = 1;
        renderTripResults();
    });
    results.querySelectorAll('[data-share]').forEach(button => button.onclick = () => shareTrip(button.dataset.share));
    pagination.querySelectorAll('[data-page]').forEach(button => button.onclick = () => {
        tripPage = Number(button.dataset.page);
        renderTripResults();
    });
}
async function shareTrip(id) {
    const trip = trips.find(item => String(item.id) === String(id));
    if (!trip) return;
    const url = new URL(location.href);
    url.hash = `trip-${trip.id}`;
    if (navigator.share) {
        try {
            await navigator.share({ title: trip.n, text: `${trip.from} → ${trip.d}`, url: url.href });
        } catch (error) {
            if (error.name !== 'AbortError') toast('Không thể chia sẻ chuyến đi.');
        }
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url.href).then(() => toast('Đã sao chép liên kết chuyến đi.')).catch(() => toast('Không thể sao chép liên kết.'));
    } else {
        toast(url.href);
    }
}
function route() {
    const h = (location.hash || '#home').slice(1);
    const tripMatch = /^trip-(.+)$/.exec(h);
    const pg = tripMatch ? 'trip' : h.split('-')[0];
    const arg = tripMatch ? tripMatch[1] : h.includes('-') ? h.slice(h.indexOf('-') + 1) : undefined;
    if ((pg == 'login' || pg == 'register') && me) { location.hash = '#trips'; return }
    const nv = [['home', 'Trang chủ'], ['trips', 'Khám phá chuyến'], ['community', 'Cộng đồng']];
    $('#nav').innerHTML = nv.map(x => `<a href="#${x[0]}" class="${x[0] == pg || (pg == 'trip' && x[0] == 'trips') ? 'on' : ''}">${x[1]}</a>`).join('');
    $('#nav').classList.remove('open');
    $('#mb').setAttribute('aria-expanded', 'false');
    $('#mb').setAttribute('aria-label', 'Mở menu');
    $('#nav').insertAdjacentHTML('beforeend', '<a href="#login" class="mo">Đăng nhập</a>');
    $('#ac').innerHTML = me
        ? `<div class="row account-info">${av(me.name)}<span class="hn">${me.name}</span></div><button class="btn g" id="lo" type="button">Đăng xuất</button>`
        : `<a class="btn o" href="#login">Đăng nhập</a><a class="btn" href="#register">Đăng ký</a>`;
    if ($('#lo')) $('#lo').onclick = doLogout;
    app.replaceChildren((pages[pg] || pages.home)(arg));
    scrollTo(0, 0);
    bind(pg, arg);
    fx();
    document.title = pg === 'trip' ? 'Chi tiết chuyến đi - PICK BIKERS'
        : pg === 'login' ? 'Đăng nhập - PICK BIKERS'
            : pg === 'register' ? 'Đăng ký - PICK BIKERS'
                : pg === 'community' ? 'Cộng đồng - PICK BIKERS'
                    : pg === 'trips' ? 'Khám phá chuyến - PICK BIKERS'
                        : 'PICK BIKERS - Cộng đồng Biker Việt Nam';
}
function bind(pg, arg) {
    if (pg == 'login' || pg == 'register') document.querySelectorAll('[data-toggle-password]').forEach(button => button.onclick = () => { const input = $('#' + button.dataset.togglePassword), visible = input.type == 'password'; input.type = visible ? 'text' : 'password'; button.textContent = visible ? 'Ẩn' : 'Hiện'; button.setAttribute('aria-pressed', visible) });
    if (pg == 'login') $('#lf').onsubmit = e => { e.preventDefault(); const em = $('#em'), pw = $('#pw'); const a = /^\S+@\S+\.\S+$/.test(em.value), b = pw.value.length >= 8; em.classList.toggle('bad', !a); pw.classList.toggle('bad', !b); $('#e1').textContent = a ? '' : 'Email không hợp lệ'; $('#e2').textContent = b ? '' : 'Mật khẩu tối thiểu 8 ký tự'; if (a && b) { const s = $('#sb'); s.disabled = 1; s.textContent = 'Đang đăng nhập...'; api('POST', '/login', { email: em.value.trim(), password: pw.value }).then(async () => { await load(); toast('✔ Đăng nhập thành công'); location.hash = '#trips' }).catch(x => { s.disabled = 0; s.textContent = 'Đăng nhập'; $('#e2').textContent = x.message }) } };
    if (pg == 'register') $('#rf').onsubmit = e => { e.preventDefault(); const v = id => $('#' + id).value.trim(), r = [['fn', v('fn').length > 1, 'Nhập họ tên'], ['re', /^\S+@\S+\.\S+$/.test(v('re')), 'Email không hợp lệ'], ['ph', /^0\d{9}$/.test(v('ph')), 'SĐT gồm 10 số, bắt đầu bằng 0'], ['p1', v('p1').length >= 8 && /\d/.test(v('p1')), '≥ 8 ký tự và có số'], ['p2', v('p2') == v('p1') && v('p2'), 'Mật khẩu không khớp'], ['tc', $('#tc').checked, 'Vui lòng đồng ý điều khoản']]; r.forEach(x => { $('#e_' + x[0]).textContent = x[1] ? '' : x[2]; if (x[0] != 'tc') $('#' + x[0]).classList.toggle('bad', !x[1]) }); if (r.every(x => x[1])) api('POST', '/register', { name: v('fn'), email: v('re'), phone: v('ph'), password: v('p1') }).then(async () => { await load(); toast('✔ Tạo tài khoản thành công'); location.hash = '#trips' }).catch(x => { $('#e_re').textContent = x.message }) };
    if (pg == 'trips') {
        $('#nt').onclick = newTrip;
        const filterControls = document.querySelectorAll('#q,#date-from,#date-to,#km-min,#km-max,#level,#free-seats,#trip-sort,#favorites-only');
        filterControls.forEach(control => {
            control.oninput = () => { tripPage = 1; renderTripResults() };
            control.onchange = () => { tripPage = 1; renderTripResults() };
        });
        $('#page-size').onchange = () => { tripPage = 1; renderTripResults() };
        $('#reset-trip-filters').onclick = () => {
            $('#q').value = '';
            $('#date-from').value = '';
            $('#date-to').value = '';
            $('#km-min').value = '';
            $('#km-max').value = '';
            $('#level').value = '';
            $('#free-seats').value = '0';
            $('#trip-sort').value = 'date-asc';
            $('#favorites-only').checked = false;
            $('#page-size').value = '4';
            tripPage = 1;
            renderTripResults();
        };
        renderTripResults();
    }
    if (pg == 'trip' && $('#jb')) { const id = arg || 1; $('#jb').onclick = () => modal(joined[id] ? 'Bạn chắc chắn muốn rời chuyến đi này?' : 'Xác nhận tham gia chuyến đi này?', () => { if (!me) { toast('Vui lòng đăng nhập'); location.hash = '#login'; return } api(joined[id] ? 'DELETE' : 'POST', '/trips/' + id + '/join').then(async () => { await load(); toast('✔ Đã cập nhật'); route() }).catch(x => toast(x.message)) }, joined[id]) }
    if (pg == 'community' || pg == 'home') { const act = (m, u, b) => api(m, u, b).then(async () => { await load(); route() }).catch(x => toast(x.message)); document.querySelectorAll('[data-l]').forEach(a => a.onclick = () => act('POST', '/posts/' + a.dataset.l + '/like')); document.querySelectorAll('[data-cs]').forEach(a => a.onclick = () => { const i = document.querySelector('[data-c="' + a.dataset.cs + '"]'); if (i.value.trim()) act('POST', '/posts/' + a.dataset.cs + '/comments', { body: i.value }) }) }
    if (pg == 'community') $('#pub').onclick = () => { const v = $('#np').value.trim(); if (!v) return toast('Hãy nhập nội dung'); api('POST', '/posts', { body: v }).then(async () => { await load(); route() }).catch(x => toast(x.message)) };
}
function cnt(b) { const m = b.textContent.match(/^([\d.,]+)(.*)$/); if (!m) return; const n = parseFloat(m[1].replace(',', '')), d = m[1].includes('.') ? 1 : 0, t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 1200); b.textContent = (n * (1 - Math.pow(1 - k, 3))).toFixed(d) + m[2]; if (k < 1) requestAnimationFrame(f) })(t0) }
function fx() {
    app.classList.remove('pg'); void app.offsetWidth; app.classList.add('pg');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); if (e.target.matches('.stat')) cnt(e.target.querySelector('b')) } }), { threshold: .12 });
    document.querySelectorAll('.card,.sec h2,.marq,.tabs').forEach((el, i) => { el.classList.add('rv'); el.style.animationDelay = (i % 4) * 90 + 'ms'; io.observe(el) });
    document.querySelectorAll('.card').forEach(c => c.onmousemove = e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px') })
}
addEventListener('scroll', () => { const y = scrollY, h = document.documentElement.scrollHeight - innerHeight; $('#pr').style.width = (h > 0 ? y / h * 100 : 0) + '%'; document.querySelector('header').classList.toggle('sm', y > 40); document.querySelectorAll('.blob').forEach((b, i) => b.style.translate = '0 ' + y * (i ? .15 : .3) + 'px') }, { passive: true });
$('#mb').onclick = () => {
    const open = $('#nav').classList.toggle('open');
    $('#mb').setAttribute('aria-expanded', String(open));
    $('#mb').setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
};
addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        $('#nav').classList.remove('open');
        $('#mb').setAttribute('aria-expanded', 'false');
        $('#mb').setAttribute('aria-label', 'Mở menu');
        if ($('#ov').firstElementChild) $('#ov').replaceChildren();
    }
});
addEventListener('hashchange', route);
load().then(route).catch(() => app.replaceChildren(cloneTemplate('page-server-error')));
