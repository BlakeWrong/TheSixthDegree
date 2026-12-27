import React from 'react';
import { Chevron } from './Icons';
import { GITHUB_URL } from './Layout';

const GitHubLink = ({ children }) => (
	<a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
		{children}
	</a>
);

const QUESTIONS = [
	{
		question: 'What counts as a step?',
		answer:
			'Every arrow is one step. Interstellar → Hans Zimmer → Laura’s Star is 2 steps: one from the first movie to the person, and one from the person to the second movie.',
	},
	{
		question: 'Why are there multiple paths?',
		answer:
			'There can be several paths of the same shortest length. They go through different people or movies but take the same number of steps.',
	},
	{
		question: 'What does adding more than one movie or person do?',
		answer: (
			<>
				<p>
					It lets you ask “which of these is closest?” in one search. Say you start from
					Interstellar and would be happy to reach either Oppenheimer or Avengers: Doomsday. Add
					both under To, and you’ll see how many steps away each one is, closest first, with
					paths to both. Pick one to see just its paths.
				</p>
				<p>
					You can add several to From or to To, but not both at once. Everything in a box has to
					be the same type, so all movies or all people.
				</p>
				<p>
					Genres work differently. Adding Horror and Comedy finds movies that are both, not one or
					the other. With a genre search you can also add several starting points.
				</p>
			</>
		),
	},
	{
		question: 'What does “Leave out” do?',
		answer:
			'It finds paths that avoid a person, a movie or a whole genre. Leave out Comedy, for example, and no path will go through a comedy. The movies you picked yourself still count, whatever their genre.',
	},
	{
		question: 'Why can’t I find a movie?',
		answer:
			'Probably because we left it out on purpose. We stick to feature films that are already out, in theaters or on streaming. We try to skip documentaries, shorts, concerts, stand-up specials and behind-the-scenes videos, since they can connect people who never really made a movie together. We also don’t add every small release, so a lesser-known movie might not make the cut. New movies are added daily, so if something just came out, check back soon.',
	},
	{
		question: 'How do I report a bug?',
		answer: (
			<>
				Report it on the <GitHubLink>project’s GitHub page</GitHubLink>.
			</>
		),
	},
	{
		question: 'Can I suggest features or improvements?',
		answer: (
			<>
				Absolutely. Create a feature request on the <GitHubLink>GitHub page</GitHubLink>.
			</>
		),
	},
];

function About() {
	return (
		<div className="about">
			<h1>About The 6th Degree</h1>
			<div className="columns">
				<div className="story">
					<p>
						The 6th Degree is inspired by the classic concept of “six degrees of separation,”
						often popularized by the “six degrees to Kevin Bacon” game. The idea is that any two
						people in the world are connected through a chain of no more than six steps. This app
						applies it to films, actors, directors and more.
					</p>
					<p>
						Movie data, including titles, release years, posters and profile pictures, comes from
						the TMDB API. The connections live in Neo4j, a graph database. Instead of rows and
						tables, it stores movies and people as nodes joined by relationships such as
						“directed by” or “acted in”, which makes it very efficient at finding paths.
					</p>
					<h2>How it works</h2>
					<p>
						You might start with a movie, follow an “acted in” relationship to an actor, then
						follow another to a second movie. That sequence is a path. The app guarantees that the
						paths it finds are the shortest possible connection between the two you picked.
					</p>
				</div>
				<section className="questions">
					<h2>Questions</h2>
					{QUESTIONS.map(({ question, answer }, i) => (
						<details key={question} open={i === 0}>
							<summary>
								<span>{question}</span>
								<Chevron />
							</summary>
							<div className="answer">{answer}</div>
						</details>
					))}
				</section>
			</div>
		</div>
	);
}

export default About;
