import { useEffect, useRef, useState } from "react";
import FormButton from "./FormButton";
import Input from "./Input";
import { MdOutlineFileUpload } from "react-icons/md";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProfile } from "../api/axiosClient";

const ProfileInformation = () => {
  const [selectedImage, setSelectedImage] = useState();
  const [previewImage, setPreviewImage] = useState();
  const queryClient = useQueryClient();

  const fileRef = useRef(null);

  useEffect(() => {
    if (!selectedImage) return setPreviewImage(null);
    const imageurl = URL.createObjectURL(selectedImage);
    setPreviewImage(imageurl);
    return () => {
      URL.revokeObjectURL(imageurl);
    };
  }, [selectedImage]);

  const { mutate, error, isPending } = useMutation({
    mutationFn: (payload) => updateProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });

  const handleSubmit = (formData) => {
    mutate(formData);
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  return (
    <form
      className="bg-surface border border-outline-variant p-5 max-w-2xl rounded-xl flex flex-col gap-4"
      action={handleSubmit}
    >
      <div>
        <h3 className="text-on-background text-xl font-semibold mb-1">
          Profile Information
        </h3>
        <p className="text-on-background/70 text-xs">
          Update your avatar, display name, and primary email address.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <img
          src={previewImage ? previewImage : "/linkvault_logo.jpeg"}
          alt=""
          className="size-15 sm:size-20 rounded-full border border-outline-variant object-cover"
        />
        <div className="flex flex-col gap-1">
          <div className="flex gap-2">
            <label className="px-3 py-1 sm:px-4 sm:py-2 text-sm font-semibold text-on-background bg-surface-container border border-outline rounded-lg cursor-pointer hover:bg-surface-container-high">
              <span className="flex items-center gap-1">
                <MdOutlineFileUpload />
                Upload Avatar
              </span>
              <input
                ref={fileRef}
                type="file"
                className="hidden"
                name="file"
                onChange={(e) => setSelectedImage(e.target.files[0])}
              />
            </label>
            {previewImage && (
              <button
                type="button"
                onClick={handleRemoveImage}
                className="px-3 py-1 sm:px-4 sm:py-2 text-sm font-semibold text-on-background bg-surface-container border border-outline rounded-lg cursor-pointer hover:bg-surface-container-high"
              >
                Remove Image
              </button>
            )}
          </div>
          <span className="text-on-background/70 text-xs">
            JPG or PNG, max 2 MB.
          </span>
        </div>
      </div>

      <Input
        label={"Full Name"}
        placeholder={`Haris Haseeb`}
        name={"fullName"}
        validationError={error?.response?.data?.fullName}
      />
      <Input
        label={"Email Address"}
        placeholder={`Haris@gamil.com`}
        name={"email"}
        validationError={error?.response?.data?.email}
      />
      <div className="flex justify-end">
        <FormButton type={"submit"} text={"Save Profile"} />
      </div>
    </form>
  );
};

export default ProfileInformation;
