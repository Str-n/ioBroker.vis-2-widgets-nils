import { useSyncExternalStore } from 'react';
import { isSmartHomeThemeId, type SmartHomeThemeId } from './presets';

export const THEME_STORAGE_KEY = 'vis-2-widgets-nils-fork.theme';
const CHANGE_EVENT = 'nils-smarthome-theme-change';
const ATTRIBUTE = 'data-sh-theme';

let preferredTheme: SmartHomeThemeId = 'ocean';
let christmasSeason = false;
let dayTimer: number | undefined;

function readStoredTheme(): SmartHomeThemeId {
    try {
        const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
        return isSmartHomeThemeId(stored) ? stored : 'ocean';
    } catch {
        // Private/locked-down browsers can still change themes for this page.
        return 'ocean';
    }
}

export function getSelectedTheme(): SmartHomeThemeId {
    const value = typeof document !== 'undefined' ? document.documentElement.getAttribute(ATTRIBUTE) : null;
    return isSmartHomeThemeId(value) ? value : 'ocean';
}

function applyTheme(now = new Date()): void {
    const wasChristmasSeason = christmasSeason;
    christmasSeason = now.getMonth() === 11;
    const id = christmasSeason ? 'christmas' : preferredTheme;
    const root = document.documentElement;
    if (root.getAttribute(ATTRIBUTE) !== id || wasChristmasSeason !== christmasSeason) {
        root.setAttribute(ATTRIBUTE, id);
        window.dispatchEvent(new Event(CHANGE_EVENT));
    }
}

function scheduleDayCheck(): void {
    const now = new Date();
    applyTheme(now);
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    window.clearTimeout(dayTimer);
    dayTimer = window.setTimeout(scheduleDayCheck, midnight.getTime() - now.getTime());
}

export function selectSmartHomeTheme(id: SmartHomeThemeId): void {
    if (!isSmartHomeThemeId(id)) {
        return;
    }
    try {
        window.localStorage.setItem(THEME_STORAGE_KEY, id);
    } catch {
        // Keep the selector functional when persistent storage is unavailable.
    }
    preferredTheme = id;
    applyTheme();
}

const listeners = new Set<() => void>();
const notify = (): void => listeners.forEach(listener => listener());
const onStorage = (event: StorageEvent): void => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
        preferredTheme = readStoredTheme();
        applyTheme();
    }
};

// Restore before the first widget paints. Keep the date and preference current
// across view navigation, including views without a mounted theme selector.
if (typeof document !== 'undefined') {
    preferredTheme = readStoredTheme();
    scheduleDayCheck();
    window.addEventListener('focus', scheduleDayCheck);
    document.addEventListener('visibilitychange', scheduleDayCheck);
    window.addEventListener('storage', onStorage);
}

function subscribe(listener: () => void): () => void {
    if (!listeners.size) {
        window.addEventListener(CHANGE_EVENT, notify);
    }
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
        if (!listeners.size) {
            window.removeEventListener(CHANGE_EVENT, notify);
        }
    };
}

export function useSelectedTheme(): SmartHomeThemeId {
    return useSyncExternalStore(subscribe, getSelectedTheme, () => 'ocean');
}

export function useChristmasSeason(): boolean {
    return useSyncExternalStore(
        subscribe,
        () => christmasSeason,
        () => false,
    );
}
