import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'theme';

function initialTheme() {
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved === 'dark' || saved === 'light') return saved;
	} catch {
		// Storage can be blocked; fall back to the device setting.
	}
	return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function useTheme() {
	const [theme, setTheme] = useState(initialTheme);

	useEffect(() => {
		document.documentElement.dataset.theme = theme;
	}, [theme]);

	const toggle = useCallback(() => {
		setTheme((current) => {
			const next = current === 'dark' ? 'light' : 'dark';
			try {
				localStorage.setItem(STORAGE_KEY, next);
			} catch {
				// Not saved, but it still applies for this visit.
			}
			return next;
		});
	}, []);

	return [theme, toggle];
}
