import { useEffect, useRef } from "react";

/**
 * Colorful animated grid for the whole site.
 * Put <GridBackground /> once, at the top of your root layout (App.jsx), and it shows on every page.
 *
 * - Grid lines slowly change color (violet -> blue -> cyan -> pink)
 * - Glowing pulses travel along the lines
 * - Lines near the mouse glow brighter
 * - Works in dark and light theme (reads data-theme="dark" or the "dark" class on <html>)
 * - Stops when the tab is hidden, and is drawn once (no motion) if the visitor prefers reduced motion
 *
 * Props: cell (grid size in px), speed (1 = normal), zIndex (-1 = behind the page, 0 = above it)
 */
export default function GridBackground({ cell = 56, speed = 1, zIndex = -1 }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
        const mouse = { x: -9999, y: -9999, on: false };
        let width = 0;
        let height = 0;
        let dark = true;
        let frame = 0;
        let last = performance.now();
        let time = 0;
        let pulses = [];

        const readTheme = () => {
            const root = document.documentElement;
            dark = root.dataset.theme ? root.dataset.theme === "dark" : root.classList.contains("dark");
        };

        const newPulse = () => {
            const cols = Math.ceil(width / cell);
            const rows = Math.ceil(height / cell);
            const horizontal = Math.random() < 0.5;
            return {
                horizontal,
                line: (horizontal ? Math.floor(Math.random() * rows) : Math.floor(Math.random() * cols)) * cell,
                pos: Math.random() * (horizontal ? width : height),
                dir: Math.random() < 0.5 ? 1 : -1,
                speed: (90 + Math.random() * 140) * speed,
                length: 90 + Math.random() * 120,
                hue: Math.random() * 360,
            };
        };

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.max(6, Math.min(18, Math.round((width * height) / 90000)));
            pulses = Array.from({ length: count }, newPulse);
            draw(0);
        };

        const gridPath = () => {
            ctx.beginPath();
            for (let x = 0; x <= width + cell; x += cell) {
                ctx.moveTo(x + 0.5, 0);
                ctx.lineTo(x + 0.5, height);
            }
            for (let y = 0; y <= height + cell; y += cell) {
                ctx.moveTo(0, y + 0.5);
                ctx.lineTo(width, y + 0.5);
            }
        };

        // Colors drift over time: violet (270) -> blue -> cyan -> pink and back
        const hueAt = (t, offset) => 270 + 70 * Math.sin(t * 0.25 + offset) + 40 * Math.sin(t * 0.11 + offset * 2);
        const light = () => (dark ? 62 : 48);

        const draw = (dt) => {
            time += dt;
            ctx.clearRect(0, 0, width, height);
            ctx.globalCompositeOperation = "source-over";

            // 1. Base grid with a color gradient that moves across the screen
            const g = ctx.createLinearGradient(0, 0, width, height);
            for (let i = 0; i <= 4; i++) {
                g.addColorStop(i / 4, `hsla(${hueAt(time, i * 1.3)}, 90%, ${light()}%, ${dark ? 0.16 : 0.22})`);
            }
            ctx.strokeStyle = g;
            ctx.lineWidth = 1;
            gridPath();
            ctx.stroke();

            // 2. Pulses travelling along the lines
            ctx.lineCap = "round";
            for (const p of pulses) {
                p.pos += p.dir * p.speed * dt;
                const limit = p.horizontal ? width : height;
                if (p.pos < -p.length * 2 || p.pos > limit + p.length * 2) {
                    // restart as a fresh pulse that enters from the edge it will travel away from
                    const fresh = newPulse();
                    fresh.pos = fresh.dir > 0 ? -fresh.length : (fresh.horizontal ? width : height) + fresh.length;
                    Object.assign(p, fresh);
                    continue;
                }
                const hue = hueAt(time, p.hue);
                const x1 = p.horizontal ? p.pos : p.line + 0.5;
                const y1 = p.horizontal ? p.line + 0.5 : p.pos;
                const x2 = p.horizontal ? p.pos - p.dir * p.length : x1;
                const y2 = p.horizontal ? y1 : p.pos - p.dir * p.length;
                const trail = ctx.createLinearGradient(x1, y1, x2, y2);
                trail.addColorStop(0, `hsla(${hue}, 100%, ${light() + 8}%, ${dark ? 0.95 : 0.85})`);
                trail.addColorStop(1, `hsla(${hue}, 100%, ${light()}%, 0)`);
                ctx.strokeStyle = trail;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
            }

            // 3. Brighter lines around the mouse
            if (mouse.on) {
                const radius = 220;
                ctx.save();
                ctx.beginPath();
                ctx.arc(mouse.x, mouse.y, radius, 0, Math.PI * 2);
                ctx.clip();
                const spot = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, radius);
                spot.addColorStop(0, `hsla(${hueAt(time, 0)}, 100%, ${light() + 6}%, ${dark ? 0.75 : 0.65})`);
                spot.addColorStop(1, `hsla(${hueAt(time, 2)}, 100%, ${light()}%, 0)`);
                ctx.strokeStyle = spot;
                ctx.lineWidth = 1.5;
                gridPath();
                ctx.stroke();
                ctx.restore();
            }
        };

        const loop = (now) => {
            const dt = Math.min((now - last) / 1000, 0.05) * speed;
            last = now;
            draw(dt);
            frame = requestAnimationFrame(loop);
        };

        const start = () => {
            cancelAnimationFrame(frame);
            if (reduced.matches || document.hidden) {
                draw(0);
                return;
            }
            last = performance.now();
            frame = requestAnimationFrame(loop);
        };

        const onMove = (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
            mouse.on = e.pointerType !== "touch";
        };
        const onLeave = () => (mouse.on = false);

        readTheme();
        resize();
        start();

        const themeObserver = new MutationObserver(() => {
            readTheme();
            if (reduced.matches) draw(0);
        });
        themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });

        window.addEventListener("resize", resize);
        window.addEventListener("pointermove", onMove, { passive: true });
        document.addEventListener("pointerleave", onLeave);
        document.addEventListener("visibilitychange", start);
        reduced.addEventListener("change", start);

        return () => {
            cancelAnimationFrame(frame);
            themeObserver.disconnect();
            window.removeEventListener("resize", resize);
            window.removeEventListener("pointermove", onMove);
            document.removeEventListener("pointerleave", onLeave);
            document.removeEventListener("visibilitychange", start);
            reduced.removeEventListener("change", start);
        };
    }, [cell, speed]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            // plain CSS (not Tailwind classes), so it works in any setup
            style={{
                position: "fixed",
                inset: 0,
                width: "100%",
                height: "100%",
                zIndex,
                pointerEvents: "none",
                // fades the grid toward the edges so text on top stays easy to read
                WebkitMaskImage: "radial-gradient(ellipse at center, #000 35%, transparent 95%)",
                maskImage: "radial-gradient(ellipse at center, #000 35%, transparent 95%)",
            }}
        />
    );
}