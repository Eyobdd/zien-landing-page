'use client';

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AuthGuard } from "@/components/AuthGuard";
import { ZienLogo } from "@/components/ZienLogo";
import { S } from "@/lib/styles";
import { useMediaQuery } from "@/hooks/useMediaQuery";

const SAGE_HOVER = '#8da191';
const ROUTE_TRANSITION_MS = 1100;
const LANDING_NARROW_COMPACT_MAX_WIDTH = 374;
const LANDING_SPREAD_MIN_WIDTH = 880;
const LANDING_SPREAD_MIN_HEIGHT = 700;
const LANDING_SPREAD_ROOMY_MIN_WIDTH = 1060;
const LANDING_SPREAD_ROOMY_MIN_HEIGHT = 760;
const LANDING_SPREAD_XL_MIN_WIDTH = 1400;
const LANDING_SPREAD_XL_MIN_HEIGHT = 860;
const LANDING_SPREAD_XXL_MIN_WIDTH = 1800;
const LANDING_SPREAD_XXL_MIN_HEIGHT = 980;
const compactLayoutQuery = `(max-width: ${LANDING_SPREAD_MIN_WIDTH - 1}px), (max-height: ${LANDING_SPREAD_MIN_HEIGHT - 1}px)`;
const spreadEntrance = { duration: 1.2, delay: 0.1, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] };
const pageEntrance = { duration: 1.0, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] };

export default function LandingPage() {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const isCompactLayout = useMediaQuery(compactLayoutQuery);

    useEffect(() => {
        setMounted(true);

        return () => {
            if (transitionTimerRef.current) {
                clearTimeout(transitionTimerRef.current);
            }
        };
    }, []);

    const navigateWithTransition = (destination: '/onboarding' | '/signin') => {
        if (isTransitioning) return;
        setIsTransitioning(true);

        transitionTimerRef.current = setTimeout(() => {
            router.push(destination);
        }, ROUTE_TRANSITION_MS);
    };

    const handleTryZien = () => {
        navigateWithTransition('/onboarding');
    };

    if (!mounted) {
        return <div style={{ minHeight: '100vh', backgroundColor: '#050505' }} />;
    }

    return (
        <AuthGuard publicOnly>
            <style>{`
                .landing-shell {
                    --mobile-frame-gap: 20px;
                    --editorial-fade-height: 32px;
                    --editorial-scroll-gutter: 26px;
                    background: #050505;
                    color: var(--color-cream);
                }

                .landing-stage {
                    min-height: 100dvh;
                }

                .zine {
                    position: relative;
                    z-index: 1;
                    width: calc(100% - (var(--mobile-frame-gap) * 2));
                    max-width: 1280px;
                    margin: var(--mobile-frame-gap);
                    background: #0d0d0d;
                    border: 1px solid rgba(232, 216, 213, 0.22);
                    border-radius: 2px;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    box-shadow: 0 0 0 1px rgba(232, 216, 213, 0.06), 0 20px 64px rgba(0, 0, 0, 0.5);
                }

                .zine::before,
                .zine::after {
                    content: '';
                    position: absolute;
                    background: rgba(232, 216, 213, 0.12);
                    z-index: 2;
                }

                .zine::before {
                    width: 10px;
                    height: 1px;
                    top: -6px;
                    left: 20px;
                }

                .zine::after {
                    width: 10px;
                    height: 1px;
                    top: -6px;
                    right: 20px;
                }

                .corner-mark {
                    position: absolute;
                    width: 8px;
                    height: 8px;
                    z-index: 2;
                }

                .corner-mark::before,
                .corner-mark::after {
                    content: '';
                    position: absolute;
                    background: rgba(232, 216, 213, 0.12);
                }

                .corner-mark::before {
                    width: 8px;
                    height: 1px;
                }

                .corner-mark::after {
                    width: 1px;
                    height: 8px;
                }

                .corner-tl {
                    top: -1px;
                    left: -1px;
                }

                .corner-tl::before,
                .corner-tl::after {
                    top: 0;
                    left: 0;
                }

                .corner-tr {
                    top: -1px;
                    right: -1px;
                }

                .corner-tr::before,
                .corner-tr::after {
                    top: 0;
                    right: 0;
                }

                .corner-bl {
                    bottom: -1px;
                    left: -1px;
                }

                .corner-bl::before,
                .corner-bl::after {
                    bottom: 0;
                    left: 0;
                }

                .corner-br {
                    bottom: -1px;
                    right: -1px;
                }

                .corner-br::before,
                .corner-br::after {
                    bottom: 0;
                    right: 0;
                }

                .spread {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    position: relative;
                    min-height: 0;
                }

                .spine {
                    display: none;
                }

                .mobile-masthead {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 24px 28px 0;
                }

                .mobile-masthead-meta,
                .right-header-meta {
                    display: flex;
                    flex-direction: column;
                }

                .mobile-masthead-name,
                .right-header-name {
                    font-size: 16px;
                    font-weight: 600;
                    letter-spacing: -0.02em;
                    line-height: 1;
                    color: var(--color-cream);
                }

                .mobile-masthead-name {
                    font-size: 14px;
                }

                .mobile-masthead-sub,
                .right-header-sub {
                    font-size: 7.5px;
                    letter-spacing: 0.05em;
                    color: var(--color-text-secondary);
                    line-height: 1.4;
                    margin-top: 2px;
                }

                .mobile-masthead-sub {
                    font-size: 7px;
                }

                .page-left {
                    display: flex;
                    flex-direction: column;
                    padding: 32px 28px 36px;
                    min-height: 0;
                    position: relative;
                    z-index: 1;
                }

                .issue-mark {
                    font-size: 8px;
                    letter-spacing: 0.12em;
                    text-transform: uppercase;
                    color: var(--color-text-muted);
                    opacity: 0.6;
                    margin-bottom: 32px;
                }

                .hero-headline {
                    font-size: 28px;
                    font-weight: 500;
                    line-height: 1.22;
                    letter-spacing: -0.015em;
                    color: var(--color-cream);
                    margin: 0 0 10px;
                }

                .hero-sub {
                    font-size: 20px;
                    font-style: italic;
                    font-weight: 400;
                    line-height: 1.38;
                    color: var(--color-cream-dim);
                    margin: 0 0 32px;
                }

                .arc {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                    margin-bottom: 40px;
                }

                .arc-line {
                    font-size: 19px;
                    font-style: italic;
                    line-height: 1.4;
                }

                .arc-1 {
                    color: var(--color-cream);
                    opacity: 0.36;
                    text-decoration: line-through;
                    text-decoration-color: rgba(232, 216, 213, 0.5);
                    text-decoration-thickness: 1.5px;
                }

                .arc-2 {
                    color: var(--color-cream);
                    opacity: 0.5;
                    text-decoration: line-through;
                    text-decoration-color: rgba(232, 216, 213, 0.6);
                    text-decoration-thickness: 1.5px;
                }

                .arc-3 {
                    color: var(--color-cream);
                    font-size: 21px;
                    font-style: italic;
                    font-weight: 500;
                    line-height: 1.4;
                }

                .sage {
                    color: var(--color-sage);
                    text-shadow: 0 0 20px rgba(125, 145, 129, 0.15);
                }

                .cta-block {
                    display: flex;
                    flex-direction: column;
                    align-items: stretch;
                    max-width: 260px;
                }

                .btn-cta {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 100%;
                    min-height: 48px;
                    padding: 14px 24px;
                    background: var(--color-sage);
                    color: var(--color-bg);
                    border: none;
                    border-radius: 3px;
                    font-size: 13px;
                    font-weight: 500;
                    letter-spacing: 0.02em;
                    text-align: center;
                    transition: background 0.2s ease;
                }

                .btn-cta:focus-visible {
                    outline: 2px solid var(--color-cream);
                    outline-offset: 2px;
                }

                .cta-sub {
                    font-size: var(--font-size-sm);
                    color: var(--color-text-muted);
                    text-align: left;
                    padding-top: 10px;
                    margin: 0;
                }

                .sign-in-link {
                    color: var(--color-sage);
                    border: none;
                    background: none;
                    padding: 0;
                    font-size: inherit;
                    font-weight: 600;
                    transition: color var(--transition-fast);
                }

                .sign-in-link:hover {
                    color: var(--color-cream);
                }

                .mobile-divider {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 28px 28px 24px;
                }

                .mobile-divider::before,
                .mobile-divider::after {
                    content: '';
                    flex: 1;
                    height: 1px;
                    background: rgba(232, 216, 213, 0.08);
                }

                .mobile-divider-text {
                    font-size: 8px;
                    letter-spacing: 0.12em;
                    text-transform: uppercase;
                    color: var(--color-text-muted);
                    opacity: 0.6;
                    white-space: nowrap;
                }

                .page-right {
                    display: flex;
                    flex-direction: column;
                    padding: 0 28px 48px;
                    min-height: 0;
                    position: relative;
                    z-index: 1;
                }

                .right-header {
                    display: flex;
                    flex-direction: column;
                    align-items: flex-start;
                    gap: 0;
                    margin-bottom: 20px;
                }

                .right-header::after {
                    content: '';
                    display: block;
                    width: 32px;
                    height: 1px;
                    background: var(--color-cream-dim);
                    margin-top: 10px;
                }

                .right-header-lockup {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }

                .editorial-shell {
                    position: relative;
                }

                .editorial-scroll {
                    position: relative;
                }

                .editorial {
                    display: flex;
                    flex-direction: column;
                    gap: 28px;
                    max-width: 500px;
                }

                .editorial-fade {
                    display: none;
                }

                .narrative-lede {
                    margin: 0;
                    font-size: 17px;
                    font-weight: 400;
                    line-height: 1.48;
                    letter-spacing: -0.01em;
                    color: var(--color-cream);
                    padding-bottom: 4px;
                }

                .narrative-body {
                    margin: 0;
                    font-size: 13px;
                    line-height: 1.75;
                    color: var(--color-text-secondary);
                }

                .narrative-close {
                    margin: 0;
                    font-size: 13px;
                    font-style: italic;
                    font-weight: 400;
                    line-height: 1.65;
                    color: var(--color-cream);
                    opacity: 0.72;
                    padding-top: 18px;
                    border-top: 1px solid rgba(232, 216, 213, 0.1);
                }

                .bottom-cta {
                    padding-top: 24px;
                    max-width: 260px;
                }

                .left-top-space,
                .left-mid-space,
                .left-bottom-space {
                    display: none;
                }

                .reveal {
                    opacity: 0;
                    transform: translateY(5px);
                    animation: revealUp 0.45s ease forwards;
                }

                .s1 { animation-delay: 0.06s; }
                .s2 { animation-delay: 0.14s; }
                .s3 { animation-delay: 0.24s; }
                .s4 { animation-delay: 0.40s; }
                .s5 { animation-delay: 0.56s; }
                .s6 { animation-delay: 0.72s; }
                .s7 { animation-delay: 0.84s; }
                .s8 { animation-delay: 0.96s; }
                .s9 { animation-delay: 1.10s; }
                .s10 { animation-delay: 1.24s; }

                .arc-1.reveal {
                    animation-name: revealDim;
                }

                .arc-2.reveal {
                    animation-name: revealMid;
                }

                @keyframes revealUp {
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes revealDim {
                    from {
                        opacity: 0;
                        transform: translateY(5px);
                    }

                    to {
                        opacity: 0.36;
                        transform: translateY(0);
                    }
                }

                @keyframes revealMid {
                    from {
                        opacity: 0;
                        transform: translateY(5px);
                    }

                    to {
                        opacity: 0.5;
                        transform: translateY(0);
                    }
                }

                @media (max-width: ${LANDING_NARROW_COMPACT_MAX_WIDTH}px) {
                    .landing-shell {
                        --mobile-frame-gap: 16px;
                    }

                    .zine {
                        border-color: rgba(232, 216, 213, 0.24);
                        box-shadow: 0 0 0 1px rgba(232, 216, 213, 0.07), 0 16px 44px rgba(0, 0, 0, 0.52);
                    }

                    .hero-headline {
                        font-size: 24px;
                    }

                    .hero-sub {
                        font-size: 17px;
                        margin-bottom: 28px;
                    }

                    .arc {
                        margin-bottom: 36px;
                    }

                    .arc-line {
                        font-size: 17px;
                    }

                    .arc-3 {
                        font-size: 19px;
                    }

                    .page-left {
                        padding: 28px 20px 32px;
                    }

                    .page-right {
                        padding: 0 20px 40px;
                    }

                    .mobile-masthead {
                        padding: 20px 20px 0;
                    }

                    .mobile-divider {
                        padding: 24px 20px 20px;
                    }

                    .bottom-cta {
                        padding-top: 20px;
                    }

                    .editorial {
                        gap: 24px;
                    }

                    .narrative-lede {
                        font-size: 15px;
                    }

                    .narrative-body,
                    .narrative-close {
                        font-size: 12px;
                    }
                }

                @media (min-width: ${LANDING_SPREAD_MIN_WIDTH}px) and (min-height: ${LANDING_SPREAD_MIN_HEIGHT}px) {
                    .landing-stage {
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        padding: 20px;
                    }

                    .zine {
                        width: min(calc((100vh - 40px) * 352 / 272), calc(100vw - 40px));
                        max-width: 1280px;
                        max-height: calc(100vh - 40px);
                        margin: 0 auto;
                        background: var(--color-bg);
                        border: 1px solid rgba(232, 216, 213, 0.18);
                        box-shadow: 0 0 0 1px rgba(232, 216, 213, 0.05), 0 18px 60px rgba(0, 0, 0, 0.42);
                        aspect-ratio: 352 / 272;
                        min-height: 0;
                        height: auto;
                    }

                    .spread {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                    }

                    .spine {
                        display: block;
                        position: absolute;
                        top: 28px;
                        bottom: 28px;
                        left: 50%;
                        width: 1px;
                        background: linear-gradient(
                            to bottom,
                            transparent,
                            rgba(232, 216, 213, 0.08) 12%,
                            rgba(232, 216, 213, 0.08) 88%,
                            transparent
                        );
                        z-index: 0;
                    }

                    .page-left {
                        padding: 40px 36px 44px 40px;
                    }

                    .left-top-space,
                    .left-mid-space,
                    .left-bottom-space {
                        display: block;
                    }

                    .left-top-space {
                        flex: 1;
                        min-height: 16px;
                        max-height: 48px;
                    }

                    .hero-headline {
                        font-size: 26px;
                        line-height: 1.24;
                        margin-bottom: 7px;
                    }

                    .hero-sub {
                        font-size: 18px;
                        margin-bottom: 0;
                    }

                    .left-mid-space {
                        flex: 1;
                        min-height: 20px;
                        max-height: 40px;
                    }

                    .arc {
                        gap: 3px;
                        margin-bottom: 0;
                    }

                    .arc-line {
                        font-size: 17px;
                    }

                    .arc-3 {
                        font-size: 19px;
                    }

                    .left-bottom-space {
                        flex: 2;
                        min-height: 20px;
                        max-height: 80px;
                    }

                    .cta-block {
                        max-width: 220px;
                    }

                    .page-right {
                        padding: 40px 40px 44px 36px;
                        height: 100%;
                        overflow: hidden;
                    }

                    .right-header-sub {
                        font-size: 7.5px;
                    }

                    .editorial-shell {
                        max-width: 340px;
                        flex: 1 1 auto;
                        min-height: 0;
                        height: 100%;
                        overflow: hidden;
                    }

                    .editorial-scroll {
                        height: 100%;
                        min-height: 0;
                        overflow-y: auto;
                        overflow-x: hidden;
                        padding-top: var(--editorial-fade-height);
                        padding-right: var(--editorial-scroll-gutter);
                        padding-bottom: var(--editorial-fade-height);
                        scrollbar-gutter: stable;
                        scrollbar-width: thin;
                        scrollbar-color: var(--color-sage) rgba(232, 216, 213, 0.08);
                    }

                    .editorial-scroll::-webkit-scrollbar {
                        width: 10px;
                    }

                    .editorial-scroll::-webkit-scrollbar-track {
                        background: rgba(232, 216, 213, 0.06);
                        border-radius: 9999px;
                        border: 1px solid rgba(232, 216, 213, 0.08);
                    }

                    .editorial-scroll::-webkit-scrollbar-thumb {
                        background: linear-gradient(
                            to bottom,
                            rgba(125, 145, 129, 0.7),
                            rgba(125, 145, 129, 0.95)
                        );
                        border-radius: 9999px;
                        border: 2px solid rgba(17, 17, 17, 0.95);
                        box-shadow: 0 0 0 1px rgba(125, 145, 129, 0.22);
                    }

                    .editorial-scroll::-webkit-scrollbar-thumb:hover {
                        background: linear-gradient(
                            to bottom,
                            rgba(141, 161, 145, 0.82),
                            rgba(141, 161, 145, 1)
                        );
                    }

                    .editorial {
                        gap: 24px;
                        max-width: none;
                        padding-bottom: 10px;
                    }

                    .editorial-fade {
                        display: block;
                        position: absolute;
                        left: 0;
                        right: var(--editorial-scroll-gutter);
                        height: var(--editorial-fade-height);
                        pointer-events: none;
                        z-index: 2;
                    }

                    .editorial-fade-top {
                        top: 0;
                        background: linear-gradient(to bottom, rgba(17, 17, 17, 0.9), rgba(17, 17, 17, 0.55), rgba(17, 17, 17, 0));
                        backdrop-filter: blur(1.5px);
                        -webkit-backdrop-filter: blur(1.5px);
                    }

                    .editorial-fade-bottom {
                        bottom: 0;
                        background: linear-gradient(to top, rgba(17, 17, 17, 0.9), rgba(17, 17, 17, 0.55), rgba(17, 17, 17, 0));
                        backdrop-filter: blur(1.5px);
                        -webkit-backdrop-filter: blur(1.5px);
                    }

                    .narrative-lede {
                        font-size: 14px;
                        line-height: 1.55;
                    }

                    .narrative-body,
                    .narrative-close {
                        font-size: 11.5px;
                        line-height: 1.85;
                    }
                }

                @media (min-width: ${LANDING_SPREAD_ROOMY_MIN_WIDTH}px) and (min-height: ${LANDING_SPREAD_ROOMY_MIN_HEIGHT}px) {
                    .landing-stage {
                        padding: 24px;
                    }

                    .zine {
                        width: min(calc((100vh - 48px) * 352 / 272), calc(100vw - 48px));
                        max-height: calc(100vh - 48px);
                    }

                    .spine {
                        top: 36px;
                        bottom: 36px;
                    }

                    .page-left {
                        padding: 48px 48px 52px 56px;
                    }

                    .page-right {
                        padding: 48px 56px 52px 48px;
                    }

                    .left-top-space {
                        max-height: 56px;
                    }

                    .hero-headline {
                        font-size: 31px;
                        line-height: 1.22;
                        margin-bottom: 9px;
                    }

                    .hero-sub {
                        font-size: 21px;
                    }

                    .left-mid-space {
                        max-height: 44px;
                    }

                    .arc {
                        gap: 4px;
                    }

                    .arc-line {
                        font-size: 20px;
                    }

                    .arc-3 {
                        font-size: 22px;
                    }

                    .cta-block {
                        max-width: 240px;
                    }

                    .right-header {
                        margin-bottom: 22px;
                    }

                    .right-header-name {
                        font-size: 18px;
                    }

                    .right-header-sub {
                        font-size: 9px;
                    }

                    .editorial-shell {
                        max-width: 360px;
                    }

                    .editorial {
                        gap: 26px;
                    }

                    .narrative-lede {
                        font-size: 16px;
                    }

                    .narrative-body,
                    .narrative-close {
                        font-size: 13px;
                        line-height: 1.65;
                    }
                }

                @media (min-width: ${LANDING_SPREAD_XL_MIN_WIDTH}px) and (min-height: ${LANDING_SPREAD_XL_MIN_HEIGHT}px) {
                    .zine {
                        max-width: 1380px;
                    }

                    .spine {
                        top: 44px;
                        bottom: 44px;
                    }

                    .page-left {
                        padding: 56px 60px 60px 68px;
                    }

                    .page-right {
                        padding: 56px 68px 60px 60px;
                    }

                    .hero-headline {
                        font-size: 36px;
                        line-height: 1.2;
                        margin-bottom: 11px;
                    }

                    .hero-sub {
                        font-size: 24px;
                    }

                    .arc {
                        gap: 5px;
                    }

                    .arc-line {
                        font-size: 22px;
                    }

                    .arc-3 {
                        font-size: 24px;
                    }

                    .cta-block {
                        max-width: 260px;
                    }

                    .right-header {
                        margin-bottom: 26px;
                    }

                    .right-header::after {
                        width: 36px;
                    }

                    .right-header-lockup {
                        gap: 12px;
                    }

                    .right-header-name {
                        font-size: 20px;
                    }

                    .right-header-sub {
                        font-size: 9px;
                    }

                    .editorial-shell {
                        max-width: 380px;
                    }

                    .editorial {
                        gap: 28px;
                    }

                    .narrative-lede {
                        font-size: 17px;
                    }
                }

                @media (min-width: ${LANDING_SPREAD_XXL_MIN_WIDTH}px) and (min-height: ${LANDING_SPREAD_XXL_MIN_HEIGHT}px) {
                    .zine {
                        max-width: 1500px;
                    }

                    .page-left {
                        padding: 64px 72px 68px 80px;
                    }

                    .page-right {
                        padding: 64px 80px 68px 72px;
                    }

                    .hero-headline {
                        font-size: 40px;
                    }

                    .hero-sub {
                        font-size: 26px;
                    }

                    .arc-line {
                        font-size: 24px;
                    }

                    .arc-3 {
                        font-size: 26px;
                    }

                    .right-header-name {
                        font-size: 22px;
                    }

                    .right-header-sub {
                        font-size: 9px;
                    }

                    .editorial-shell {
                        max-width: 400px;
                    }

                    .editorial {
                        gap: 30px;
                    }

                    .narrative-lede {
                        font-size: 18px;
                    }
                }
            `}</style>

            <motion.div
                className="landing-shell"
                style={{
                    position: isCompactLayout ? 'relative' : 'fixed',
                    inset: isCompactLayout ? undefined : 0,
                    minHeight: '100dvh',
                    overflowX: 'hidden',
                    overflowY: isTransitioning ? 'hidden' : 'auto',
                    transformOrigin: 'center center',
                }}
                animate={{
                    scale: isTransitioning ? 1.15 : 1,
                    backgroundColor: isTransitioning ? '#111111' : '#050505',
                }}
                transition={{
                    scale: isTransitioning ? { delay: 0.2, duration: 0.9, ease: 'easeOut' } : { duration: 0 },
                    backgroundColor: isTransitioning ? { duration: 0.65, ease: 'easeOut' } : { duration: 0 },
                }}
            >
                <div className="landing-stage">
                    <motion.main
                        className="zine"
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={isTransitioning ? { opacity: 0, scale: 1 } : { opacity: 1, scale: 1 }}
                        transition={isTransitioning ? { delay: 0.1, duration: 0.6, ease: 'easeOut' } : spreadEntrance}
                    >
                        <div className="corner-mark corner-tl" />
                        <div className="corner-mark corner-tr" />
                        <div className="corner-mark corner-bl" />
                        <div className="corner-mark corner-br" />

                        {isCompactLayout && (
                            <div className="mobile-masthead reveal s1">
                                <ZienLogo size={26} style={{ color: 'var(--color-cream)', flexShrink: 0 }} />
                                <div className="mobile-masthead-meta">
                                    <span className="mobile-masthead-name" style={S.sans}>zien</span>
                                    <span className="mobile-masthead-sub" style={S.mono}>
                                        daily clarity,<br />one call away
                                    </span>
                                </div>
                            </div>
                        )}

                        <div className="spread">
                            <div className="spine" aria-hidden="true" />

                            <motion.div
                                className="page-left"
                                initial={{ opacity: 0, y: 10 }}
                                animate={isTransitioning ? { opacity: 0, y: 0 } : { opacity: 1, y: 0 }}
                                transition={isTransitioning ? { duration: 0.4 } : { ...pageEntrance, delay: 0.4 }}
                            >
                                {!isCompactLayout && (
                                    <div className="issue-mark reveal s1" style={S.mono}>
                                        Issue No. 001
                                    </div>
                                )}

                                <div className="left-top-space" />

                                <h1 className="hero-headline reveal s2" style={S.serif}>
                                    You know what you{isCompactLayout ? ' ' : <br />}want out of life.
                                </h1>

                                <p className="hero-sub reveal s3" style={S.serif}>
                                    The hard part is prioritizing it{isCompactLayout ? ' ' : <br />}day after day.
                                </p>

                                <div className="left-mid-space" />

                                <div className="arc">
                                    <div className="arc-line arc-1 reveal s4" style={S.serif}>
                                        You just need to focus.
                                    </div>
                                    <div className="arc-line arc-2 reveal s5" style={S.serif}>
                                        You just need to see.
                                    </div>
                                    <div className="arc-3 reveal s6" style={S.serif}>
                                        You just need <span className="sage">zien.</span>
                                    </div>
                                </div>

                                <div className="left-bottom-space" />

                                <div className="cta-block reveal s7">
                                    <motion.button
                                        type="button"
                                        className="btn-cta"
                                        disabled={isTransitioning}
                                        style={{ ...S.sans, cursor: isTransitioning ? 'default' : 'pointer' }}
                                        whileHover={{ backgroundColor: SAGE_HOVER }}
                                        whileTap={{ scale: 0.97 }}
                                        transition={{ duration: 0.2 }}
                                        onClick={handleTryZien}
                                    >
                                        Try Zien
                                    </motion.button>

                                    <p className="cta-sub" style={S.sans}>
                                        Not your first time?{' '}
                                        <button
                                            type="button"
                                            className="sign-in-link"
                                            disabled={isTransitioning}
                                            style={{ ...S.sans, cursor: isTransitioning ? 'default' : 'pointer' }}
                                            onClick={() => navigateWithTransition('/signin')}
                                        >
                                            Sign in
                                        </button>
                                    </p>
                                </div>
                            </motion.div>

                            <motion.div
                                className="page-right"
                                initial={{ opacity: 0, y: 10 }}
                                animate={isTransitioning ? { opacity: 0, y: 0 } : { opacity: 1, y: 0 }}
                                transition={isTransitioning ? { duration: 0.4 } : { ...pageEntrance, delay: 0.6 }}
                            >
                                {!isCompactLayout && (
                                    <div className="right-header reveal s7">
                                        <div className="right-header-lockup">
                                            <ZienLogo size={28} style={{ color: 'var(--color-cream)', flexShrink: 0 }} />
                                            <div className="right-header-meta">
                                                <span className="right-header-name" style={S.sans}>zien</span>
                                                <span className="right-header-sub" style={S.mono}>
                                                    daily clarity,<br />one call away
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {isCompactLayout && (
                                    <div className="mobile-divider">
                                        <span className="mobile-divider-text" style={S.mono}>Issue No. 001</span>
                                    </div>
                                )}

                                <div className="editorial-shell">
                                    {!isCompactLayout && <div className="editorial-fade editorial-fade-top" />}

                                    <div className="editorial-scroll">
                                        <div className="editorial">
                                            <p className="narrative-lede reveal s7" style={S.serif}>
                                                Your life is a collection of narratives. Some are your own, and some own you.
                                            </p>
                                            <p className="narrative-body reveal s8" style={S.sans}>
                                                The difference is whether they're built on what happened or on the story you told yourself about it.
                                            </p>
                                            <p className="narrative-body reveal s8" style={S.sans}>
                                                Once a day, Zien calls and asks you to set the story aside and walk through your day. What you did. What you wanted.
                                            </p>
                                            <p className="narrative-body reveal s8" style={S.sans}>
                                                By the time you hang up, tomorrow is clearer.
                                            </p>
                                            <p className="narrative-close reveal s9" style={S.serif}>
                                                Instead of your narratives dictating your actions, your actions author your narratives and your life.
                                            </p>
                                        </div>
                                    </div>

                                    {!isCompactLayout && <div className="editorial-fade editorial-fade-bottom" />}
                                </div>

                                {isCompactLayout && (
                                    <div className="bottom-cta reveal s10">
                                        <motion.button
                                            type="button"
                                            className="btn-cta"
                                            disabled={isTransitioning}
                                            style={{ ...S.sans, cursor: isTransitioning ? 'default' : 'pointer' }}
                                            whileHover={{ backgroundColor: SAGE_HOVER }}
                                            whileTap={{ scale: 0.97 }}
                                            transition={{ duration: 0.2 }}
                                            onClick={handleTryZien}
                                        >
                                            Try Zien
                                        </motion.button>
                                    </div>
                                )}
                            </motion.div>
                        </div>
                    </motion.main>
                </div>
            </motion.div>
        </AuthGuard>
    );
}
