import { Link } from "react-router-dom";
import logo from "../../../assets/brand/logo.svg";

export default function Brand({ light = false, to = "/admin" }) {
  return (
    <Link
      to={to}
      className={`brand ${light ? "brand-light" : ""}`}
      aria-label="Skillink"
    >
      <img
        className="brand-logo"
        src={logo}
        alt="Skillink Logo"
      />
      <span className="brand-name">SKILLINK</span>
    </Link>
  );
}