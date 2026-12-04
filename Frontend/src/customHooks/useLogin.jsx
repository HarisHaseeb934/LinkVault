import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { signIn } from "../api/axiosClient";

const useLogin = () => {
  const navigate = useNavigate();
  const query = useQueryClient();
  return useMutation({
    mutationFn: (data) => signIn(data),
    onSuccess: (data) => {
      console.log(data);
      query.setQueryData(["user"], data);
      navigate("/dashboard", { replace: true });
    },
  });
};

export default useLogin;
