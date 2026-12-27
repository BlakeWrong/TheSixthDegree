import React from 'react';

/** Narrows a list of paths to the ones that go through a given first stop. */
function Chips({ label, total, steps, picked, onPick }) {
	return (
		<div role="group" aria-label={label} className="chips">
			{[{ key: '', name: 'All', count: total }, ...steps].map(({ key, name, count }) => (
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
		</div>
	);
}

export default Chips;
