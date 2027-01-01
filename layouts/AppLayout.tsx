"use client";
import NavBar from "@/components/landing/NavBar";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "motion/react";
import Lenis from "lenis";
import Atmosphere from "@/components/atmosphere/Atmosphere";
import { usePointerLight } from "@/components/motion/usePointerLight";
import { restoreTheme } from "@/lib/theme";
import ButtonClickSound from "@/components/ui/ButtonClickSound";
import FloatingMusicPlayer from "@/components/music/FloatingMusicPlayer";
import MusicPlayerProvider from "@/components/music/MusicPlayerProvider";


export default function AppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAdminRoute = pathname?.startsWith("/admin") ?? false;

    usePointerLight();

    // The admin area is designed dark-only; public pages use the saved theme.
    useEffect(() => restoreTheme(isAdminRoute), [isAdminRoute]);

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

    return <MotionConfig reducedMotion="user">
        <ButtonClickSound />
        {!isAdminRoute && <Atmosphere />}
        {!isAdminRoute && <NavBar />}
        {isAdminRoute ? children : <MusicPlayerProvider>
            {children}
            <FloatingMusicPlayer />
        </MusicPlayerProvider>}
    </MotionConfig>
}
