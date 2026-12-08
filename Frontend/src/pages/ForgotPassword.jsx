import { useState } from "react";
import Input from "../components/Input";
import FormButton from "../components/FormButton";
import { useMutation } from "@tanstack/react-query";
import { forgotPasswordEmail, otpVerfiy } from "../api/axiosClient";
import { useNavigate } from "react-router-dom";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpForm, setOtpForm] = useState(false);

  const {
    mutate: emailMutate,
    isPending: emailPending,
    error: emailError,
  } = useMutation({
    mutationFn: (email) => forgotPasswordEmail(email),
    onSuccess: () => {
      setOtpForm(true);
    },
  });

  const {
    mutate: otpMutate,
    isPending: otpPending,
    error: otpError,
  } = useMutation({
    mutationFn: (data) => otpVerfiy(data),
    onSuccess: (data) => {
      navigate(`/change-password?token=${data?.data?.token}`);
    },
  });

  const handleSubmit = () => {
    if (!otpForm) {
      emailMutate({ email });
    } else {
      otpMutate({ token: otp, email, source: "otp" });
    }
  };
  return (
    <main className="w-full bg-background relative overflow-hidden flex flex-col items-center justify-center p-2 min-h-screen gap-5">
      {!otpForm ? (
        <form
          action={handleSubmit}
          className="bg-surface border w-full max-w-md border-outline-variant p-5 rounded-xl flex flex-col gap-4"
        >
          <div>
            <h3 className="text-on-background text-xl font-semibold mb-1">
              Security
            </h3>
            <p className="text-on-background/70 text-xs">Enter your email.</p>
          </div>
          <Input
            label={"Email"}
            name={"email"}
            placeholder={"Enter Email"}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            validationError={emailError?.response?.data?.errors}
          />
          <FormButton
            type={"submit"}
            text={"Submit"}
            isPending={emailPending}
            pendingText={"Submitting..."}
          />
        </form>
      ) : (
        <form
          action={handleSubmit}
          className="bg-surface border w-full max-w-md border-outline-variant p-5 rounded-xl flex flex-col gap-4"
        >
          <div>
            <h3 className="text-on-background text-xl font-semibold mb-1">
              Security
            </h3>
            <p className="text-on-background/70 text-xs">Enter recieved OTP.</p>
          </div>
          <Input
            label={"OTP"}
            name={"token"}
            type={"number"}
            classname={
              "bg-surface-container-low mt-1 w-full outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none placeholder:text-on-surface/50 font-display p-2 text-on-surface font-normal text-sm focus:border-primary border rounded-sm border-outline-variant"
            }
            placeholder={"Enter OTP"}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            validationError={otpError?.response?.data?.errors?.email}
          />
          <FormButton
            type={"submit"}
            text={"Submit"}
            isPending={otpPending}
            pendingText={"Submitting..."}
          />
        </form>
      )}
    </main>
  );
};

export default ForgotPassword;
