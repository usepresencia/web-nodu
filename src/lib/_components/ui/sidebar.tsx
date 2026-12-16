/**
 * Estrutura da barra lateral: recolhida em ícones no computador e gaveta no celular.
 *
 * @module sidebar
 * @author presencia.com.br
 */
'use client';

import { cn } from '@/lib/_utils/cn';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
    createContext,
    useContext,
    useEffect,
    useId,
    useRef,
    useState,
    type FocusEvent,
    type ReactNode,
} from 'react';

/** Tokens layout.sidebar-width e layout.sidebar-collapsed-width do Penpot. */
const SIDEBAR_WIDTH = 256;
const SIDEBAR_COLLAPSED_WIDTH = 72;
const COLLAPSE_DELAY_MS = 300;
const EASE = [0.4, 0, 0.2, 1] as const;

const SidebarContext = createContext<{ open: boolean }>({ open: true });

/** Se a barra mostra os rótulos (aberta no computador ou na gaveta). */
export function useSidebar() {
    return useContext(SidebarContext);
}

/** Barra do computador: recolhida em ícones, abre com o mouse, com o foco ou com um toque. */
function DesktopSidebar({ children }: { children: ReactNode }) {
    const [open, setOpen] = useState(false);
    const aside = useRef<HTMLElement>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);

    useEffect(() => {
        if (!open) return;
        const collapseOnTouchOutside = (event: PointerEvent) => {
            if (event.pointerType === 'mouse') return;
            if (!aside.current?.contains(event.target as Node)) setOpen(false);
        };
        document.addEventListener('pointerdown', collapseOnTouchOutside);
        return () => document.removeEventListener('pointerdown', collapseOnTouchOutside);
    }, [open]);

    const expand = () => {
        clearTimeout(timer.current);
        setOpen(true);
    };
    const collapseLater = () => {
        timer.current = setTimeout(() => setOpen(false), COLLAPSE_DELAY_MS);
    };
    const collapseIfFocusLeft = (event: FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) collapseLater();
    };

    return (
        <SidebarContext.Provider value={{ open }}>
            <motion.aside
                ref={aside}
                onPointerDown={event => event.pointerType !== 'mouse' && expand()}
                onMouseEnter={expand}
                onMouseLeave={collapseLater}
                onFocus={expand}
                onBlur={collapseIfFocusLeft}
                className="bg-sidebar text-sidebar-foreground hidden h-full shrink-0 overflow-hidden md:flex"
                initial={false}
                animate={{ width: open ? SIDEBAR_WIDTH : SIDEBAR_COLLAPSED_WIDTH }}
                transition={{ duration: 0.3, ease: EASE }}
            >
                <div className="flex h-full flex-col p-4" style={{ width: SIDEBAR_WIDTH }}>
                    {children}
                </div>
            </motion.aside>
        </SidebarContext.Provider>
    );
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Mantém o Tab dentro do contêiner, indo do último ao primeiro elemento e vice-versa. */
function trapFocus(event: KeyboardEvent, container: HTMLElement | null) {
    const items = container ? [...container.querySelectorAll<HTMLElement>(FOCUSABLE)] : [];
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const current = document.activeElement;
    if (event.shiftKey && (current === first || !container?.contains(current))) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && (current === last || !container?.contains(current))) {
        event.preventDefault();
        first.focus();
    }
}

/** Barra do celular com o botão de menu e a gaveta, que fecha ao navegar ou com Escape. */
function MobileSidebar({ children, mobileTitle }: { children: ReactNode; mobileTitle: string }) {
    const pathname = usePathname();
    const [openedAt, setOpenedAt] = useState<string | null>(null);
    const open = openedAt === pathname;
    const button = useRef<HTMLButtonElement>(null);
    const drawer = useRef<HTMLDivElement>(null);
    const closeButton = useRef<HTMLButtonElement>(null);
    const drawerId = useId();

    useEffect(() => {
        if (!open) return;
        closeButton.current?.focus();
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Tab') {
                trapFocus(event, drawer.current);
                return;
            }
            if (event.key !== 'Escape') return;
            setOpenedAt(null);
            button.current?.focus();
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [open]);

    return (
        <>
            <div className="bg-sidebar text-sidebar-foreground flex h-16 shrink-0 items-center gap-3 px-4 md:hidden">
                <button
                    ref={button}
                    type="button"
                    aria-label="Abrir menu"
                    aria-expanded={open}
                    aria-controls={drawerId}
                    onClick={() => setOpenedAt(pathname)}
                    className="hover:bg-sidebar-muted focus-visible:ring-ring rounded-md p-2 focus-visible:ring-2 focus-visible:outline-none"
                >
                    <Menu aria-hidden="true" className="size-5" strokeWidth={2} />
                </button>
                <Image src="/brand/nodu-simbolo.svg" alt="" width={34} height={28} />
                <span className="truncate text-base font-semibold">{mobileTitle}</span>
            </div>
            <AnimatePresence>
                {open && (
                    <>
                        <motion.div
                            key="overlay"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            aria-hidden="true"
                            onClick={() => setOpenedAt(null)}
                            className="bg-overlay fixed inset-0 z-40 md:hidden"
                        />
                        <motion.div
                            key="drawer"
                            ref={drawer}
                            id={drawerId}
                            role="dialog"
                            aria-modal="true"
                            aria-label="Menu"
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ duration: 0.3, ease: EASE }}
                            className="bg-sidebar text-sidebar-foreground fixed inset-y-0 left-0 z-50 flex flex-col p-4 md:hidden"
                            style={{ width: SIDEBAR_WIDTH }}
                            onClickCapture={event => {
                                if ((event.target as Element).closest('a')) setOpenedAt(null);
                            }}
                        >
                            <button
                                ref={closeButton}
                                type="button"
                                aria-label="Fechar menu"
                                onClick={() => {
                                    setOpenedAt(null);
                                    button.current?.focus();
                                }}
                                className={cn(
                                    'hover:bg-sidebar-muted focus-visible:ring-ring absolute top-4 right-4 rounded-md p-1',
                                    'focus-visible:ring-2 focus-visible:outline-none',
                                )}
                            >
                                <X aria-hidden="true" className="size-5" strokeWidth={2} />
                            </button>
                            <SidebarContext.Provider value={{ open: true }}>
                                {children}
                            </SidebarContext.Provider>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}

/** Mesmo conteúdo na barra do computador e na gaveta do celular; sem animação para quem pede movimento reduzido. */
export function SidebarBody({
    children,
    mobileTitle,
}: {
    children: ReactNode;
    mobileTitle: string;
}) {
    return (
        <MotionConfig reducedMotion="user">
            <DesktopSidebar>{children}</DesktopSidebar>
            <MobileSidebar mobileTitle={mobileTitle}>{children}</MobileSidebar>
        </MotionConfig>
    );
}
