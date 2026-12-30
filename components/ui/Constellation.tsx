"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const PARTICLE_COUNT = 65;
const CONNECTION_DISTANCE = 14;
const PARTICLE_SPEED = 2.2;

interface Particle {
    position: THREE.Vector3;
    velocity: THREE.Vector3;
}

export default function Constellation() {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        // Scene
        const scene = new THREE.Scene();

        const camera = new THREE.OrthographicCamera(
            -50, 50, 50, -50, 0.1, 200
        );

        camera.position.z = 100;

        // Renderer
        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
        });

        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setClearColor(0x000000, 0);
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        renderer.domElement.style.display = "block";

        container.appendChild(renderer.domElement);

        // Canvas dimensions
        let width = 0;
        let height = 0;
        let halfWidth = 50;
        let halfHeight = 50;

        const resize = () => {
            const rect = container.getBoundingClientRect();

            width = rect.width;
            height = rect.height;

            if (!width || !height) return;

            halfHeight = 50;
            halfWidth = (width / height) * halfHeight;

            camera.left = -halfWidth;
            camera.right = halfWidth;
            camera.top = halfHeight;
            camera.bottom = -halfHeight;

            camera.updateProjectionMatrix();

            renderer.setSize(width, height);
        };

        resize();

        // Particle positions
        const particles: Particle[] = Array.from(
            { length: PARTICLE_COUNT },
            () => ({
                position: new THREE.Vector3(
                    THREE.MathUtils.randFloat(-halfWidth, halfWidth),
                    THREE.MathUtils.randFloat(-halfHeight, halfHeight),
                    0
                ),

                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * PARTICLE_SPEED,
                    (Math.random() - 0.5) * PARTICLE_SPEED,
                    0
                ),
            })
        );

        // Star geometry
        const particlePositions = new Float32Array(
            PARTICLE_COUNT * 3
        );

        const particleGeometry = new THREE.BufferGeometry();

        particleGeometry.setAttribute(
            "position",
            new THREE.BufferAttribute(particlePositions, 3)
        );

        const particleMaterial = new THREE.PointsMaterial({
            color: "#263B55",
            size: 2.3,
            transparent: true,
            opacity: 0.9,
            sizeAttenuation: false,
        });

        const lineMaterial = new THREE.LineBasicMaterial({
            color: "#263B55",
            transparent: true,
            opacity: 0.35,
        });

        const points = new THREE.Points(
            particleGeometry,
            particleMaterial
        );

        scene.add(points);

        // Connecting lines
        const maxLineVertices =
            PARTICLE_COUNT * (PARTICLE_COUNT - 1);

        const linePositions = new Float32Array(
            maxLineVertices * 3
        );

        const lineGeometry = new THREE.BufferGeometry();

        lineGeometry.setAttribute(
            "position",
            new THREE.BufferAttribute(linePositions, 3)
        );

        const lines = new THREE.LineSegments(
            lineGeometry,
            lineMaterial
        );

        scene.add(lines);

        // Animation
        let animationFrame = 0;
        let isVisible = false;
        let previousTime = 0;

        const animate = (time: number) => {
            if (!isVisible) return;

            animationFrame = requestAnimationFrame(animate);

            const delta = Math.min(
                (time - previousTime) / 1000 || 0,
                0.05
            );

            previousTime = time;

            // Move particles
            particles.forEach((particle, index) => {
                const { position, velocity } = particle;

                position.x += velocity.x * delta;
                position.y += velocity.y * delta;

                // Bounce off canvas boundaries
                if (
                    position.x < -halfWidth ||
                    position.x > halfWidth
                ) {
                    velocity.x *= -1;
                    position.x = THREE.MathUtils.clamp(
                        position.x,
                        -halfWidth,
                        halfWidth
                    );
                }

                if (
                    position.y < -halfHeight ||
                    position.y > halfHeight
                ) {
                    velocity.y *= -1;
                    position.y = THREE.MathUtils.clamp(
                        position.y,
                        -halfHeight,
                        halfHeight
                    );
                }

                const offset = index * 3;

                particlePositions[offset] = position.x;
                particlePositions[offset + 1] = position.y;
                particlePositions[offset + 2] = position.z;
            });

            particleGeometry.attributes.position.needsUpdate = true;

            // Connect nearby particles
            let vertexCount = 0;

            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const a = particles[i].position;
                    const b = particles[j].position;

                    if (
                        a.distanceToSquared(b) <
                        CONNECTION_DISTANCE * CONNECTION_DISTANCE
                    ) {
                        const offset = vertexCount * 3;

                        linePositions[offset] = a.x;
                        linePositions[offset + 1] = a.y;
                        linePositions[offset + 2] = a.z;

                        linePositions[offset + 3] = b.x;
                        linePositions[offset + 4] = b.y;
                        linePositions[offset + 5] = b.z;

                        vertexCount += 2;
                    }
                }
            }

            lineGeometry.attributes.position.needsUpdate = true;
            lineGeometry.setDrawRange(0, vertexCount);

            renderer.render(scene, camera);
        };

        // Only animate while the constellation is visible
        const intersectionObserver = new IntersectionObserver(
            ([entry]) => {
                isVisible = entry.isIntersecting;

                if (isVisible) {
                    previousTime = 0;
                    cancelAnimationFrame(animationFrame);
                    animationFrame = requestAnimationFrame(animate);
                } else {
                    cancelAnimationFrame(animationFrame);
                }
            },
            { threshold: 0 }
        );

        intersectionObserver.observe(container);

        // Handle canvas resizing
        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(container);

        // Cleanup
        return () => {
            cancelAnimationFrame(animationFrame);

            intersectionObserver.disconnect();
            resizeObserver.disconnect();

            particleGeometry.dispose();
            particleMaterial.dispose();
            lineGeometry.dispose();
            lineMaterial.dispose();

            renderer.dispose();
            renderer.domElement.remove();
        };
    }, []);

    return (
        <div
            ref={containerRef}
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
        />
    );
}