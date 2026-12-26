// textures.js - Процедурные текстуры в стиле Gorilla Tag (Сумеречный розово-фиолетовый Forest)
const GameTextures = (() => {
    function createCanvas(size = 512) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        return { canvas, ctx: canvas.getContext('2d') };
    }

    function makeThreeTexture(canvas, repeatX = 1, repeatY = 1) {
        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.LinearMipMapLinearFilter;
        tex.needsUpdate = true;
        return tex;
    }

    function createGrassTexture(repeat = 85) {
        const { canvas, ctx } = createCanvas(512);
        ctx.fillStyle = '#335c2a';
        ctx.fillRect(0, 0, 512, 512);

        for (let i = 0; i < 7000; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const r = Math.random();
            ctx.fillStyle = r < 0.35 ? '#417336' : (r < 0.7 ? '#24451d' : '#4e8541');
            ctx.fillRect(x, y, 4, 6);
        }

        for (let i = 0; i < 50; i++) {
            ctx.fillStyle = 'rgba(78, 52, 38, 0.28)';
            ctx.beginPath();
            ctx.arc(Math.random() * 512, Math.random() * 512, 14 + Math.random() * 30, 0, Math.PI * 2);
            ctx.fill();
        }
        return makeThreeTexture(canvas, repeat, repeat);
    }

    function createBarkTexture(repeatX = 3, repeatY = 6) {
        const { canvas, ctx } = createCanvas(512);
        ctx.fillStyle = '#3d2618';
        ctx.fillRect(0, 0, 512, 512);

        for (let i = 0; i < 1100; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const w = 4 + Math.random() * 9;
            const h = 30 + Math.random() * 80;
            ctx.fillStyle = Math.random() > 0.5 ? '#29180e' : '#573824';
            ctx.fillRect(x, y, w, h);
        }

        for (let i = 0; i < 120; i++) {
            ctx.fillStyle = 'rgba(130, 75, 95, 0.25)';
            ctx.fillRect(Math.random() * 512, Math.random() * 512, 16, 22);
        }
        return makeThreeTexture(canvas, repeatX, repeatY);
    }

    function createLeavesTexture() {
        // Нежно-розовая листва сакуры / сумеречного леса как на фото
        const { canvas, ctx } = createCanvas(256);
        ctx.fillStyle = '#8f4c63';
        ctx.fillRect(0, 0, 256, 256);

        for (let i = 0; i < 1800; i++) {
            const r = Math.random();
            ctx.fillStyle = r > 0.55 ? '#c4768e' : (r > 0.2 ? '#73384d' : '#d993a8');
            ctx.fillRect(Math.random() * 256, Math.random() * 256, 8, 8);
        }
        return makeThreeTexture(canvas, 2, 2);
    }

    function createFurTexture() {
        const { canvas, ctx } = createCanvas(256);
        ctx.fillStyle = '#e0e0e0';
        ctx.fillRect(0, 0, 256, 256);

        for (let i = 0; i < 4000; i++) {
            const x = Math.random() * 256;
            const y = Math.random() * 256;
            ctx.fillStyle = Math.random() > 0.5 ? '#ffffff' : '#9c9c9c';
            ctx.fillRect(x, y, 2, 8);
        }
        return makeThreeTexture(canvas, 2, 2);
    }

    function createRockTexture(repeatX = 55, repeatY = 8) {
        // Скалы с розово-лиловым сумеречным оттенком как на скриншоте
        const { canvas, ctx } = createCanvas(512);
        ctx.fillStyle = '#5e4b56';
        ctx.fillRect(0, 0, 512, 512);

        for (let i = 0; i < 1500; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const s = 10 + Math.random() * 28;
            const r = Math.random();
            ctx.fillStyle = r < 0.35 ? '#45353e' : (r < 0.7 ? '#78606e' : '#8f7282');
            ctx.fillRect(x, y, s, s * 0.75);
        }
        return makeThreeTexture(canvas, repeatX, repeatY);
    }

    function createSlipperyTexture(repeatX = 55, repeatY = 5) {
        const { canvas, ctx } = createCanvas(512);
        ctx.fillStyle = '#735f6d';
        ctx.fillRect(0, 0, 512, 512);

        for (let i = 0; i < 1200; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const s = 12 + Math.random() * 30;
            ctx.fillStyle = Math.random() > 0.5 ? '#5c4b57' : '#8c7685';
            ctx.fillRect(x, y, s, s * 0.7);
        }
        return makeThreeTexture(canvas, repeatX, repeatY);
    }

    function createWoodPlankTexture(repeatX = 3, repeatY = 3) {
        const { canvas, ctx } = createCanvas(256);
        ctx.fillStyle = '#7a4e32';
        ctx.fillRect(0, 0, 256, 256);

        const plankH = 32;
        for (let y = 0; y < 256; y += plankH) {
            ctx.fillStyle = (y / plankH) % 2 === 0 ? '#8c5a3b' : '#694128';
            ctx.fillRect(0, y, 256, plankH - 2);
            ctx.fillStyle = '#361f12';
            ctx.fillRect(0, y + plankH - 2, 256, 2);
        }
        return makeThreeTexture(canvas, repeatX, repeatY);
    }

    function createRoofTexture(repeatX = 4, repeatY = 4) {
        const { canvas, ctx } = createCanvas(256);
        ctx.fillStyle = '#6e2d28';
        ctx.fillRect(0, 0, 256, 256);
        for (let y = 0; y < 256; y += 24) {
            ctx.fillStyle = (y / 24) % 2 === 0 ? '#853832' : '#57211d';
            ctx.fillRect(0, y, 256, 22);
        }
        return makeThreeTexture(canvas, repeatX, repeatY);
    }

    function createTwilightSkyTexture() {
        // Облачное закатно-розовое и фиолетовое небо как на фото
        const { canvas, ctx } = createCanvas(1024);
        const grad = ctx.createLinearGradient(0, 0, 0, 1024);
        grad.addColorStop(0.0, '#4a2348');
        grad.addColorStop(0.35, '#8c3b68');
        grad.addColorStop(0.65, '#c95f83');
        grad.addColorStop(1.0, '#78385c');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1024, 1024);

        // Мягкие облака разных оттенков розового, лилового и персикового
        for (let i = 0; i < 240; i++) {
            const x = Math.random() * 1024;
            const y = Math.random() * 1024;
            const rx = 50 + Math.random() * 140;
            const ry = 22 + Math.random() * 65;
            const r = Math.random();
            ctx.fillStyle = r < 0.33
                ? 'rgba(224, 118, 148, 0.16)'
                : (r < 0.66 ? 'rgba(92, 42, 88, 0.18)' : 'rgba(242, 155, 168, 0.14)');
            ctx.beginPath();
            ctx.ellipse(x, y, rx, ry, (Math.random() - 0.5) * 0.4, 0, Math.PI * 2);
            ctx.fill();
        }
        const tex = new THREE.CanvasTexture(canvas);
        tex.needsUpdate = true;
        return tex;
    }

    return {
        grass: () => createGrassTexture(85),
        bark: () => createBarkTexture(3, 6),
        leaves: () => createLeavesTexture(),
        fur: () => createFurTexture(),
        rock: () => createRockTexture(55, 8),
        slippery: () => createSlipperyTexture(55, 5),
        wood: () => createWoodPlankTexture(3, 3),
        roof: () => createRoofTexture(4, 4),
        sky: () => createTwilightSkyTexture()
    };
})();
