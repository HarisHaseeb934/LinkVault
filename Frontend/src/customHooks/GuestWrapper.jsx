import { Navigate, Outlet } from "react-router-dom";
import useUser from "./useUser";
import { Loader } from "../components/Loader";


const GuestWrapper = () => {
  const { data: user, isPending, error } = useUser();
  if (isPending) {
    return <Loader/>;
  }
  return user ? <Navigate to={"/dashboard"} replace /> : <Outlet />;
};

export default GuestWrapper;
