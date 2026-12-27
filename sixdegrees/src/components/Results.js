import React, { useEffect, useState } from 'react';
import { listNames } from '../lib/items';
import { describeResults, firstSteps } from '../lib/paths';
import Chips from './Chips';
import { Pin, Route, pathKey } from './Route';
import StepsHelp from './StepsHelp';

function Results({ paths, search, loading, onLeaveOut }) {
	const [filter, setFilter] = useState('');
	useEffect(() => setFilter(''), [paths]);

	const { from, to, out } = search;
	const toGenre = to[0].kind === 'genre';
	const pinStart = from.length === 1;
	const pinEnd = to.length === 1 && !toGenre;
	const { headline, summary, countsSteps } = describeResults(paths, search);
	const steps = firstSteps(paths);
	const shown = filter ? paths.filter((path) => path[1].key === filter) : paths;

	return (
		<section className={`results${loading ? ' stale' : ''}`} aria-busy={loading}>
			<div className="headline">
				<h1 className="h1">{headline}</h1>
				{countsSteps && <StepsHelp />}
			</div>
			<p className="summary">{summary}</p>
			{out.length > 0 && <p className="phone without">Leaving out {listNames(out)}</p>}
			{steps.length > 1 && !toGenre && (
				<Chips
					label="Filter paths by first step"
					total={paths.length}
					steps={steps}
					picked={filter}
					onPick={setFilter}
				/>
			)}
			{paths.length > 0 && (
				<div
					className={`board${toGenre ? ' loose' : ''}${pinStart && pinEnd ? ' between' : ''}`}
				>
					{pinStart && <Pin item={from[0]} />}
					{pinEnd && <Pin item={to[0]} end />}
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
				</div>
			)}
		</section>
	);
}

export default Results;
