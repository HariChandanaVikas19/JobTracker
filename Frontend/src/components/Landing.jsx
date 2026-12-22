import Hero from "./landing/Hero";
import Features from "./landing/Features";
import HowItWorks from "./landing/HowItWorks";
import CallToAction from "./landing/CallToAction";
import Footer from "./landing/Footer";
import "./landing.css";
import { useSelector } from "react-redux";
import { selectIsLoggedIn } from "../features/auth/authSlice";
import { useTheme } from "../Hooks/useTheme";

const Landing = () => {
  const isLoggedIn = useSelector(selectIsLoggedIn);
  const { dark } = useTheme();

  return (
    <div
      className={`landing-page ${dark ? "dark" : "light"}`}
      data-theme={dark ? "dark" : "light"}
    >
      <main>
        <Hero loggedIn={isLoggedIn} />
        <Features />
        <HowItWorks />
        <CallToAction loggedIn={isLoggedIn} />
      </main>
      <Footer loggedIn={isLoggedIn} />
    </div>
  );
};

export default Landing;