import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { MAX_PATHS } from '../lib/api';
import { listNames } from '../lib/items';
import { compareTargets } from '../lib/multi';
import { countSteps, countStops, goesThrough, sentence } from '../lib/paths';
import Art from './Art';
import Chips from './Chips';
import { Pin, Route, pathKey } from './Route';
import StepsHelp from './StepsHelp';

const PAGE = 10;
const PHONE_ROWS = 3; // later rows are hidden on phones until you pick the target

/** One arrow per step, all to the same scale, so longer means further away. */
function Distance({ steps, farthest }) {
	const width = Math.min(150, Math.floor(640 / farthest));
	const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2 };

	if (!steps) {
		const gap = width * farthest;
		return (
			<span className="far" aria-hidden="true">
				<svg className="desk" width={gap} height="12" strokeDasharray="3 8" {...line}>
					<path d={`M3 6h${gap - 6}`} />
				</svg>
			</span>
		);
	}
	return (
		<span className="far" aria-hidden="true">
			{Array.from({ length: steps }, (_, i) => (
				<React.Fragment key={i}>
					<svg className="desk" width={width} height="12" {...line}>
						<path d={`M3 6h${width - 8}M${width - 11} 1l6 5-6 5`} />
					</svg>
					<svg className="phone" width="11" height="12" viewBox="0 0 11 12" {...line}>
						<path d="M2 1l6 5-6 5" />
					</svg>
				</React.Fragment>
			))}
		</span>
	);
}

function Chart({ hub, targets, farthest, reversed, only, onPick }) {
	return (
		<div className={`chart${reversed ? ' rev' : ''}`}>
			<div className="desk hub">
				<Art item={hub} className="hubart" width={154} />
				<span>{hub.name}</span>
			</div>
			<div role="group" aria-label="Show one at a time" className="goals">
				{targets.map(({ item, steps, isBest, status }) => (
					<button
						key={item.key}
						type="button"
						className={`goal${isBest ? ' best' : ''}${steps ? '' : ' unlinked'}`}
						aria-pressed={only === item.key}
						onClick={() => onPick(only === item.key ? '' : item.key)}
					>
						<Distance steps={steps} farthest={farthest} />
						<Art item={item} className={`goalart${steps ? '' : ' lost'}`} width={92} />
						<span className="goaltext">
							<span className="goalname">{item.name}</span>
							<span className="goalstatus">{status}</span>
						</span>
					</button>
				))}
			</div>
		</div>
	);
}

function NoPath({ item, hub, reversed, out, onRestore, onRemove }) {
	const [start, end] = reversed ? [item, hub] : [hub, item];
	const why = out.length ? ` while you’re leaving out ${listNames(out)}` : '';
	return (
		<div className="nopath">
			<p className="nopathtitle">No path found</p>
			<p>{sentence(`Nothing here links ${start.name} to ${end.name}${why}`)}</p>
			<div className="nopathactions">
				{out.length > 0 && (
					<button type="button" className="pill quiet" onClick={onRestore}>
						Add {out.length === 1 ? out[0].name : 'everything'} back
					</button>
				)}
				<button type="button" className="pill quiet" onClick={() => onRemove(item)}>
					Remove {item.name}
				</button>
			</div>
		</div>
	);
}

/** One target and its paths: a few of them, or all with filters when it's picked. */
function Group({ target, hub, reversed, rows, picked, showAll, onPick, onLeaveOut, ...rest }) {
	const { item, paths, steps, isBest } = target;
	const [filter, setFilter] = useState('');
	const [shownCount, setShownCount] = useState(rows);
	useEffect(() => {
		setFilter('');
		setShownCount(rows);
	}, [paths, rows]);

	const stops = countStops(paths);
	const pool = filter ? paths.filter((path) => goesThrough(path, filter)) : paths;
	const shown = pool.slice(0, shownCount);
	const hidden = pool.length > shown.length;
	const hiddenOnPhones = !picked && shown.length > PHONE_ROWS;
	const pin = <Pin item={item} end={!reversed} lost={!steps} />;

	return (
		<section className="group" aria-label={item.name}>
			{reversed && pin}
			<div className="groupmain">
				<div className="ghead">
					<h2>{item.name}</h2>
					{steps > 0 && (
						<span className={`gsteps${isBest ? ' best' : ''}`}>
							{countSteps(steps)} apart
							<StepsHelp />
						</span>
					)}
					{picked && (
						<button type="button" className="pill quiet showall" onClick={() => onPick('')}>
							{showAll}
						</button>
					)}
				</div>
				{picked && paths.length > 1 && stops.length > 1 && (
					<Chips
						label="Filter paths by movie or person"
						total={paths.length < MAX_PATHS ? paths.length : `${MAX_PATHS}+`}
						stops={stops}
						picked={filter}
						onPick={(key) => {
							setFilter(key);
							setShownCount(rows);
						}}
					/>
				)}
				{!steps && <NoPath item={item} hub={hub} reversed={reversed} {...rest} />}
				{steps > 0 && (
					<div className={`routes${picked ? '' : ' preview'}`} role="list">
						{shown.map((path) => (
							<Route
								key={pathKey(path)}
								path={path}
								pinStart
								pinEnd
								spellOut
								onLeaveOut={onLeaveOut}
							/>
						))}
					</div>
				)}
				{picked && hidden && (
					<button
						type="button"
						className="pill quiet more"
						onClick={() => setShownCount(shownCount + PAGE)}
					>
						Show more paths
					</button>
				)}
				{!picked && (hidden || hiddenOnPhones) && (
					<button
						type="button"
						className={`pill quiet more${hidden ? '' : ' phoneonly'}`}
						onClick={() => onPick(item.key)}
					>
						See more paths {reversed ? 'from' : 'to'} {item.name}
					</button>
				)}
			</div>
			{!reversed && pin}
		</section>
	);
}

/** Results when one end holds several: how they compare, then paths for each. */
function MultiResults({ sets, search, loading, only, onOnly, onLeaveOut, onRestore, onRemove }) {
	const board = useRef(null);
	const picked = sets.find(({ item }) => item.key === only)?.item;
	const { hub, reversed, targets, many, farthest, headline, summary } = compareTargets(
		sets,
		search,
		picked
	);
	const rows = targets.length > 3 ? 2 : 5;

	// From a section further down, bring the picked target's paths into view.
	const pick = (key) => {
		flushSync(() => onOnly(key));
		if (board.current.getBoundingClientRect().top < 0) board.current.scrollIntoView();
	};

	return (
		<section className={`results multi${loading ? ' stale' : ''}`} aria-busy={loading}>
			<h1 className="h1">{headline}</h1>
			<p className="summary">{summary}</p>
			{search.out.length > 0 && (
				<p className="phone without">Leaving out {listNames(search.out)}</p>
			)}
			<Chart
				hub={hub}
				targets={targets}
				farthest={farthest}
				reversed={reversed}
				only={picked ? only : ''}
				onPick={onOnly}
			/>
			<div className="board between" ref={board}>
				<Pin item={hub} end={reversed} />
				<div className="groups">
					{targets
						.filter(({ item }) => !picked || item.key === only)
						.map((target) => (
							<Group
								key={target.item.key}
								target={target}
								hub={hub}
								reversed={reversed}
								rows={picked ? PAGE : rows}
								picked={Boolean(picked)}
								showAll={`Show all ${many}`}
								out={search.out}
								onPick={pick}
								onLeaveOut={onLeaveOut}
								onRestore={onRestore}
								onRemove={onRemove}
							/>
						))}
				</div>
			</div>
		</section>
	);
}

export default MultiResults;
