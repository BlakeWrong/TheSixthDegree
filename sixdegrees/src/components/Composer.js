import React, { useCallback, useRef } from 'react';
import Picker from './Picker';
import { CloseIcon } from './Icons';

const sameKind = (items, kinds) => (items.length ? [items[0].kind] : kinds);

function Composer({ search, folded, error, onChange, onSubmit, onClear }) {
	const { from, to, out } = search;
	const toGenre = to[0]?.kind === 'genre';
	const picked = [...from, ...to];

	const goRef = useRef(null);
	const focusGo = useCallback(() => goRef.current?.focus(), []);

	// Enter in an empty box goes to the end that's still missing, or searches.
	const enter = () => {
		const missing = [!from.length && 'sd-from', !to.length && 'sd-to'].filter(Boolean);
		const next = missing.length === 1 && document.getElementById(missing[0]);
		if (next && next !== document.activeElement) next.focus();
		else onSubmit();
	};

	const add = (key) => (item) => onChange({ [key]: [...search[key], item] });
	const remove = (key) => (item) =>
		onChange({ [key]: search[key].filter((other) => other.key !== item.key) });

	return (
		<section className={`composer${folded ? ' folded' : ''}`} aria-label="Search">
			<div className="compose">
				<Picker
					id="sd-from"
					label="From"
					sheetTitle="Start from"
					placeholder={from.length ? 'Add another' : 'Movie or person'}
					kinds={sameKind(from, ['movie', 'person'])}
					items={from}
					skip={picked}
					// Only one end can hold several, unless the other end is a genre.
					canAdd={!from.length || to.length < 2 || toGenre}
					onAdd={add('from')}
					onRemove={remove('from')}
					onEnter={enter}
					onFull={focusGo}
				/>
				<Picker
					id="sd-to"
					label="To"
					sheetTitle="Connect to"
					placeholder={to.length ? 'Add another' : 'Movie, person or genre'}
					kinds={sameKind(to, ['movie', 'person', 'genre'])}
					items={to}
					skip={picked}
					canAdd={!to.length || from.length < 2 || toGenre}
					onAdd={add('to')}
					onRemove={remove('to')}
					onEnter={enter}
					onFull={focusGo}
				/>
				<button ref={goRef} type="button" className="go" onClick={onSubmit}>
					Find paths
				</button>
			</div>
			<div className="outs">
				<span className="outslabel">Leave out</span>
				{out.map((item) => (
					<span key={item.key} className="outchip">
						{item.name}
						<button
							type="button"
							className="x"
							onClick={() => remove('out')(item)}
							aria-label={`Stop leaving out ${item.name}`}
						>
							<CloseIcon />
						</button>
					</span>
				))}
				<Picker
					compact
					id="sd-out"
					label="Add a person, movie or genre to leave out"
					sheetTitle="Leave out"
					placeholder="Person, movie or genre"
					kinds={['person', 'movie', 'genre']}
					skip={[...picked, ...out]}
					onAdd={add('out')}
					onEnter={enter}
				/>
				{out.length > 1 && (
					<button
						type="button"
						className="quiet clearouts"
						onClick={() => onChange({ out: [] })}
						aria-label="Clear everything left out"
					>
						Clear all
					</button>
				)}
				{picked.length + out.length > 0 && (
					<button type="button" className="quiet startover" onClick={onClear}>
						Start over
					</button>
				)}
			</div>
			{error && (
				<p role="alert" className="error">
					{error}
				</p>
			)}
		</section>
	);
}

export default Composer;
