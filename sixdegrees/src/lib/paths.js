import { listNames, shortName } from './items';

// The API stops at this many paths, so there may be more.
const PATH_LIMIT = 15;

const ROLES = {
	Actor: { fromMovie: 'Featured', fromPerson: 'Acted in', verb: 'acted', credit: 'is in' },
	Director: { fromMovie: 'Directed by', fromPerson: 'Directed', verb: 'directed', credit: 'directed' },
	Writer: { fromMovie: 'Written by', fromPerson: 'Wrote', verb: 'wrote', credit: 'wrote' },
	Composer: { fromMovie: 'Composed by', fromPerson: 'Composed', verb: 'composed', credit: 'composed the music for' },
	Cinematographer: { fromMovie: 'Shot by', fromPerson: 'Shot', verb: 'shot', credit: 'shot' },
};

export function hopLabel(previous, role) {
	return ROLES[role]?.[previous.kind === 'movie' ? 'fromMovie' : 'fromPerson'] || role;
}

/** Phones have no room for arrow labels, so each node says how it connects. */
export function noteFor(path, i, pinStart, pinEnd) {
	const before = path[i].role;
	const after = path[i + 1]?.role;

	if (path[i].kind === 'person') {
		const did = (role) => ROLES[role]?.fromPerson || '';
		if (!before || !after) return did(before || after);
		return before === after
			? `${did(before)} both`
			: `${did(before)}, then ${did(after).toLowerCase()}`;
	}

	// Next to a person at either end, say what that person did here.
	const people = [];
	if (i === 1 && pinStart && path[0].kind === 'person') {
		people.push({ name: shortName(path[0]), verb: ROLES[before]?.verb });
	}
	if (i === path.length - 2 && pinEnd && path[i + 1].kind === 'person') {
		people.push({ name: shortName(path[i + 1]), verb: ROLES[after]?.verb });
	}
	if (people.length === 2 && people[0].verb === people[1].verb) {
		return `${people[0].name} and ${people[1].name} ${people[1].verb}`;
	}
	return people.map(({ name, verb }) => `${name} ${verb}`).join(', ');
}

/** The first people or movies along the way, with how many paths use each. */
export function firstSteps(paths) {
	const steps = new Map();
	paths.forEach(([, step]) => {
		const entry = steps.get(step.key) || { key: step.key, name: step.name, count: 0 };
		entry.count += 1;
		steps.set(step.key, entry);
	});
	return [...steps.values()];
}

/** Every arrow is one step, including the ones from and to the two ends. */
export const stepsIn = (path) => path.length - 1;
export const countSteps = (steps) => `${steps} ${steps === 1 ? 'step' : 'steps'}`;

/** Ends a sentence, unless a title like "mother!" already does. */
export const sentence = (text) => (/[.!?]$/.test(text) ? text : `${text}.`);

/** What a one-step path says: "Christopher Nolan directed Interstellar." */
export function directCredit([start, end]) {
	const [person, movie] = start.kind === 'person' ? [start, end] : [end, start];
	return sentence(`${person.name} ${ROLES[end.role]?.credit || 'worked on'} ${movie.name}`);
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
	if (to[0].kind === 'genre') {
		return {
			headline: `${listNames(to)} movies closest to ${listNames(from)}`,
			summary: `Nearest first. ${open}`,
		};
	}

	const mixed = paths.some((path) => path.length !== paths[0].length);
	let count = `${paths.length} equally short paths`;
	if (mixed) count = 'The shortest paths';
	else if (paths.length === 1) count = 'The only shortest path';
	else if (paths.length >= PATH_LIMIT) count = `${paths.length} of the shortest paths`;

	const ends = `from ${listNames(from)} to ${listNames(to)}`;
	return {
		headline: mixed ? `${paths.length} paths found` : `${countSteps(stepsIn(paths[0]))} apart`,
		countsSteps: !mixed,
		summary: `${count} ${sentence(ends)} ${open}`,
	};
}
