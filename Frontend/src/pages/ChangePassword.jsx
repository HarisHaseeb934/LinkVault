import { NavLink, useNavigate, useSearchParams } from "react-router-dom";
import FormButton from "../components/FormButton";
import Input from "../components/Input";
import { useMutation } from "@tanstack/react-query";
import { forgotChangePassword } from "../api/axiosClient";

const ChangePassword = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const token = searchParams.get("token") || null;

  const navigate = useNavigate();
  const { mutate, isPending, isError, error } = useMutation({
    mutationFn: (data) => forgotChangePassword(data),
    onSuccess: () => {
      navigate("/sign_in");
    },
  });

  const handleSubmit = (formData) => {
    const data = Object.fromEntries(formData.entries());
    mutate({ token, ...data });
  };

  return (
    <main className="w-full bg-background relative overflow-hidden flex flex-col items-center justify-center p-2 min-h-screen gap-5">
      {token ? (
        <form
          className="bg-surface border w-full max-w-md border-outline-variant p-5 rounded-xl flex flex-col gap-4"
          action={handleSubmit}
        >
          <div>
            <h3 className="text-on-background text-xl font-semibold mb-1">
              Security
            </h3>
            <p className="text-on-background/70 text-xs">
              Change your password.
            </p>
          </div>

          <Input
            label={"New Password"}
            placeholder={`Minimum 8 characters`}
            name={"newPassword"}
            validationError={error?.response?.data?.errors?.confirmPassword}
          />
          <Input
            label={"Confirm New Password"}
            placeholder={`Re-enter new password`}
            name={"confirmPassword"}
            validationError={error?.response?.data?.errors?.confirmNewPassword}
          />
          <div className="flex justify-end">
            <FormButton
              type={"submit"}
              text={"Update Password"}
              isPending={isPending}
              pendingText={"Submitting..."}
            />
          </div>
        </form>
      ) : (
        <p className="bg-surface border w-full max-w-md text-white border-outline-variant p-5 rounded-xl flex flex-col gap-4">
          OTP is Invalid, Please TryAgain
          <NavLink
            to={"/sign_in"}
            className={` text-on-background text-sm font-semibold px-3 py-2 rounded-lg cursor-pointer text-center bg-primary`}
          >
            Go Back
          </NavLink>
        </p>
      )}
    </main>
  );
};

export default ChangePassword;
