import { NavLink } from "react-router-dom";
import Logo from "../components/Logo";
import Input from "../components/Input";
import FormButton from "../components/FormButton";
import useLogin from "../customHooks/useLogin";
import Alert from "../components/Alert";
import { useEffect, useState } from "react";
import { FaGithub } from "react-icons/fa";

const SignIn = () => {
  const { mutate, isPending, isError, error } = useLogin();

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

  const handleSubmit = (formData) => {
    const payload = Object.fromEntries(formData.entries());
    mutate(payload);
  };

  return (
    <>
      <main className="w-full bg-background relative overflow-hidden flex flex-col items-center justify-center p-2 min-h-screen gap-5">
        {alert.show && <Alert message={alert.message} />}
        <div className="flex items-center flex-col">
          <Logo fontSize={"text-2xl"} imageSize={"w-13"} />
          <p className="text-sm text-on-background/60">
            Your personal developer knowledge vault
          </p>
        </div>
        <form
          className="bg-surface border w-full max-w-md border-outline-variant p-5 rounded-xl flex flex-col gap-4"
          action={handleSubmit}
        >
          <Input
            label={"Email"}
            name={"email"}
            placeholder={"haris@gmail.com"}
            validationError={error?.response?.data?.errors?.email}
          />

          <Input
            label={"Password"}
            name={"password"}
            placeholder={"Minimum 8 characters"}
            validationError={error?.response?.data?.errors?.password}
          />
          <NavLink to={'/forgot-password'} className='-mt-3 mb-1 text-sm text-white'>Forgot Password?</NavLink>
          <label
            htmlFor="rememberMe"
            className="text-sm text-on-background/60 flex items-center gap-2 cursor-pointer"
          >
            <div className="relative flex items-center justify-center">
              <input
                type="checkbox"
                name="rememberMe"
                id="rememberMe"
                className="peer appearance-none w-4 h-4 border-2 border-outline rounded-sm 
            checked:bg-primary checked:border-primary
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1
             transition-colors cursor-pointer"
              />
              <svg
                className="w-3.5 h-3.5 text-white absolute pointer-events-none hidden peer-checked:block"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            Remember Me
          </label>
          <FormButton
            type={"submit"}
            text={"Sign In"}
            isPending={isPending}
            pendingText={"Signing in..."}
          />
          <div className="flex justify-center text-white text-2xl">
            <a
              href={`${import.meta.env.VITE_BACKEND_URI}${import.meta.env.VITE_GITHUB_PAGE_URI_API}`}
            >
              <FaGithub />
            </a>
          </div>
        </form>
        <p className="text-sm text-on-background/60">
          New to LinkVault?{" "}
          <NavLink to={"/sign_up"} className={"text-on-background font-bold"}>
            Create an account
          </NavLink>
        </p>
      </main>
    </>
  );
};

export default SignIn;
