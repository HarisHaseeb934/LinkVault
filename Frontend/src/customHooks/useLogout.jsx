import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logout } from "../api/axiosClient";
import { useNavigate } from "react-router-dom";

const useLogout = () => {
  const navigate = useNavigate();
  const query = useQueryClient();
  return useMutation({
    mutationFn: () => logout(),
    onSuccess: () => {
      query.clear();
      navigate("/sign_in");
    },
  });
};

export default useLogout;
