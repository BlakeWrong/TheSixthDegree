import { listNames } from './items';
import { countSteps, sentence, stepsIn } from './paths';

/** Alternates between first stops, so the top few paths aren't all through one. */
function spread(paths) {
	const byStop = new Map();
	paths.forEach((path) => {
		const { key } = path[1];
		byStop.set(key, [...(byStop.get(key) || []), path]);
	});
	const piles = [...byStop.values()];
	const mixed = [];
	for (let i = 0; mixed.length < paths.length; i++) {
		piles.forEach((pile) => pile[i] && mixed.push(pile[i]));
	}
	return mixed;
}

function headlineFor(sets, linked, near) {
	const [first, second] = near;
	if (!linked.length) return 'No paths found';
	if (linked.length === 1) return `Only ${first.item.name} connects`;
	if (near.length === linked.length) {
		if (linked.length < sets.length) return `${linked.length} of ${sets.length} connect`;
		return `${sets.length === 2 ? 'Both' : 'All'} ${countSteps(first.steps)} apart`;
	}
	if (near.length === 1) {
		return `${first.item.name} is ${sets.length === 2 ? 'closer' : 'closest'}`;
	}
	if (near.length === 2) return `${first.item.name} and ${second.item.name} are closest`;
	return `${near.length} tie for closest`;
}

function statusFor({ steps, isBest }, near, total) {
	if (!steps) return 'No path';
	if (!isBest) return countSteps(steps);
	if (near.length > 1) return `${countSteps(steps)}, tied closest`;
	return `${countSteps(steps)}, ${total === 2 ? 'closer' : 'closest'}`;
}

/**
 * Compares the items at the end that holds several ("targets") by how far each is
 * from the single item at the other end (the "hub").
 */
export function compareTargets(pathSets, { from, to }, focused) {
	const reversed = from.length > 1;
	const [hub] = reversed ? to : from;
	const nouns = pathSets[0].item.kind === 'person' ? 'people' : 'movies';

	const sets = pathSets
		.map(({ item, paths }) => ({
			item,
			paths: spread(paths),
			steps: paths.length ? stepsIn(paths[0]) : 0, // 0 means no path
		}))
		.sort((a, b) => (a.steps || 99) - (b.steps || 99));

	const linked = sets.filter(({ steps }) => steps);
	const lost = sets.filter(({ steps }) => !steps);
	const near = linked.filter(({ steps }) => steps === linked[0].steps);
	const allTied = near.length === linked.length;

	const targets = sets.map((set) => {
		const isBest = !allTied && near.includes(set);
		return { ...set, isBest, status: statusFor({ ...set, isBest }, near, sets.length) };
	});

	const many = `${sets.length} ${nouns}`;
	const summary = [sentence(`From ${reversed ? many : hub.name} to ${reversed ? hub.name : many}`)];
	if (lost.length) {
		const names = lost.length > 2 ? `${lost.length} of them` : listNames(lost.map((s) => s.item), 'or');
		summary.push(sentence(`No path ${reversed ? 'from' : 'to'} ${names}`));
	}
	summary.push(
		focused ? sentence(`Showing just ${focused.name}`) : 'Pick one to see just those paths.'
	);

	return {
		hub,
		reversed,
		targets,
		many,
		farthest: linked.length ? linked[linked.length - 1].steps : 2,
		headline: headlineFor(sets, linked, near),
		summary: summary.join(' '),
	};
}
