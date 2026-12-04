import { Navigate, Outlet } from "react-router-dom";
import useUser from "./useUser";

const GuestWrapper = () => {
  const { data: user, isPending, error } = useUser();
  if (isPending) {
    return <p>Loading...</p>;
  }
  return user ? <Navigate to={"/dashboard"} replace /> : <Outlet />;
};

export default GuestWrapper;
