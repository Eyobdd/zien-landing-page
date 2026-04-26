'use client';

import { usePathname } from "next/navigation";
import { NavigationBar } from "@/components/NavigationBar";

/**
 * Only renders NavigationBar on post-call routes (/zien, /zien/transcript, etc.).
 * Hidden during onboarding and processing to preserve focused reading mode.
 */
export function NavigationGate() {
    const pathname = usePathname();

    const showNav = pathname.startsWith("/zien") || pathname.startsWith("/home");

    if (!showNav) return null;

    return <NavigationBar />;
}
