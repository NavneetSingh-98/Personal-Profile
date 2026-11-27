
import { useEffect, useRef } from "react";

export default function Particles() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let width = 0;
    let height = 0;
    let animationId;
    let particles = [];
    let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    const mouse = {
      x: -1000,
      y: -1000,
      active: false,
    };

    const config = {
      density: 11000,
      maxParticles: 110,
      connectionDistance: 125,
      mouseRadius: 170,
      speed: 0.35,
    };

    let colors = {
      primary: "#0E7C7B",
      secondary: "#E8590C",
    };

    const getColors = () => {
      const styles = getComputedStyle(document.documentElement);

      colors.primary =
        styles.getPropertyValue("--ac2").trim() || "#0E7C7B";

      colors.secondary =
        styles.getPropertyValue("--ac").trim() || "#E8590C";
    };

    class Particle {
      constructor() {
        this.reset(true);
      }

      reset(initial = false) {
        this.x = Math.random() * width;
        this.y = initial ? Math.random() * height : -10;

        this.vx = (Math.random() - 0.5) * config.speed;
        this.vy = (Math.random() - 0.5) * config.speed;

        this.radius = Math.random() * 1.6 + 0.6;
        this.opacity = Math.random() * 0.5 + 0.2;

        this.color =
          Math.random() > 0.7
            ? colors.secondary
            : colors.primary;

        this.phase = Math.random() * Math.PI * 2;
        this.pulseSpeed = Math.random() * 0.015 + 0.005;
      }

      update() {
        this.phase += this.pulseSpeed;

        this.x += this.vx;
        this.y += this.vy;

        if (mouse.active) {
          const dx = this.x - mouse.x;
          const dy = this.y - mouse.y;
          const distance = Math.hypot(dx, dy);

          if (distance < config.mouseRadius && distance > 0) {
            const force = (1 - distance / config.mouseRadius) * 0.025;

            this.vx += (dx / distance) * force;
            this.vy += (dy / distance) * force;
          }
        }

        this.vx *= 0.995;
        this.vy *= 0.995;

        const speed = Math.hypot(this.vx, this.vy);
        const maxSpeed = 1.1;

        if (speed > maxSpeed) {
          this.vx = (this.vx / speed) * maxSpeed;
          this.vy = (this.vy / speed) * maxSpeed;
        }

        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;
      }

      draw() {
        const pulse = 0.7 + Math.sin(this.phase) * 0.3;

        ctx.globalAlpha = this.opacity * pulse;
        ctx.fillStyle = this.color;

        ctx.beginPath();
        ctx.arc(
          this.x,
          this.y,
          this.radius * pulse,
          0,
          Math.PI * 2
        );
        ctx.fill();

        // Subtle particle glow
        ctx.globalAlpha = this.opacity * 0.12;
        ctx.beginPath();
        ctx.arc(
          this.x,
          this.y,
          this.radius * 4,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;

      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * pixelRatio;
      canvas.height = height * pixelRatio;

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const count = Math.min(
        config.maxParticles,
        Math.floor((width * height) / config.density)
      );

      particles = Array.from(
        { length: count },
        () => new Particle()
      );
    };

    const drawConnections = () => {
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];

        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];

          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < config.connectionDistance) {
            const opacity =
              (1 - distance / config.connectionDistance) * 0.2;

            ctx.globalAlpha = opacity;
            ctx.strokeStyle = colors.primary;
            ctx.lineWidth = 0.7;

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Connect particles to mouse
        if (mouse.active) {
          const dx = a.x - mouse.x;
          const dy = a.y - mouse.y;
          const distance = Math.hypot(dx, dy);

          if (distance < config.mouseRadius) {
            ctx.globalAlpha =
              (1 - distance / config.mouseRadius) * 0.35;

            ctx.strokeStyle = colors.secondary;
            ctx.lineWidth = 0.8;

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
    };

    let colorFrame = 0;

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      if (colorFrame++ % 60 === 0) {
        getColors();
      }

      particles.forEach((particle) => {
        particle.update();
      });

      drawConnections();

      particles.forEach((particle) => {
        particle.draw();
      });

      ctx.globalAlpha = 1;

      animationId = requestAnimationFrame(animate);
    };

    const handleMouseMove = (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

    const handleVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(animationId);
      } else {
        cancelAnimationFrame(animationId);
        animate();
      }
    };

    getColors();
    resize();
    animate();

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseout", handleMouseLeave);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelAnimationFrame(animationId);

      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseout", handleMouseLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="particles"
      aria-hidden="true"
    />
  );
}

