import React, { useEffect, useRef, useState } from 'react';
import useSuggestions from '../lib/useSuggestions';
import { describe, highlight } from '../lib/items';
import Art from './Art';
import { CloseIcon } from './Icons';

const HEADINGS = { movie: 'Movies', person: 'People', genre: 'Genres' };
const KIND_NAMES = { movie: 'Movie', person: 'Person', genre: 'Genre' };
const SINGLE_HINTS = { movie: 'a movie title', person: 'a name', genre: 'a genre' };

// Below this width an open picker fills the screen. Matches styles.css.
const isSheet = () => window.matchMedia('(max-width: 1100px)').matches;

function hintFor(kinds) {
	if (kinds.length === 1) return SINGLE_HINTS[kinds[0]];
	const names = kinds.map((kind) => KIND_NAMES[kind].toLowerCase());
	return `a ${names.slice(0, -1).join(', ')} or ${names[names.length - 1]}`;
}

/**
 * A search box with suggestions. `compact` is the small "Leave out" version;
 * the full one also shows what has been picked as removable tokens.
 */
function Picker({
	id,
	label,
	sheetTitle,
	placeholder,
	kinds,
	items = [],
	skip,
	canAdd = true,
	compact = false,
	onAdd,
	onRemove,
	onEnter, // Enter pressed with nothing typed
	onFull, // the last item that fits was just picked, so this box is gone
}) {
	const [query, setQuery] = useState('');
	const [open, setOpen] = useState(false);
	const [active, setActive] = useState(0);
	const inputRef = useRef(null);
	const listRef = useRef(null);
	const enters = useRef(0); // Enter presses still waiting on suggestions
	const justPicked = useRef(false);
	const moveOn = useRef(false);
	const { groups, options, done, failed } = useSuggestions(query, kinds, skip);

	const typed = query.trim();
	const showList = open && !!typed && (options.length > 0 || done);
	const listId = `${id}-list`;
	const optionId = (index) => `${id}-option-${index}`;

	useEffect(() => {
		if (!open || !isSheet()) return undefined;
		document.body.classList.add('locked');
		return () => document.body.classList.remove('locked');
	}, [open]);

	useEffect(() => {
		listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
	}, [active]);

	const close = () => {
		enters.current = 0;
		setOpen(false);
		setActive(0);
		if (isSheet()) {
			setQuery('');
			inputRef.current?.blur();
		}
	};

	const pick = (item) => {
		justPicked.current = document.activeElement === inputRef.current;
		onAdd(item);
		setQuery('');
		close();
	};

	// Typing fast and hitting Enter picks the top match as soon as it's in. A
	// second Enter in the meantime carries on as if it came after the pick.
	useEffect(() => {
		if (moveOn.current) {
			moveOn.current = false;
			onEnter();
		} else if (enters.current && done) {
			moveOn.current = enters.current > 1 && options.length > 0;
			enters.current = 0;
			if (options.length) pick(options[0]);
		}
	});

	useEffect(() => {
		if (!canAdd && justPicked.current) onFull?.();
		justPicked.current = false;
	}, [canAdd, items.length, onFull]);

	const handleEnter = () => {
		if (!typed) {
			close();
			onEnter();
		} else if (done || active > 0) {
			if (options[active]) pick(options[active]);
		} else {
			enters.current += 1; // what's listed is for earlier letters
		}
	};

	const handleKeyDown = (event) => {
		if (event.key === 'Escape') {
			close();
		} else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && options.length) {
			event.preventDefault();
			const move = event.key === 'ArrowDown' ? 1 : options.length - 1;
			setActive((active + move) % options.length);
		} else if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
			event.preventDefault();
			if (!event.repeat) handleEnter();
		}
	};

	const input = canAdd && (
		<input
			ref={inputRef}
			id={id}
			className={compact ? 'outin' : 'mainin'}
			role="combobox"
			aria-label={compact ? label : undefined}
			aria-expanded={showList}
			aria-controls={listId}
			aria-autocomplete="list"
			aria-activedescendant={showList && options[active] ? optionId(active) : undefined}
			autoComplete="off"
			value={query}
			placeholder={placeholder}
			onChange={(event) => {
				enters.current = 0;
				setQuery(event.target.value);
				setActive(0);
				setOpen(true);
			}}
			onFocus={() => setOpen(true)}
			// A sheet stays up when the phone keyboard is dismissed.
			onBlur={() => !isSheet() && setOpen(false)}
			onKeyDown={handleKeyDown}
		/>
	);

	const renderOption = (item) => {
		const index = options.indexOf(item);
		const [before, match, after] = highlight(item.name, query);
		return (
			<button
				key={item.key}
				type="button"
				id={optionId(index)}
				role="option"
				aria-selected={index === active}
				tabIndex={-1}
				className="opt"
				onMouseDown={(event) => event.preventDefault()} // keep focus in the input
				onClick={() => pick(item)}
			>
				{!compact && <Art item={item} className="optart" width={92} />}
				<span className="optname">
					{before}
					<b>{match}</b>
					{after}
				</span>
				<span className="optsub">
					{compact
						? [KIND_NAMES[item.kind], item.kind === 'movie' && item.sub].filter(Boolean).join(', ')
						: item.sub}
				</span>
			</button>
		);
	};

	return (
		<div className={`picker${compact ? ' compact' : ''}${open ? ' sheet' : ''}`}>
			<div className="sheettop">
				<span>{sheetTitle}</span>
				<button type="button" onClick={close}>
					Cancel
				</button>
			</div>
			<div className="field">
				{compact ? (
					input
				) : (
					<>
						<label htmlFor={id}>{label}</label>
						<div className="tokens">
							{items.map((item) => (
								<span key={item.key} className="token">
									<Art item={item} className="tokenart" width={92} />
									<span className="tokentext">
										<span className="tokenname">{item.name}</span>
										<span className="tokensub">{describe(item)}</span>
									</span>
									<button
										type="button"
										className="drop x"
										onClick={() => onRemove(item)}
										aria-label={`Remove ${item.name}`}
									>
										<CloseIcon />
									</button>
								</span>
							))}
							{input}
						</div>
					</>
				)}
			</div>
			{open && !typed && <p className="phone hint">Type {hintFor(kinds)} to see matches.</p>}
			{showList && (
				<div className="list" id={listId} role="listbox" aria-label={sheetTitle} ref={listRef}>
					{groups.map(({ kind, items: matches }) => (
						<div key={kind} role="group" aria-label={HEADINGS[kind]}>
							{!compact && <div className="listhead">{HEADINGS[kind]}</div>}
							{matches.map(renderOption)}
						</div>
					))}
					{!options.length && (
						<div className="none">
							{failed
								? 'Search isn’t working right now. Try again in a moment.'
								: `Nothing matches “${typed}”. Check the spelling or try fewer letters.`}
						</div>
					)}
				</div>
			)}
		</div>
	);
}

export default Picker;
