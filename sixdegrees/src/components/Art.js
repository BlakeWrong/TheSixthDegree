import React, { useEffect, useState } from 'react';
import { imageUrl, initials, tint } from '../lib/items';

/** A poster or photo, or tinted initials when there isn't one. Purely decorative. */
function Art({ item, className, width = 154, label }) {
	const [failed, setFailed] = useState(false);
	useEffect(() => setFailed(false), [item.img]);

	if (item.img && !failed) {
		return (
			<img
				className={`art ${className}`}
				src={imageUrl(item.img, width)}
				alt=""
				onError={() => setFailed(true)}
			/>
		);
	}
	return (
		<span className={`art ${className}`} aria-hidden="true" style={{ background: tint(item) }}>
			{label || initials(item)}
		</span>
	);
}

export default Art;
