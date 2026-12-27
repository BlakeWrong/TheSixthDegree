import React, { useEffect, useState } from 'react';
import { MAX_PATHS } from '../lib/api';
import { listNames } from '../lib/items';
import { countStops, describeResults, goesThrough } from '../lib/paths';
import Chips from './Chips';
import { Pin, Route, pathKey } from './Route';
import StepsHelp from './StepsHelp';

const PAGE = 15;

function Results({ paths, search, loading, onLeaveOut }) {
	const [filter, setFilter] = useState('');
	const [shownCount, setShownCount] = useState(PAGE);
	useEffect(() => {
		setFilter('');
		setShownCount(PAGE);
	}, [paths]);

	const { from, to, out } = search;
	const toGenre = to[0].kind === 'genre';
	const pinStart = from.length === 1;
	const pinEnd = to.length === 1 && !toGenre;
	const { headline, summary, countsSteps } = describeResults(paths, search);
	const stops = countStops(paths);
	const pool = filter ? paths.filter((path) => goesThrough(path, filter)) : paths;
	const shown = pool.slice(0, shownCount);

	return (
		<section className={`results${loading ? ' stale' : ''}`} aria-busy={loading}>
			<div className="headline">
				<h1 className="h1">{headline}</h1>
				{countsSteps && <StepsHelp />}
			</div>
			<p className="summary">{summary}</p>
			{out.length > 0 && <p className="phone without">Leaving out {listNames(out)}</p>}
			{paths.length > 1 && stops.length > 1 && !toGenre && (
				<Chips
					label="Filter paths by movie or person"
					total={paths.length < MAX_PATHS ? paths.length : `${MAX_PATHS}+`}
					stops={stops}
					picked={filter}
					onPick={(key) => {
						setFilter(key);
						setShownCount(PAGE);
					}}
				/>
			)}
			{paths.length > 0 && (
				<div
					className={`board${toGenre ? ' loose' : ''}${pinStart && pinEnd ? ' between' : ''}`}
				>
					{pinStart && <Pin item={from[0]} />}
					{pinEnd && <Pin item={to[0]} end />}
					<div className="groupmain">
						<div className="routes" role="list">
							{shown.map((path) => (
								<Route
									key={pathKey(path)}
									path={path}
									pinStart={pinStart}
									pinEnd={pinEnd}
									toGenre={toGenre}
									onLeaveOut={onLeaveOut}
								/>
							))}
						</div>
						{pool.length > shown.length && (
							<button
								type="button"
								className="pill quiet more"
								onClick={() => setShownCount(shownCount + PAGE)}
							>
								Show more paths
							</button>
						)}
					</div>
				</div>
			)}
		</section>
	);
}

export default Results;
