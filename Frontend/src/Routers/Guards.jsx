import { useSelector } from "react-redux";
import { Navigate, Outlet} from "react-router-dom";
import { selectIsLoggedIn } from "../features/auth/authSlice";

export const RequireAuth = () => {
  const isLoggedIn = useSelector(selectIsLoggedIn);
  return isLoggedIn ? <Outlet /> : <Navigate to="/login" replace />;
};

export const PublicOnly = () => {
  const isLoggedIn = useSelector(selectIsLoggedIn);
  return isLoggedIn ? <Navigate to="/" replace /> : <Outlet />;
};