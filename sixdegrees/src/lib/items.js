// An item is anything you can search for: { key, kind, id, name, sub, img }.
// Movie and person ids overlap on TMDB, so compare items by key, never by id.

const TINTS = ['#2b4a78', '#5a3f74', '#2f5f5a', '#7a4632', '#4a5568', '#6b3a52'];

const makeGenre = (name) => ({
	key: `genre-${name}`,
	kind: 'genre',
	id: name,
	name,
	sub: 'Genre',
	img: null,
});

// TMDB's fixed list of movie genres.
export const GENRES = [
	'Action',
	'Adventure',
	'Animation',
	'Comedy',
	'Crime',
	'Documentary',
	'Drama',
	'Family',
	'Fantasy',
	'History',
	'Horror',
	'Music',
	'Mystery',
	'Romance',
	'Science Fiction',
	'TV Movie',
	'Thriller',
	'War',
	'Western',
].map(makeGenre);

// Neo4j integers arrive as { low, high }.
const toNumber = (value) => (value && typeof value === 'object' ? value.low : value);

export function fromApiNode(node) {
	const id = toNumber(node.id);
	return node.type === 'Movie'
		? {
				key: `movie-${id}`,
				kind: 'movie',
				id,
				name: node.title,
				sub: node.year && node.year !== 'Unknown' ? String(node.year) : '',
				img: node.poster_url || null,
		  }
		: {
				key: `person-${id}`,
				kind: 'person',
				id,
				name: node.name,
				sub: '',
				img: node.profile_url || null,
		  };
}

export const idsOf = (items) => items.map((item) => item.id).join(',');

/** "A", "A and B" or "A, B and C" */
export function listNames(items, joiner = 'and') {
	const names = items.map((item) => item.name);
	if (names.length < 2) return names.join('');
	return `${names.slice(0, -1).join(', ')} ${joiner} ${names[names.length - 1]}`;
}

/** A last name for people; movies keep their full title. */
export const shortName = ({ kind, name }) =>
	(kind === 'person' && name.split(' ').slice(1).join(' ')) || name;

/** One end of a search holds several movies or people. */
export const isMulti = ({ from, to }) =>
	to[0]?.kind !== 'genre' && from.length + to.length > 2;

export const describe = (item) => (item.kind === 'person' ? 'Person' : item.sub);

/** The database holds bare paths for posters and full URLs for people. */
export function imageUrl(img, width) {
	const file = img.slice(img.lastIndexOf('/'));
	return `https://image.tmdb.org/t/p/w${width}${file}`;
}

export const tmdbUrl = (item) => `https://www.themoviedb.org/${item.kind}/${item.id}`;

export function initials(item) {
	if (item.kind === 'genre') return item.name.slice(0, 2);
	return item.name
		.replace(/^The /, '')
		.split(/[ :]+/)
		.filter(Boolean)
		.map((word) => Array.from(word)[0])
		.join('')
		.slice(0, 2)
		.toUpperCase();
}

export function tint(item) {
	let sum = 0;
	for (const char of item.key) sum += char.charCodeAt(0);
	return TINTS[sum % TINTS.length];
}

const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Splits a name around the part that matches the query, ignoring accents. */
export function highlight(name, query) {
	const chars = Array.from(name.normalize('NFC'));
	const wanted = plain(query.trim());
	const start = wanted ? chars.map((c) => plain(c)[0] || ' ').join('').indexOf(wanted) : -1;
	if (start < 0) return [name, '', ''];
	const end = start + wanted.length;
	return [
		chars.slice(0, start).join(''),
		chars.slice(start, end).join(''),
		chars.slice(end).join(''),
	];
}

/** How well a name fits: 0 and 1 start a word with the query, 2 is mid-word. */
function matchRank({ name }, wanted) {
	const text = plain(name);
	if (text.startsWith(wanted)) return 0;
	if (text.includes(` ${wanted}`)) return 1;
	return text.includes(wanted) ? 2 : 3;
}

/** Names where the query starts a word come first, then the API's own order. */
export function bestMatchesFirst(items, query) {
	const wanted = plain(query.trim());
	return [...items].sort((a, b) => matchRank(a, wanted) - matchRank(b, wanted));
}

/**
 * Enter picks the very first suggestion, so the group whose top one fits best
 * leads: a full name, then the start of a word. Ties keep the usual order.
 */
export function bestGroupsFirst(groups, query) {
	const wanted = plain(query.trim());
	const rank = ({ items: [top] }) => {
		if (!top) return 4;
		return plain(top.name) === wanted ? 0 : Math.max(1, matchRank(top, wanted));
	};
	return [...groups].sort((a, b) => rank(a) - rank(b));
}
