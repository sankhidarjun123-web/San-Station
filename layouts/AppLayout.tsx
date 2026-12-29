"use client";
import NavBar from "@/components/landing/NavBar";
import { ParticlesProvider } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import type { Engine } from "@tsparticles/engine";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import ButtonClickSound from "@/components/ui/ButtonClickSound";
import FloatingMusicPlayer from "@/components/music/FloatingMusicPlayer";
import MusicPlayerProvider from "@/components/music/MusicPlayerProvider";

const initParticles = async (engine: Engine) => {
  await loadSlim(engine);
};
export default function AppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAdminRoute = pathname?.startsWith("/admin") ?? false;

    useEffect(() => {
        if (isAdminRoute) return;
        const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
        if (motionPreference.matches) return;

        const lenis = new Lenis({
            lerp: 0.1,
            wheelMultiplier: 0.9,
            smoothWheel: true,
            syncTouch: false,
            anchors: true,
            prevent: (node) => {
                if (node.closest("input, textarea, select, [contenteditable='true'], [role='dialog'], [role='listbox'], [data-lenis-prevent], [data-native-scroll]")) return true;

                let parent = node.parentElement;
                while (parent && parent !== document.body) {
                    const { overflowY } = window.getComputedStyle(parent);
                    if ((overflowY === "auto" || overflowY === "scroll") && parent.scrollHeight > parent.clientHeight) return true;
                    parent = parent.parentElement;
                }
                return false;
            },
        });

        let frame = 0;
        const raf = (time: number) => {
            lenis.raf(time);
            frame = window.requestAnimationFrame(raf);
        };
        frame = window.requestAnimationFrame(raf);

        const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
            if (event.matches) lenis.stop();
            else lenis.start();
        };
        motionPreference.addEventListener("change", onMotionPreferenceChange);

        return () => {
            motionPreference.removeEventListener("change", onMotionPreferenceChange);
            window.cancelAnimationFrame(frame);
            lenis.destroy();
        };
    }, [isAdminRoute]);

    return <ParticlesProvider init={initParticles}>
        <ButtonClickSound />
        {!isAdminRoute && <NavBar />}
        {isAdminRoute ? children : <MusicPlayerProvider>
            {children}
            <FloatingMusicPlayer />
        </MusicPlayerProvider>}
    </ParticlesProvider>
}
