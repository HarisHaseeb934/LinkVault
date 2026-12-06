import { useEffect, useState } from "react";

const useAlert = (error) => {
  const [alert, setAlert] = useState({
    message: "",
    show: false,
  });
  useEffect(() => {
    setAlert({
      message: error?.response?.data?.message,
      show: error?.response?.data?.message ? true : false,
    });
  }, [error]);

  useEffect(() => {
    if (!alert.show) return;

    let timer = setTimeout(() => {
      setAlert({ message: "", show: false });
    }, 2000);

    return () => {
      clearTimeout(timer);
    };
  }, [alert]);

  return alert;
}

export default useAlert;
