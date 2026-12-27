import React from 'react';
import { GENRES } from '../lib/items';
import Art from './Art';
import { DashedLine } from './Icons';

const movie = (id, name, sub, img) => ({ key: `movie-${id}`, kind: 'movie', id, name, sub, img });
const person = (id, name, img) => ({ key: `person-${id}`, kind: 'person', id, name, sub: '', img });

const interstellar = movie(157336, 'Interstellar', '2014', '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg');
const doomsday = movie(1003596, 'Avengers: Doomsday', '2026', '/3DSrNTHvf7Kiaz6yCqx1665pm9T.jpg');
const mother = movie(381283, 'mother!', '2017', '/fjny9chXPx69ln1LMJxbwi5yHMt.jpg');
const chalamet = person(1190668, 'Timothée Chalamet', '/dFxpwRpmzpVfP1zjluH68DeQhyj.jpg');
const downey = person(3223, 'Robert Downey Jr.', '/5qHNjhtjMD4YWH3UP0rm4tKwxCL.jpg');
const pugh = person(1373737, 'Florence Pugh', '/qqDsryavx9rwSMhDAxW6OC7oNQg.jpg');
const lawrence = person(72129, 'Jennifer Lawrence', '/6WTY6HjXMGxnHilJRVC3eLnu43F.jpg');
const horror = GENRES.find((genre) => genre.name === 'Horror');

const EXAMPLES = [
	{ from: interstellar, to: doomsday, note: 'Movie to movie' },
	{ from: chalamet, to: downey, note: 'Person to person' },
	{ from: pugh, to: horror, note: 'Person to genre' },
	{ from: lawrence, to: doomsday, note: 'Person to movie' },
	{ from: doomsday, to: mother, note: 'Movie to movie' },
	{ from: interstellar, to: horror, note: 'Movie to genre' },
];

function Examples({ onPick }) {
	return (
		<section className="examples">
			<h2>Or start with one of these</h2>
			<div className="cards">
				{EXAMPLES.map(({ from, to, note }) => (
					<button
						key={from.key + to.key}
						type="button"
						className="quiet excard"
						onClick={() => onPick(from, to)}
					>
						<span className="exline">
							<Art item={from} className="exart" />
							<DashedLine />
							<Art
								item={to}
								className={to.kind === 'genre' ? 'exart word' : 'exart'}
								label={to.kind === 'genre' ? to.name : undefined}
							/>
						</span>
						<span>
							<span className="exname">
								{from.name} to {to.name}
							</span>
							<span className="exnote">{note}</span>
						</span>
					</button>
				))}
			</div>
		</section>
	);
}

export default Examples;
