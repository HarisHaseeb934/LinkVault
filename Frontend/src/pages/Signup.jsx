import { useEffect, useState } from "react";
import Logo from "../components/Logo";
import Input from "../components/Input";
import FormButton from "../components/FormButton";
import { NavLink } from "react-router-dom";
import useSignUp from "../customHooks/useSignUp";
import Alert from "../components/Alert";

const Signup = () => {
  const { mutate, isPending, error } = useSignUp();
  const [alert, setAlert] = useState({
    message: "",
    show: false,
  });
  const handleSubmit = (formData) => {
    const payload = Object.fromEntries(formData.entries());
    mutate(payload);
  };

  useEffect(() => {
    setAlert({
      message: error?.response?.data?.message,
      show: error?.response?.data?.message ? true : false,
    });
  }, [error]);

  useEffect(() => {
    if (!alert.show) {
      return;
    }
    setAlret({ message: "", show: false });
    return () => {
      clearTimeout(timer);
    };
  }, []);

  console.log(error?.response?.data)

  return (
    <main className="w-full bg-background relative overflow-hidden flex flex-col items-center justify-center p-2 min-h-screen gap-5">
      {alert.show && <Alert message={alert.message} />}
      <div className="flex items-center flex-col">
        <Logo fontSize={"text-2xl"} imageSize={"w-13"} />
        <p className="text-sm text-on-background/60">
          Create your developer knowledge vault
        </p>
      </div>
      <form
        className="bg-surface border w-full max-w-md border-outline-variant p-5 rounded-xl flex flex-col gap-4"
        action={handleSubmit}
      >
        <Input
          label={"Full Name"}
          name={"name"}
          placeholder={"Haris Haseeb"}
          validationError={error?.response?.data?.errors?.fullName}
        />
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
        <Input
          label={"Confirm New Password"}
          placeholder={`Re-enter new password`}
          name={"confirmPassword"}
          validationError={error?.response?.data?.errors?.confirmPassword}
        />
        <FormButton
          type={"submit"}
          text={"Sign Up"}
          isPending={isPending}
          pendingText={"Registering..."}
        />
      </form>
      <p className="text-sm text-on-background/60">
        Already have an account?{" "}
        <NavLink to={"/sign_in"} className={"text-on-background font-bold"}>
          Sign In
        </NavLink>
      </p>
    </main>
  );
};

export default Signup;
