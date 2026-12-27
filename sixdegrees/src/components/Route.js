import React from 'react';
import { describe, tmdbUrl } from '../lib/items';
import { directCredit, hopLabel, noteFor } from '../lib/paths';
import Art from './Art';
import { Arrow } from './Icons';

const TmdbLink = ({ item, children, ...props }) => (
	<a href={tmdbUrl(item)} target="_blank" rel="noopener noreferrer" {...props}>
		{children}
	</a>
);

export const Pin = ({ item, end, lost }) => (
	<TmdbLink item={item} className={end ? 'pin end' : 'pin'}>
		<Art item={item} className={`pinart thumb${lost ? ' lost' : ''}`} width={342} />
		<span className="pinname">{item.name}</span>
		<span className="pinsub">{describe(item)}</span>
	</TmdbLink>
);

function Node({ item, note, onLeaveOut }) {
	return (
		<div className="node">
			<TmdbLink item={item} tabIndex={-1} aria-hidden="true" className="facelink">
				<Art item={item} className="thumb face" width={185} />
			</TmdbLink>
			<div className="txt">
				<TmdbLink item={item} className="nodename">
					{item.name}
				</TmdbLink>
				{item.sub && <span className="nodesub">{item.sub}</span>}
				{note && <span className="phone nodenote">{note}</span>}
				{onLeaveOut && (
					<button
						type="button"
						className="drop tap"
						onClick={() => onLeaveOut(item)}
						aria-label={`Leave out ${item.name}`}
					>
						Leave out
					</button>
				)}
			</div>
		</div>
	);
}

/**
 * One path. Ends that are pinned beside the list are not repeated in the row.
 * spellOut turns a one-step path, which has no stops to show, into a sentence.
 */
export function Route({ path, pinStart, pinEnd, toGenre, spellOut, onLeaveOut }) {
	const last = path.length - 1;
	const isPinned = (i) => (i === 0 && pinStart) || (i === last && pinEnd);
	// A genre search picks its own end movies, so those can be left out too.
	const canLeaveOut = (i) => i > 0 && (i < last || toGenre);
	const nodeCount = path.filter((_, i) => !isPinned(i)).length;

	if (spellOut && last === 1) {
		return (
			<div className="route" role="listitem">
				<p className="credit">{directCredit(path)}</p>
			</div>
		);
	}

	let size = '';
	if (nodeCount === 0) size = ' direct';
	else if (nodeCount === 1) size = ' few lone';
	else if (nodeCount === 2) size = ' few';
	else if (nodeCount > 3) size = ' long';

	return (
		<div className={`route${size}`} role="listitem">
			{path.map((item, i) => (
				<React.Fragment key={item.key}>
					{i > 0 && (
						<div className={isPinned(i - 1) || isPinned(i) ? 'hop outer' : 'hop'}>
							<span>{hopLabel(path[i - 1], item.role)}</span>
							<Arrow />
						</div>
					)}
					{!isPinned(i) && (
						<Node
							item={item}
							note={noteFor(path, i, pinStart, pinEnd)}
							onLeaveOut={canLeaveOut(i) ? onLeaveOut : null}
						/>
					)}
				</React.Fragment>
			))}
		</div>
	);
}

/** Tells apart paths with the same stops but different jobs. */
export const pathKey = (path) => path.map((item) => item.key + item.role).join();
