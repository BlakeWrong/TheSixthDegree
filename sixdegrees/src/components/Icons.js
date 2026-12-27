import React from 'react';

const stroke = { fill: 'none', stroke: 'currentColor', 'aria-hidden': true };

export const Logo = () => (
	<svg width="42" height="16" viewBox="0 0 42 16" aria-hidden="true" className="logo">
		<path d="M8 8h26" />
		<circle cx="6" cy="8" r="6" className="end" />
		<circle cx="21" cy="8" r="4" className="middle" />
		<circle cx="36" cy="8" r="6" className="end" />
	</svg>
);

export const ThemeIcon = () => (
	<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
		<circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
		<path d="M10 2.5a7.5 7.5 0 0 1 0 15z" fill="currentColor" />
	</svg>
);

export const CloseIcon = () => (
	<svg width="12" height="12" viewBox="0 0 12 12" strokeWidth="1.8" {...stroke}>
		<path d="M1 1l10 10M11 1L1 11" />
	</svg>
);

export const Arrow = () => (
	<svg width="70" height="10" viewBox="0 0 70 10" strokeWidth="1.8" {...stroke}>
		<path d="M0 5h68M63 1l5 4-5 4" />
	</svg>
);

export const ShortArrow = () => (
	<svg width="16" height="10" viewBox="2 0 18 10" strokeWidth="1.8" {...stroke}>
		<path d="M0 5h18M13 1l5 4-5 4" />
	</svg>
);

export const DashedLine = () => (
	<svg
		className="exdash"
		viewBox="0 0 88 10"
		preserveAspectRatio="none"
		strokeWidth="2"
		{...stroke}
	>
		<path d="M0 5h88" vectorEffect="non-scaling-stroke" strokeDasharray="2 5" />
	</svg>
);

export const Chevron = () => (
	<svg className="chev" width="16" height="10" viewBox="0 0 16 10" strokeWidth="2" {...stroke}>
		<path d="M1 1l7 7 7-7" />
	</svg>
);
