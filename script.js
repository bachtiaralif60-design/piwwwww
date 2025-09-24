// script.js

document.addEventListener('DOMContentLoaded', () => {
    const gameTitle = document.querySelector('.game-title');
    const playButton = document.querySelector('.play-button');
    const waterEmitter = document.querySelector('.water-emitter');
    const animatedMessageContainer = document.querySelector('.animated-message-container');

    // Pastikan data-text ada untuk efek glitch
    gameTitle.setAttribute('data-text', gameTitle.textContent);

    let isSpraying = false;
    let sprayInterval;

    // Fungsi untuk mendapatkan warna RGB acak
    const getRandomRgbColor = () => {
        const r = Math.floor(Math.random() * 255);
        const g = Math.floor(Math.random() * 255);
        const b = Math.floor(Math.random() * 255);
        return { r, g, b };
    };

    // Fungsi untuk membuat partikel air
    const createWaterParticle = (startX, startY, targetX, targetY, isShapeParticle = false) => {
        const particle = document.createElement('div');
        particle.classList.add('water-particle');
        
        const { r, g, b } = getRandomRgbColor();
        particle.style.setProperty('--r', r);
        particle.style.setProperty('--g', g);
        particle.style.setProperty('--b', b);

        particle.style.left = `${startX}px`;
        particle.style.top = `${startY}px`;

        if (isShapeParticle) {
            particle.classList.add('shape-particle'); // Tambah kelas untuk partikel pembentuk bentuk
        }

        // Gunakan CSS variables untuk destinasi animasi
        particle.style.setProperty('--x-dest', `${targetX - startX}px`);
        particle.style.setProperty('--y-dest', `${targetY - startY}px`);

        animatedMessageContainer.appendChild(particle);

        // Hapus partikel setelah animasinya selesai
        particle.addEventListener('animationend', () => {
            particle.remove();
        });
    };

    // Fungsi untuk mendapatkan koordinat bentuk 'LOVE' dan 'D'
    // Ini adalah representasi titik-titik yang membentuk huruf atau bentuk.
    // Kamu bisa menggunakan tool SVG to points atau menggambar manual.
    const getLoveAndDCoordinates = () => {
        const baseOffset = window.innerHeight * 0.3; // Offset dari bawah
        const centerX = window.innerWidth / 2;
        const scale = window.innerWidth < 768 ? 0.8 : 1; // Skala responsif

        // Bentuk Hati (kasar)
        const lovePoints = [];
        for (let i = 0; i <= 360; i += 10) {
            const angle = i * Math.PI / 180;
            const x = 16 * Math.pow(Math.sin(angle), 3);
            const y = 13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle);
            lovePoints.push({ x: x * 10 * scale + centerX - 100 * scale, y: -y * 10 * scale + baseOffset });
        }

        // Bentuk Huruf 'D' (kasar)
        const dPoints = [];
        // Garis vertikal
        for (let y = 0; y <= 150; y += 10) {
            dPoints.push({ x: centerX + 100 * scale, y: baseOffset - 75 * scale + y * scale });
        }
        // Lengkungan
        for (let i = 0; i <= 180; i += 10) {
            const angle = i * Math.PI / 180;
            const radius = 75 * scale;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            dPoints.push({ x: centerX + 100 * scale + x, y: baseOffset + y });
        }

        return { love: lovePoints, d: dPoints };
    };

    // Fungsi untuk menyemburkan partikel air
    const sprayWater = () => {
        if (!isSpraying) return;

        const emitterRect = waterEmitter.getBoundingClientRect();
        const startX = emitterRect.left + emitterRect.width / 2;
        const startY = emitterRect.top + emitterRect.height / 2;

        const { love, d } = getLoveAndDCoordinates();

        // Semburkan partikel untuk bentuk LOVE
        if (love.length > 0) {
            const randomLovePoint = love[Math.floor(Math.random() * love.length)];
            createWaterParticle(startX, startY, randomLovePoint.x, randomLovePoint.y, true);
        }

        // Semburkan partikel untuk bentuk D
        if (d.length > 0) {
            const randomDPoint = d[Math.floor(Math.random() * d.length)];
            createWaterParticle(startX, startY, randomDPoint.x, randomDPoint.y, true);
        }
    };

    playButton.addEventListener('click', () => {
        if (!isSpraying) {
            isSpraying = true;
            playButton.textContent = "STOP SPRAY";
            sprayInterval = setInterval(sprayWater, 50); // Semburkan partikel setiap 50ms
        } else {
            isSpraying = false;
            playButton.textContent = "START QUEST";
            clearInterval(sprayInterval);
            // Hapus partikel yang tersisa
            document.querySelectorAll('.water-particle').forEach(p => p.remove());
        }
    });

    // Handle window resize untuk menyesuaikan posisi bentuk
    window.addEventListener('resize', () => {
        if (isSpraying) {
            // Jika sedang menyemprot, hentikan dan mulai lagi untuk menyesuaikan posisi
            isSpraying = false;
            clearInterval(sprayInterval);
            document.querySelectorAll('.water-particle').forEach(p => p.remove());
            playButton.textContent = "START QUEST";
        }
    });
});