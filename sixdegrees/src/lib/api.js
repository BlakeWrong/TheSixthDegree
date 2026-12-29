import { GENRES, bestGroupsFirst, bestMatchesFirst, fromApiNode, idsOf } from './items';

async function getJson(url, params, signal) {
	const query = new URLSearchParams(
		Object.entries(params).filter(([, value]) => value !== '' && value != null)
	);
	const response = await fetch(`${url}?${query}`, { signal });
	if (!response.ok) throw new Error(`Request failed (${response.status})`);
	return response.json();
}

const searchers = {
	movie: async (query, signal) =>
		(await getJson('/api/movies/search', { query }, signal)).map((movie) =>
			fromApiNode({ ...movie, type: 'Movie' })
		),
	person: async (query, signal) =>
		(await getJson('/api/persons/search', { query }, signal)).map((person) =>
			fromApiNode({ ...person, type: 'Person' })
		),
	genre: async (query) =>
		GENRES.filter((genre) => genre.name.toLowerCase().includes(query.toLowerCase())),
};

/** Suggestions grouped by kind, best match first, else in the order given. */
export async function searchItems(query, kinds, signal) {
	const lists = await Promise.all(kinds.map((kind) => searchers[kind](query, signal)));
	const limit = kinds.length > 1 ? 5 : 10;
	const groups = kinds.map((kind, i) => ({
		kind,
		items: bestMatchesFirst(lists[i], query),
		limit,
	}));
	return bestGroupsFirst(groups, query);
}

/** Shortest paths from any `from` item to any `to` item, always in that direction. */
export async function findPaths({ from, to, out }, signal, limit) {
	const leftOut = (kind) => idsOf(out.filter((item) => item.kind === kind));
	const start = from[0].kind;
	const end = to[0].kind;
	let url;
	let params;
	let reversed = false;

	if (end === 'genre') {
		url = `/api/movies/${start}-to-genre`;
		params = {
			startIds: idsOf(from),
			includeGenres: idsOf(to),
		};
	} else if (start !== end) {
		// The API only goes movie to person, so the other direction is flipped.
		reversed = start === 'person';
		url = '/api/movies/movie-to-person';
		params = {
			startIds: idsOf(reversed ? to : from),
			personIds: idsOf(reversed ? from : to),
		};
	} else {
		// Same kind at both ends: the API takes one start and many ends.
		reversed = from.length > 1;
		url = `/api/movies/${start}-to-${start}`;
		params = {
			startId: idsOf(reversed ? to : from),
			endIds: idsOf(reversed ? from : to),
		};
	}

	params.excludedPersons = leftOut('person');
	params.excludedMovies = leftOut('movie');
	params.excludeGenres = leftOut('genre');
	params.limit = limit;

	const results = await getJson(url, params, signal);
	return results.map(({ path_details, relationships }) => {
		const nodes = path_details.map(fromApiNode);
		const roles = relationships.map((relationship) => relationship.roles);
		if (reversed) {
			nodes.reverse();
			roles.reverse();
		}
		// roles are how a node connects to the one before it
		return nodes.map((node, i) => ({ ...node, roles: i ? roles[i - 1] : [] }));
	});
}

/** The most paths one search may ask for. */
export const MAX_PATHS = 200;

/**
 * With several items at one end, each gets its own search. In a shared one, the
 * closest would take all the places. Returns [{ item, paths }].
 */
export function findPathSets(search, signal) {
	const key = search.from.length > 1 ? 'from' : 'to';
	return Promise.all(
		search[key].map(async (item) => ({
			item,
			paths: await findPaths({ ...search, [key]: [item] }, signal, MAX_PATHS),
		}))
	);
}
