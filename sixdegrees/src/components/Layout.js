import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import useTheme from '../lib/useTheme';
import { Logo, ThemeIcon } from './Icons';

export const GITHUB_URL = 'https://github.com/BlakeWrong/TheSixthDegree';

function Layout() {
	const [theme, toggleTheme] = useTheme();
	const themeLabel = theme === 'dark' ? 'Use light theme' : 'Use dark theme';

	return (
		<div className="sd">
			<header className="wrap top">
				<Link to="/" className="brand">
					<Logo />
					<span>The 6th Degree</span>
				</Link>
				<NavLink to="/about" className="quiet navlink">
					About
				</NavLink>
				<button
					type="button"
					className="quiet themebtn"
					onClick={toggleTheme}
					aria-label={themeLabel}
					title={themeLabel}
				>
					<ThemeIcon />
				</button>
			</header>
			<main className="wrap main">
				<Outlet />
			</main>
			<footer>
				<div className="wrap foot">
					<span>
						© {new Date().getFullYear()} The 6th Degree. This product uses the TMDB API and
						Neo4j but is not endorsed or certified by TMDB or Neo4j.
					</span>
					<a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
						Made by Blake Wright on GitHub
					</a>
				</div>
			</footer>
		</div>
	);
}

export default Layout;
