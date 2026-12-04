import { Navigate, Outlet } from "react-router-dom";
import useUser from "./useUser";

const AuthWrapper = () => {
  const { data: user, isPending, isError, error } = useUser();
  if (isPending) {
    return <p>Loading...</p>;
  }
  return user ? <Outlet /> : <Navigate to={"/sign_in"} replace />;
};

export default AuthWrapper;
