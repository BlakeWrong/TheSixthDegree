import React, { useState } from 'react';

const FEW = 12;
const MORE = 24;

/** Narrows a list of paths to the ones that go through a given movie or person. */
function Chips({ label, total, stops, picked, onPick }) {
	const [room, setRoom] = useState(FEW);
	// No point hiding just one or two behind a button.
	const shown = stops.length > room + 2 ? stops.slice(0, room) : stops;
	const hidden = stops.length - shown.length;

	return (
		<div role="group" aria-label={label} className="chips">
			{[{ key: '', name: 'All', count: total }, ...shown].map(({ key, name, count }) => (
				<button
					key={key}
					type="button"
					className="chip"
					aria-pressed={picked === key}
					onClick={() => onPick(key)}
				>
					{name} <span>{count}</span>
				</button>
			))}
			{hidden > 0 && (
				<button type="button" className="chip" onClick={() => setRoom(room + MORE)}>
					{hidden} more
				</button>
			)}
		</div>
	);
}

export default Chips;
