/* =====================================================
   ARSIP RAHASIA DARIS — NEW INTERACTIVE GAME ENGINE
   ===================================================== */

const introScreen    = document.getElementById('introScreen');
const gameScreen     = document.getElementById('gameScreen');
const archiveScreen  = document.getElementById('archiveScreen');
const gameInner      = document.getElementById('gameInner');
const progressFill   = document.getElementById('progressFill');
const progressLabel  = document.getElementById('progressLabel');
const toast          = document.getElementById('toast');
const sheetOverlay   = document.getElementById('sheetOverlay');
const bottomSheet    = document.getElementById('bottomSheet');
const sheetBody      = document.getElementById('sheetBody');
const music          = document.getElementById('bgMusic');
const bgCanvas       = document.getElementById('bgCanvas');
const fwCanvas       = document.getElementById('fireworksCanvas');
const petalContainer = document.getElementById('petalContainer');

let currentLevel = 0;
const TOTAL = 5;

// -------------------------------------------------------
// EFECT: LATAR BELAKANG BINTANG BERKEDIP
// -------------------------------------------------------
(function initStars() {
    const ctx = bgCanvas.getContext('2d');
    let w = bgCanvas.width = window.innerWidth;
    let h = bgCanvas.height = window.innerHeight;

    const stars = Array.from({ length: 60 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.2 + 0.3,
        d: Math.random() * 0.02 + 0.005,
        a: Math.random()
    }));

    function draw() {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "rgba(245, 239, 232, 0.8)";
        stars.forEach(s => {
            s.a += s.d;
            ctx.globalAlpha = Math.abs(Math.sin(s.a));
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
        });
        requestAnimationFrame(draw);
    }
    window.addEventListener('resize', () => {
        w = bgCanvas.width = window.innerWidth;
        h = bgCanvas.height = window.innerHeight;
    });
    draw();
})();

// ELEMEN KELOPAK BUNGA GUGUR KECIL
function spawnPetal() {
    if (document.hidden) return;
    const p = document.createElement('div');
    p.classList.add('petal-fall');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.animationDuration = Math.random() * 4 + 4 + 's';
    p.style.opacity = Math.random() * 0.3 + 0.2;
    p.style.transform = `scale(${Math.random() * 0.5 + 0.4}) rotate(${Math.random() * 360}deg)`;
    petalContainer.appendChild(p);
    setTimeout(() => p.remove(), 8000);
}
setInterval(spawnPetal, 500);

// -------------------------------------------------------
// TOMBOL MULAI & DETEKSI PENGATURAN MUSIK
// -------------------------------------------------------
document.getElementById('startBtn').addEventListener('click', () => {
    if (music) {
        music.play()
            .then(() => console.log("Musik diputar otomatis."))
            .catch(() => {
                document.addEventListener('click', () => { music.play(); }, { once: true });
            });
    }
    switchScreen(introScreen, gameScreen);
    currentLevel = 1;
    setTimeout(() => loadLevel(1), 450);
});

function updateProgress(lvl) {
    const pct = Math.min(100, Math.round(((lvl - 1) / TOTAL) * 100));
    progressFill.style.width = pct + '%';
    progressLabel.textContent = `Misi ${pct}% Selesai`;
}

function showToast(msg, isSuccess = true) {
    toast.textContent = msg;
    toast.className = `toast show ${isSuccess ? 'success' : 'error'}`;
    setTimeout(() => toast.classList.remove('show'), 2500);
}

function switchScreen(from, to) {
    from.classList.remove('active');
    setTimeout(() => {
        from.style.display = 'none';
        to.style.display = 'flex';
        setTimeout(() => to.classList.add('active'), 50);
    }, 400);
}

// -------------------------------------------------------
// SISTEM ENGINE MODUL GAME BARU (BUKAN KATA-KATA AJAH)
// -------------------------------------------------------
function loadLevel(lvl) {
    updateProgress(lvl);
    gameInner.style.opacity = 0;
    gameInner.style.transform = 'translateY(15px)';

    setTimeout(() => {
        gameInner.innerHTML = '';
        
        // --- LEVEL 1: TEBAK KATA TRADISIONAL ---
        if (lvl === 1) {
            createHeader('Level 1: Kode Otorisasi Akses 🔐', 'Siapa panggilan akrab orang paling cantik, menggemaskan, tapi kalau ngambek bikin pusing (kamu)?');
            
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'game-input';
            input.placeholder = 'Tulis nama panggilanmu di sini...';
            gameInner.appendChild(input);

            const btn = document.createElement('button');
            btn.className = 'btn-primary';
            btn.style.marginTop = '20px';
            btn.innerHTML = '<span>Kirim Kode</span>';
            btn.onclick = () => {
                const val = input.value.toLowerCase().trim();
                if (val.includes('mpot') || val.includes('shafira') || val.includes('fira') || val.includes('sapira')) {
                    showToast('Kode Diterima! Identitas Terverifikasi.');
                    nextLevel();
                } else {
                    showToast('Akses Ditolak! Bukan itu panggilan kesayangannya.', false);
                    input.classList.add('shake');
                    setTimeout(() => input.classList.remove('shake'), 500);
                }
            };
            gameInner.appendChild(btn);
        }

        // --- LEVEL 2: REFLEKS GAME (TANGKAP KELOPAK BUNGA BERGERAK) ---
        else if (lvl === 2) {
            createHeader('Level 2: Tes Refleks & Fokus 🌸', 'Tangkap 5 kelopak bunga merah muda yang melesat cepat di dalam kotak di bawah ini untuk menguji kefokusanmu!');
            
            const stage = document.createElement('div');
            stage.className = 'game-catch-stage';
            gameInner.appendChild(stage);

            const scoreBoard = document.createElement('div');
            scoreBoard.className = 'game-score-board';
            scoreBoard.innerText = 'Kelopak tertangkap: 0 / 5';
            gameInner.appendChild(scoreBoard);

            let caught = 0;
            let targetCount = 5;

            function spawnTarget() {
                if (currentLevel !== 2 || caught >= targetCount) return;
                
                const target = document.createElement('div');
                target.className = 'moving-target-flower';
                target.innerText = '🌸';
                
                // Koordinat acak di area kotak
                const maxX = stage.clientWidth - 40;
                const maxY = stage.clientHeight - 40;
                target.style.left = Math.random() * maxX + 'px';
                target.style.top = Math.random() * maxY + 'px';
                
                target.onclick = (e) => {
                    e.stopPropagation();
                    caught++;
                    scoreBoard.innerText = `Kelopak tertangkap: ${caught} / 5`;
                    target.remove();
                    showToast('Tertangkap! ✨');
                    
                    if (caught >= targetCount) {
                        showToast('Hebat! Refleks kamu luar biasa.');
                        setTimeout(nextLevel, 1000);
                    } else {
                        spawnTarget();
                    }
                };

                stage.appendChild(target);

                // Jika tidak diklik dalam 1.2 detik, bunga hilang dan muncul di lokasi baru
                setTimeout(() => {
                    if (target.parentNode) {
                        target.remove();
                        spawnTarget();
                    }
                }, 1200);
            }
            
            // Mulai kemunculan target pertama
            setTimeout(spawnTarget, 500);
        }

        // --- LEVEL 3: PUZZLE COUNTER ANGKA (TEBAK TANGGAL) ---
        // --- LEVEL 3: GAME MENEMBAK HATI (SINKRONISASI TANGGAL) ---
        else if (lvl === 3) {
            createHeader('Level 3: Penembak Memori Waktu 🎯', 'Tembak atau klik objek HATI yang membawa angka tanggal pertama kali kita memulai obrolan panjang tanpa henti (Angka 20)! Jangan sampai salah tembak!');

            const stage = document.createElement('div');
            stage.className = 'game-catch-stage';
            stage.style.height = '200px'; // Area bermain sedikit lebih tinggi agar seru
            gameInner.appendChild(stage);

            const statusBoard = document.createElement('div');
            statusBoard.className = 'game-score-board';
            statusBoard.innerText = 'Cari dan tembak angka 20!';
            gameInner.appendChild(statusBoard);

            let gameActive = true;

            function spawnHearts() {
                if (currentLevel !== 3 || !gameActive) return;

                // Kosongkan stage sebelum memunculkan target baru
                stage.innerHTML = '';

                // Menyusun opsi angka: satu angka benar (20), dua angka salah secara acak
                const salah1 = Math.floor(Math.random() * 15) + 1; // 1-15
                const salah2 = Math.floor(Math.random() * 10) + 21; // 21-30
                const opsiAngka = [20, salah1, salah2];
                
                // Acak urutan kemunculan agar posisi angka 20 tidak selalu sama
                opsiAngka.sort(() => Math.random() - 0.5);

                opsiAngka.forEach((angka, index) => {
                    const heartTarget = document.createElement('div');
                    heartTarget.className = 'moving-target-flower';
                    // Desain hati dengan teks angka di dalamnya
                    heartTarget.innerHTML = `<span style="font-size: 2rem; display: block; position: relative;">❤️<span style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -45%); font-size: 0.75rem; font-weight: bold; color: white; font-family: sans-serif;">${angka}</span></span>`;
                    
                    // Batasi posisi x agar tidak keluar dari kotak stage
                    const stageWidth = stage.clientWidth || 350;
                    const posX = (stageWidth / 3) * index + (Math.random() * 20);
                    const posY = Math.random() * 110 + 20;

                    heartTarget.style.left = `${posX}px`;
                    heartTarget.style.top = `${posY}px`;
                    heartTarget.style.position = 'absolute';
                    heartTarget.style.cursor = 'pointer';

                    // Mekanik ketika hati diklik/ditembak
                    heartTarget.onclick = (e) => {
                        e.stopPropagation();
                        if (angka === 20) {
                            gameActive = false;
                            statusBoard.innerText = 'Tembakan Tepat! Tanggal Terverifikasi ✨';
                            showToast('Boom! Target hancur dan ingatan cocok.');
                            stage.innerHTML = '';
                            setTimeout(nextLevel, 1200);
                        } else {
                            showToast('Aduh salah tembak! Itu bukan tanggalnya.', false);
                            heartTarget.classList.add('shake');
                            setTimeout(() => heartTarget.remove(), 400);
                        }
                    };

                    stage.appendChild(heartTarget);
                });

                // Setiap 2.5 detik, jika belum berhasil ditembak, posisi hati akan diacak ulang kembali
                setTimeout(() => {
                    if (gameActive && currentLevel === 3) {
                        spawnHearts();
                    }
                }, 2500);
            }

            // Mulai spawn hati pertama kali
            setTimeout(spawnHearts, 400);
        }

        // --- LEVEL 4: PILIHAN GANDA (INTERAKTIF RESEP HATI) ---
        else if (lvl === 4) {
            createHeader('Level 4: Katarsis Emosi ✦', 'Kalau suasana hati kamu lagi capek atau berantakan karena dunia luar, opsi apa yang paling kamu butuhkan dari aku?');

            const optsContainer = document.createElement('div');
            optsContainer.className = 'options-container';

            const options = [
                'Dengarkan saja ceritaku tanpa dihakimi',
                'Beri aku ruang dulu sendiri untuk menenangkan diri',
                'Temani aku bercanda random sampai lupa masalah',
                'Pelukan hangat dan validasi bahwa aku sudah hebat'
            ];

            options.forEach(opt => {
                const b = document.createElement('button');
                b.className = 'option-btn';
                b.innerText = opt;
                b.onclick = () => {
                    showToast('Apapun pilihanmu, aku akan selalu berusaha menyesuaikannya untukmu. ✨');
                    Array.from(optsContainer.children).forEach(c => c.disabled = true);
                    b.style.borderColor = 'var(--success)';
                    b.style.background = 'rgba(126, 200, 160, 0.1)';
                    setTimeout(nextLevel, 2500);
                };
                optsContainer.appendChild(b);
            });
            gameInner.appendChild(optsContainer);
        }

        // --- LEVEL 5: GERBANG FINAL CONVICTION ---
        else if (lvl === 5) {
            createHeader('Level 5: Gerbang Segel Utama 🕊️', 'Sebelum seluruh berkas arsip terbuka sepenuhnya, yakinkan aku satu hal: Apakah kamu bersedia melangkah bersama di hari-hari esok?');

            const optsContainer = document.createElement('div');
            optsContainer.className = 'options-container';

            const finalOptions = ['Ya, tentu saja bersedia 🌸', 'Mari kita lewati bersama-sama 🤍'];
            finalOptions.forEach(opt => {
                const b = document.createElement('button');
                b.className = 'option-btn';
                b.style.textAlign = 'center';
                b.innerText = opt;
                b.onclick = () => {
                    showToast('Membuka enkripsi seluruh arsip memori...');
                    Array.from(optsContainer.children).forEach(c => c.disabled = true);
                    b.style.borderColor = 'var(--success)';
                    setTimeout(nextLevel, 2000);
                };
                optsContainer.appendChild(b);
            });
            gameInner.appendChild(optsContainer);
        }

        gameInner.style.opacity = 1;
        gameInner.style.transform = 'translateY(0)';
    }, 300);
}

function createHeader(title, question) {
    const h3 = document.createElement('h3');
    h3.className = 'level-title';
    h3.innerText = title;
    gameInner.appendChild(h3);

    const p = document.createElement('p');
    p.className = 'level-question';
    p.innerText = question;
    gameInner.appendChild(p);
}

function nextLevel() {
    if (currentLevel < TOTAL) {
        currentLevel++;
        loadLevel(currentLevel);
    } else {
        updateProgress(TOTAL + 1);
        triggerFireworks();
        setTimeout(() => {
            switchScreen(gameScreen, archiveScreen);
        }, 1000);
    }
}

// -------------------------------------------------------
// SELEBRASI: PROYEKSI KEMBANG API CANVAS
// -------------------------------------------------------
function triggerFireworks() {
    const ctx = fwCanvas.getContext('2d');
    let w = fwCanvas.width = window.innerWidth;
    let h = fwCanvas.height = window.innerHeight;
    let particles = [];

    class Particle {
        constructor(x, y, color) {
            this.x = x; this.y = y; this.color = color;
            this.radius = Math.random() * 2 + 1;
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4 + 2;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.alpha = 1;
            this.decay = Math.random() * 0.015 + 0.015;
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = this.alpha;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        update() {
            this.x += this.vx; this.y += this.vy;
            this.vy += 0.04; this.alpha -= this.decay;
        }
    }

    function createExplosion(x, y) {
        const colors = ['#e8a0c0', '#c97fa3', '#f5c6da', '#d4a84b'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        for (let i = 0; i < 35; i++) particles.push(new Particle(x, y, color));
    }

    let interval = setInterval(() => {
        if (!document.hidden) createExplosion(Math.random() * w, Math.random() * (h * 0.5));
    }, 400);

    setTimeout(() => clearInterval(interval), 4000);

    function animate() {
        ctx.clearRect(0, 0, w, h);
        particles.forEach((p, i) => {
            p.update(); p.draw();
            if (p.alpha <= 0) particles.splice(i, 1);
        });
        requestAnimationFrame(animate);
    }
    animate();
}

// -------------------------------------------------------
// DATA ARSIP SURAT RAHASIA
// -------------------------------------------------------
const archiveData = {
    awal: {
        title: '🌱 Babak Awal — Bagaimana Ini Dimulai',
        html: `<p>Kalau diingat-ingat lagi, lucu juga ya bagaimana dunia mempertemukan kita. Awalnya biasa saja, tidak ada tanda-tanda dramatis kalau kamu bakal jadi orang yang se-mempengaruhi ini di hidupku.</p><p>Tapi lewat obrolan-obrolan kecil malam itu, pelan-pelan semuanya bergeser. Aku mulai sadar kalau caramu tertawa, caramu memandang sesuatu, bahkan caramu ngambek kecil itu punya daya tarik sendiri yang gagal aku abaikan.</p>`
    },
    halKecil: {
        title: '✨ Hal-Hal Kecil Yang Menetap',
        html: `<p>Kamu mungkin tidak sadar, tapi aku merekam banyak sekali hal kecil tentangmu dalam ingatanku. Caramu mengucapkan kata tertentu, caramu mendengus kalau lagi kesal, atau bagaimana suaramu berubah jadi super lembut kalau lagi manja.</p><p>Dunia luar mungkin sibuk dengan hal-hal besar, tapi buatku, kenyamanan itu justru ada di detail-detail kecil bersamamu.</p>`
    },
    badai: {
        title: '🌊 Tentang Jeda dan Riak-Riak Kecil',
        html: `<p>Jujur saja, kita tahu perjalanan kita tidak selalu lurus dan tenang. Ada kalanya riak-riak kesalahpahaman datang, ada kalanya ego kita sama-sama meninggi, atau jeda-jeda sunyi yang sempat membuat cemas.</p><p>Tapi dari semua badai kecil itu, aku justru belajar banyak hal. Aku tidak mencari hubungan yang tanpa masalah, aku mencari seseorang yang ketika ada masalah, tujuannya masih tetap sama: menyelesaikannya bersamaku. Dan kamu selalu membuktikan itu.</p>`
    },
    terimaKasih: {
        title: '💐 Rasa Syukur Paling Sederhana',
        html: `<p>Terima kasih ya. Terima kasih sudah mengizinkan aku masuk ke duniamu yang mungkin sebelumnya sudah rapi dan tenang. Terima kasih sudah sabar menghadapi segala kurangku, dan tetap memilih untuk menetap di sini.</p>`
    },
    surat: {
        title: '🕊️ Surat Terakhir — Untuk Dibuka Sendiri',
        html: `<p>Hai mpot, terima kasih ya sudah menyelesaikan permainan kecil ini sampai akhir. Ini adalah lembar paling jujur yang sengaja kutulis tanpa banyak kiasan.</p><p>Aku hanya ingin kamu tahu kalau kehadiranmu itu berarti banyak sekali. Di antara jutaan manusia dan jutaan kemungkinan di dunia ini, aku sangat bersyukur bisa berlabuh dan mengenali banyak hal tentang kamu.</p><p style="font-family:'Cormorant Garamond',serif; font-size:1.15rem; font-style:italic; color:var(--accent); line-height:1.8;">"Di antara semua hal yang terjadi dalam hidupku — mengenalmu adalah salah satu yang paling ingin aku syukuri setiap hari."</p><div class="sheet-divider"></div><div class="sheet-sig">Dengan sepenuh hati, Daris 🌸</div>`
    }
};

function openSheet(key) {
    const d = archiveData[key];
    sheetBody.innerHTML = `<h3>${d.title}</h3>${d.html}`;
    sheetOverlay.classList.add('show');
    setTimeout(() => { bottomSheet.style.bottom = '0'; }, 50);
}

document.getElementById('closeSheet').onclick = closeSheet;
sheetOverlay.addEventListener('click', e => { if (e.target === sheetOverlay) closeSheet(); });

function closeSheet() {
    bottomSheet.style.bottom = '-100%';
    setTimeout(() => { sheetOverlay.classList.remove('show'); }, 400);
}