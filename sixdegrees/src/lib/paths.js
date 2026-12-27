import { MAX_PATHS } from './api';
import { listNames, shortName } from './items';

// Listed in the order they read best: "Directed and wrote", "Directed by and featured".
const ROLES = {
	Director: { fromMovie: 'Directed by', fromPerson: 'Directed', verb: 'directed', credit: 'directed' },
	Writer: { fromMovie: 'Written by', fromPerson: 'Wrote', verb: 'wrote', credit: 'wrote' },
	Composer: { fromMovie: 'Composed by', fromPerson: 'Composed', verb: 'composed', credit: 'composed the music for' },
	Cinematographer: { fromMovie: 'Shot by', fromPerson: 'Shot', verb: 'shot', credit: 'shot' },
	Actor: { fromMovie: 'Featured', fromPerson: 'Acted in', verb: 'acted', credit: 'is in' },
};

const wordsFor = (roles, form) =>
	Object.keys(ROLES)
		.filter((role) => roles.includes(role))
		.map((role) => ROLES[role][form]);

/** "Directed, wrote and acted in" */
function joinWords(words) {
	const [first = '', ...rest] = words;
	const all = [first, ...rest.map((word) => word.toLowerCase())];
	if (all.length < 2) return first;
	return `${all.slice(0, -1).join(', ')} and ${all[all.length - 1]}`;
}

export function hopLabel(previous, roles) {
	const words = wordsFor(roles, previous.kind === 'movie' ? 'fromMovie' : 'fromPerson');
	// "Directed and written by", not "Directed by and written by"
	const tidy = words.map((word, i) =>
		words[i + 1]?.endsWith(' by') ? word.replace(/ by$/, '') : word
	);
	return joinWords(tidy.map((word) => word.replace(' ', '\u00a0')));
}

/** Phones have no room for arrow labels, so each node says how it connects. */
export function noteFor(path, i, pinStart, pinEnd) {
	const before = path[i].roles;
	const after = path[i + 1]?.roles || [];

	if (path[i].kind === 'person') {
		const [did, thenDid] = [before, after].map((roles) => joinWords(wordsFor(roles, 'fromPerson')));
		if (!did || !thenDid) return did || thenDid;
		return did === thenDid ? `${did} both` : `${did}, then ${thenDid.toLowerCase()}`;
	}

	// Next to a person at either end, say what that person did here.
	const people = [];
	if (i === 1 && pinStart && path[0].kind === 'person') {
		people.push({ name: shortName(path[0]), verb: joinWords(wordsFor(before, 'verb')) });
	}
	if (i === path.length - 2 && pinEnd && path[i + 1].kind === 'person') {
		people.push({ name: shortName(path[i + 1]), verb: joinWords(wordsFor(after, 'verb')) });
	}
	if (people.length === 2 && people[0].verb === people[1].verb) {
		return `${people[0].name} and ${people[1].name} ${people[1].verb}`;
	}
	return people.map(({ name, verb }) => `${name} ${verb}`).join(', ');
}

const stopsOn = (path) => path.slice(1, -1);

/** Everyone and everything between the two ends, with how many paths use each, most used first. */
export function countStops(paths) {
	const stops = new Map();
	paths.forEach((path) =>
		stopsOn(path).forEach(({ key, name }) => {
			const entry = stops.get(key) || { key, name, count: 0 };
			entry.count += 1;
			stops.set(key, entry);
		})
	);
	return [...stops.values()].sort((a, b) => b.count - a.count);
}

export const goesThrough = (path, key) => stopsOn(path).some((stop) => stop.key === key);

/** Every arrow is one step, including the ones from and to the two ends. */
export const stepsIn = (path) => path.length - 1;
export const countSteps = (steps) => `${steps} ${steps === 1 ? 'step' : 'steps'}`;

/** Ends a sentence, unless a title like "mother!" already does. */
export const sentence = (text) => (/[.!?]$/.test(text) ? text : `${text}.`);

/** What a one-step path says: "Christopher Nolan directed Interstellar." */
export function directCredit([start, end]) {
	const [person, movie] = start.kind === 'person' ? [start, end] : [end, start];
	return sentence(`${person.name} ${joinWords(wordsFor(end.roles, 'credit'))} ${movie.name}`);
}

export function describeResults(paths, { from, to, out }) {
	if (!paths.length) {
		return {
			headline: 'No path found',
			summary: out.length
				? `Nothing links them once you leave out ${listNames(out)}. Add something back to see more.`
				: 'Nothing in the database links these yet.',
		};
	}

	const open = 'Select any poster or name to open it on TMDB.';
	const mixed = paths.some((path) => path.length !== paths[0].length);
	let count = `${paths.length} equally short paths`;
	if (mixed) count = 'The shortest paths';
	else if (paths.length === 1) count = 'The only shortest path';
	else if (paths.length >= MAX_PATHS) count = `${paths.length} of the shortest paths`;

	if (to[0].kind === 'genre') {
		const length = `${countSteps(stepsIn(paths[0]))} ${paths.length === 1 ? 'long' : 'each'}`;
		return {
			headline: `${listNames(to)} movies closest to ${listNames(from)}`,
			summary: `${count}, ${length}. ${open}`,
		};
	}

	const ends = `from ${listNames(from)} to ${listNames(to)}`;
	return {
		headline: mixed ? `${paths.length} paths found` : `${countSteps(stepsIn(paths[0]))} apart`,
		countsSteps: !mixed,
		summary: `${count} ${sentence(ends)} ${open}`,
	};
}
