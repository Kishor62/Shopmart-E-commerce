// src/components/SmartLink.jsx
// Internal paths ("/products?tag=diwali") use react-router, full URLs open normally.
import { Link } from "react-router-dom";

export default function SmartLink({ to = "/", children, ...props }) {
  if (/^https?:\/\//i.test(to)) {
    return (
      <a href={to} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link to={to} {...props}>
      {children}
    </Link>
  );
}
