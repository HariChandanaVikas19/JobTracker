import { Link } from "react-router-dom";
import Logo from "../Logo";

const Footer = ({ loggedIn }) => {
  return (
    <footer className="border-t border-blue-100 dark:border-slate-700">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Logo />

        <nav
          aria-label="Footer"
          className="flex gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {loggedIn ? (
            <Link to="/jobs" className="transition hover:text-blue-700 dark:hover:text-cyan-300">
              My jobs
            </Link>
          ) : (
            <>
              <Link to="/login" className="transition hover:text-blue-700 dark:hover:text-cyan-300">
                Log in
              </Link>
              <Link to="/signup" className="transition hover:text-blue-700 dark:hover:text-cyan-300">
                Sign up
              </Link>
            </>
          )}
        </nav>

        <p className="text-sm text-slate-500 dark:text-slate-400">
          &copy; {new Date().getFullYear()} JobTracker
        </p>
      </div>
    </footer>
  );
};

export default Footer;