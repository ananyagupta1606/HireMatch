import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import Notifications from "./Notifications.jsx";

export default function Navbar() {
	const { user, logout } = useAuth();
	const nav = useNavigate();
	const [menuOpen, setMenuOpen] = useState(false);
	const closeMenu = () => setMenuOpen(false);

	return (
		<header className="nav">
			<div className="wrap nav-in">
				<Link to="/" className="brand">
					<svg className="brand-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
						<path
							d="m9.2 14.8-1.5 1.5a3 3 0 0 1-4.2-4.2l4-4a3 3 0 0 1 4.2 0m3.1 1.1 1.5-1.5a3 3 0 0 1 4.2 4.2l-4 4a3 3 0 0 1-4.2 0m-4.1-.4 7.6-7.6"
							stroke="currentColor"
							strokeWidth="1.8"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
					HireMatch
				</Link>

				<nav
					id="primary-navigation"
					className={`nav-links${menuOpen ? " nav-links--open" : ""}`}
					aria-label="Main navigation"
				>
					{/* Candidate navigation */}
					{user?.role === "candidate" && (
						<>
							<NavLink to="/" onClick={closeMenu}>Jobs</NavLink>
							<NavLink to="/applications" onClick={closeMenu}>
								My Applications
							</NavLink>
							<NavLink to="/profile" onClick={closeMenu}>My Skills</NavLink>
						</>
					)}

					{/* Recruiter navigation */}
					{user?.role === "recruiter" && (
						<NavLink to="/dashboard" onClick={closeMenu}>Dashboard</NavLink>
					)}

					{!user && <NavLink to="/" onClick={closeMenu}>Jobs</NavLink>}
				</nav>

				<div
					className={`nav-actions${user ? " nav-actions--user" : " nav-actions--guest"}`}
				>
					{user ? (
						<>
							<Notifications />
							<div className="user-menu">
								<button
									className="user-menu-trigger"
									type="button"
									aria-haspopup="true"
								>
									{user.name}
									<span aria-hidden="true">▾</span>
								</button>
								<div className="user-menu-dropdown">
									<NavLink to="/account" onClick={closeMenu}>My Account</NavLink>
									<button
										type="button"
										onClick={() => {
											logout();
											nav("/");
										}}
									>
										Log out
									</button>
								</div>
							</div>
						</>
					) : (
						<>
							<NavLink to="/login" onClick={closeMenu}>Log in</NavLink>
							<NavLink to="/register" className="btn small" onClick={closeMenu}>
								Sign up
							</NavLink>
						</>
					)}
				</div>

				<button
					className="mobile-nav-toggle"
					type="button"
					aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
					aria-expanded={menuOpen}
					aria-controls="primary-navigation"
					onClick={() => setMenuOpen((open) => !open)}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						{menuOpen ? (
							<path d="m6 6 12 12M18 6 6 18" />
						) : (
							<path d="M4 7h16M4 12h16M4 17h16" />
						)}
					</svg>
				</button>
			</div>
		</header>
	);
}
