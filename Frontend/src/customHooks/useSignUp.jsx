import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { signUp } from "../api/axiosClient";

const useSignUp = () => {
  const navigate = useNavigate();
  const query = useQueryClient();
  return useMutation({
    mutationFn: (data) => signUp(data),
    onSuccess: (data) => {
      console.log(data);
      query.setQueryData(["user"], data);
      navigate("/dashboard", { replace: true });
    },
  });
};

export default useSignUp;
