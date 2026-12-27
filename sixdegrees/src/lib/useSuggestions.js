import { useEffect, useState } from 'react';
import { searchItems } from './api';

const DELAY_MS = 200;
const EMPTY = { groups: [], options: [], query: '', failed: false };

/**
 * Looks up suggestions as you type. `done` turns true once the results on
 * hand belong to the current query, so "nothing matches" never flashes early.
 */
export default function useSuggestions(query, kinds, skip) {
	const [found, setFound] = useState(EMPTY);
	const wanted = query.trim();
	const kindList = kinds.join(',');

	useEffect(() => {
		if (!wanted) {
			setFound(EMPTY);
			return undefined;
		}
		const controller = new AbortController();
		const timer = setTimeout(async () => {
			try {
				const groups = await searchItems(wanted, kindList.split(','), controller.signal);
				setFound({ groups, query: wanted, kindList, failed: false });
			} catch (error) {
				if (error.name === 'AbortError') return;
				console.error('Search failed:', error);
				setFound({ groups: [], query: wanted, kindList, failed: true });
			}
		}, DELAY_MS);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	}, [wanted, kindList]);

	const groups = !wanted
		? []
		: found.groups
				.filter(({ kind }) => kinds.includes(kind))
				.map(({ kind, items, limit }) => ({
					kind,
					items: items
						.filter((item) => !skip.some((other) => other.key === item.key))
						.slice(0, limit),
				}))
				.filter(({ items }) => items.length);

	return {
		groups,
		options: groups.flatMap(({ items }) => items),
		done: found.query === wanted && found.kindList === kindList,
		failed: found.failed,
	};
}
