import { Navigate, Outlet } from "react-router-dom";
import useUser from "./useUser";
import { Loader } from "../components/Loader";


const AuthWrapper = () => {
  const { data: user, isPending, isError, error } = useUser();
  if (isPending) {
    return <Loader/>;
  }
  return user ? <Outlet /> : <Navigate to={"/sign_in"} replace />;
};

export default AuthWrapper;
