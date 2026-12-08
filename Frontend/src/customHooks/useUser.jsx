import { useQuery } from "@tanstack/react-query";
import { getMe } from "../api/axiosClient";

const useUser = () => {
  return useQuery({
    queryKey: ["user"],
    queryFn: () => getMe(),
    retry: false,
    staleTime: 5 * 60 * 1000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false
  });
};

export default useUser;
