import React, { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { MAX_PATHS, findPaths, findPathSets } from '../lib/api';
import { isMulti, shortName, tmdbUrl } from '../lib/items';
import Art from './Art';
import Composer from './Composer';
import Examples from './Examples';
import { ShortArrow } from './Icons';
import MultiResults from './MultiResults';
import Results from './Results';

const EMPTY = { from: [], to: [], out: [] };

/** Several items at one end: a stack of pictures, then their names or a count. */
function BarStack({ items }) {
	const tooMany = items.length > 3;
	const shown = items.slice(0, tooMany ? 2 : 3);
	const names = items.map(shortName).join(', ');
	const fits = items.length === 2 && names.length < 29;
	return (
		<span className="barend">
			<span className="barstack barimg">
				{shown.map((item) => (
					<Art key={item.key} item={item} className="barart" width={92} />
				))}
				{tooMany && <span className="art barart rest">+{items.length - 2}</span>}
			</span>
			<span className="barname">
				{fits ? names : `${items.length} ${items[0].kind === 'person' ? 'people' : 'movies'}`}
			</span>
		</span>
	);
}

function BarEnd({ item, name = item.name }) {
	return (
		<a
			className="barend"
			href={item.kind === 'genre' ? undefined : tmdbUrl(item)}
			target="_blank"
			rel="noopener noreferrer"
		>
			<Art item={item} className="barart barimg" width={92} />
			<span className="barname">{name}</span>
		</a>
	);
}

/** Phones fold the search box away behind this bar once there are results. */
function SummaryBar({ from, to, only, onEdit }) {
	const end = (items) => {
		const picked = items.length > 1 && items.find((item) => item.key === only);
		if (picked) return <BarEnd item={picked} name={shortName(picked)} />;
		if (items.length === 1) return <BarEnd item={items[0]} />;
		if (items[0].kind === 'genre') {
			return <BarEnd item={items[0]} name={`${items[0].name} + ${items.length - 1}`} />;
		}
		return <BarStack items={items} />;
	};
	return (
		<div className="bar">
			{end(from)}
			<ShortArrow />
			{end(to)}
			<button type="button" onClick={onEdit}>
				Edit
			</button>
		</div>
	);
}

function Finder() {
	const [search, setSearch] = useState(EMPTY);
	const [showing, setShowing] = useState(false); // results, rather than the home page
	const [editing, setEditing] = useState(false);
	const [attempt, setAttempt] = useState(0);
	// The last answer: { search, paths }, or { search, sets } with several at one end
	const [found, setFound] = useState(null);
	const [only, setOnly] = useState(''); // which of several is picked, by key
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');

	// Once results are up, any change to the search refreshes them.
	useEffect(() => {
		if (!showing) return undefined;
		const controller = new AbortController();
		setLoading(true);
		const lookUp = isMulti(search)
			? findPathSets(search, controller.signal).then((sets) => ({ sets, search }))
			: findPaths(search, controller.signal, MAX_PATHS).then((paths) => ({ paths, search }));
		lookUp
			.then((answer) => {
				setFound(answer);
				setLoading(false);
			})
			.catch((reason) => {
				if (reason.name === 'AbortError') return;
				console.error('Finding paths failed:', reason);
				setFound(null);
				setLoading(false);
				setEditing(true);
				setError('Something went wrong finding those paths. Try again in a moment.');
			});
		return () => controller.abort();
	}, [showing, search, attempt]);

	const change = (changes) => {
		const next = { ...search, ...changes };
		// Picking something as an end means you no longer want it left out.
		const picked = new Set([...next.from, ...next.to].map((item) => item.key));
		if (next.out.some((item) => picked.has(item.key))) {
			next.out = next.out.filter((item) => !picked.has(item.key));
		}
		setError('');
		if (!picked.has(only)) setOnly('');
		setSearch(next);
		if (!next.from.length || !next.to.length) goHome();
	};

	const goHome = () => {
		setShowing(false);
		setOnly('');
		setEditing(false);
		setFound(null);
		setLoading(false);
	};

	const start = (next) => {
		setError('');
		setSearch(next);
		setEditing(false);
		setOnly('');
		setShowing(true);
		setAttempt((count) => count + 1);
		window.scrollTo(0, 0);
	};

	const submit = () => {
		if (!search.from.length) setError('Choose a movie or person to start from.');
		else if (!search.to.length) setError('Choose a movie, person or genre to end on.');
		else start(search);
	};

	const clear = () => {
		setError('');
		setSearch(EMPTY);
		goHome();
	};

	// The search box opens at the top of the page, so go there once it's drawn.
	const edit = () => {
		flushSync(() => setEditing(true));
		window.scrollTo(0, 0);
	};

	const remove = (item) => {
		const without = (items) => items.filter((other) => other.key !== item.key);
		change({ from: without(search.from), to: without(search.to) });
	};

	const folded = showing && !editing;

	return (
		<>
			{!showing && (
				<div className="hero">
					<h1 className="h1">How are they connected?</h1>
					<p>
						Pick any two movies or people and see the shortest paths between them. Or pick a
						genre and find the closest movies in it.
					</p>
				</div>
			)}
			{folded && (
				<SummaryBar from={search.from} to={search.to} only={only} onEdit={edit} />
			)}
			<Composer
				search={search}
				folded={folded}
				error={error}
				onChange={change}
				onSubmit={submit}
				onClear={clear}
			/>
			{!showing && (
				<Examples onPick={(from, to) => start({ from: [from], to: [to], out: [] })} />
			)}
			{showing && found?.sets && (
				<MultiResults
					sets={found.sets}
					search={found.search}
					loading={loading}
					only={only}
					onOnly={setOnly}
					onLeaveOut={(item) => change({ out: [...search.out, item] })}
					onRestore={() => change({ out: [] })}
					onRemove={remove}
				/>
			)}
			{showing && found?.paths && (
				<Results
					paths={found.paths}
					search={found.search}
					loading={loading}
					onLeaveOut={(item) => change({ out: [...search.out, item] })}
				/>
			)}
			{showing && !found && loading && (
				<section className="results" role="status">
					<p className="h1 waiting">Finding paths…</p>
				</section>
			)}
		</>
	);
}

export default Finder;
