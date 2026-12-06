import { useMutation } from "@tanstack/react-query";
import useLogout from "../customHooks/useLogout";
import FormButton from "./FormButton";
import Input from "./Input";
import { MdLogout } from "react-icons/md";
import { changePassword } from "../api/axiosClient";
import Alert from "./Alert";
import useAlert from "../customHooks/useAlert";

const Security = () => {
  const { mutate: logout, isPending, error } = useLogout();

  const {
    mutate,
    isError,
    isPending: changePasswordPending,
    error: changePasswordError,
  } = useMutation({
    mutationFn: (payload) => changePassword(payload),
  });

  const handleSubmit = (formData) => {
    const payload = Object.fromEntries(formData.entries());
    mutate(payload);
  };

  const alert = useAlert(changePasswordError);

  return (
    <>
      {alert.show && <Alert message={alert.message} />}
      <div className="divide-y divide-outline bg-surface border border-outline-variant p-5 max-w-2xl rounded-xl flex flex-col gap-4">
        <form className=" flex flex-col gap-4 pb-7" action={handleSubmit}>
          <div>
            <h3 className="text-on-background text-xl font-semibold mb-1">
              Security
            </h3>
            <p className="text-on-background/70 text-xs">
              Change your password or revoke active sessions.
            </p>
          </div>

          <Input
            label={"Current Password"}
            placeholder={`Enter current password`}
            name={"currentPassword"}
            validationError={
              changePasswordError?.response?.data?.errors?.currentPassword
            }
          />
          <Input
            label={"New Password"}
            placeholder={`Minimum 8 characters`}
            name={"confirmPassword"}
            validationError={
              changePasswordError?.response?.data?.errors?.confirmPassword
            }
          />
          <Input
            label={"Confirm New Password"}
            placeholder={`Re-enter new password`}
            name={"confirmNewPassword"}
            validationError={
              changePasswordError?.response?.data?.errors?.confirmNewPassword
            }
          />
          <div className="flex justify-end">
            <FormButton
              type={"submit"}
              text={"Update Password"}
              isPending={changePasswordPending}
              pendingText={"Submitting..."}
            />
          </div>
        </form>
        <div className="text-xs sm:text-sm text-on-background/50 flex flex-col sm:flex-row justify-between gap-2">
          <span>Signed in on 2 active sessions</span>
          <button
            className="hover:text-error flex items-center gap-1 cursor-pointer"
            onClick={logout}
          >
            <MdLogout className="" />
            Log out of all devices
          </button>
        </div>
      </div>
    </>
  );
};

export default Security;
