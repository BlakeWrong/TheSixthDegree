import React, { useId, useState } from 'react';

/** The "?" by the step count. Opens on hover, keyboard focus or tap. */
function StepsHelp() {
	const [open, setOpen] = useState(false);
	const id = useId();

	return (
		<span
			className="help"
			onPointerEnter={(event) => event.pointerType === 'mouse' && setOpen(true)}
			onPointerLeave={(event) => event.pointerType === 'mouse' && setOpen(false)}
		>
			<button
				type="button"
				className="helpbtn"
				aria-label="What counts as a step?"
				aria-describedby={open ? id : undefined}
				onFocus={(event) => event.target.matches(':focus-visible') && setOpen(true)}
				onBlur={() => setOpen(false)}
				onPointerUp={(event) => event.pointerType !== 'mouse' && setOpen(!open)}
				onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
			>
				<span aria-hidden="true">?</span>
			</button>
			{open && (
				<span role="tooltip" id={id} className="tip">
					Every arrow is one step, including the ones from your start and to your end. Movie →
					person → movie is 2 steps.
				</span>
			)}
		</span>
	);
}

export default StepsHelp;
