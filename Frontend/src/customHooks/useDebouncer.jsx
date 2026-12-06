import { useEffect, useState } from "react";

const useDebouncer = (value, delay = 300) => {
  const [debounce, setDebounce] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounce(value);
    }, delay);
    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debounce;
};

export default useDebouncer;
