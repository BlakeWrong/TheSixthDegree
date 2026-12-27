import React, { useState } from 'react';

const FEW = 12;

/** Narrows a list of paths to the ones that go through a given first stop. */
function Chips({ label, total, steps, picked, onPick }) {
	const [showAll, setShowAll] = useState(false);
	// No point hiding just one or two behind a button.
	const few = !showAll && steps.length > FEW + 2;
	const shown = few ? steps.slice(0, FEW) : steps;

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
			{few && (
				<button type="button" className="chip" onClick={() => setShowAll(true)}>
					{steps.length - FEW} more
				</button>
			)}
		</div>
	);
}

export default Chips;
