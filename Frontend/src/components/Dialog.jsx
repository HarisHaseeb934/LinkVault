import { MdOutlineClose } from "react-icons/md";
import { useEffect, useRef, useState } from "react";
import { FaStar } from "react-icons/fa";
import Input from "./Input";
import FormButton from "./FormButton";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postLink, putLink } from "../api/axiosClient";
import Alert from "./Alert";
import useAlert from "../customHooks/useAlert";

const Dialog = ({ dialogModal, handleModalClose, input, setInput }) => {
  const [inputTag, setInputTag] = useState("");
  const queryClient = useQueryClient();
  const handleTags = (i) => {
    setInput((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag, index) => index !== i),
    }));
  };

  const formRef = useRef(null);

  const handleTagInsertion = (e) => {
    if (e.key === "Backspace" && input.tags.length > 0 && !inputTag) {
      setInput((prev) => ({ ...prev, tags: prev.tags.slice(0, -1) }));
    }
    if ((e.key === " " && inputTag.trim() !== "") || e.key === ",") {
      e.preventDefault();
      setInput((prev) => ({ ...prev, tags: [...prev.tags, inputTag] }));
      setInputTag("");
    }
  };

  const handleInput = (e) => {
    const { name, value } = e.target;
    setInput((prev) => ({ ...prev, [name]: value }));
  };

  const { mutate, isPending, error, isError, reset } = useMutation({
    mutationFn: (input) => {
      if (input._id) {
        return putLink(input);
      } else {
        return postLink(input);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["links"] });
      queryClient.invalidateQueries({ queryKey: ["user", "stats"] });
      handleModalClose();
    },
  });

  const onClose = () => {
    setInput({
      url: "",
      title: "",
      tags: [],
      note: "",
      isFavorite: true,
    });
    reset();
  };

  const alert = useAlert(error);

  const handleSubmit = (e) => {
    e.preventDefault();
    mutate(input);
  };

  return (
    <>
      {alert.show && <Alert message={alert.message} />}
      <dialog
        ref={dialogModal}
        onClose={onClose}
        className="rounded-lg backdrop:bg-black/50 m-auto max-w-lg w-full border border-outline"
      >
        <form
          ref={formRef}
          className="bg-surface flex flex-col divide-y divide-outline"
          onSubmit={handleSubmit}
        >
          <div className="flex items-center justify-between text-on-background p-5">
            <h1 className="font-bold text-lg">Save New Resources</h1>
            <button
              type="button"
              className="p-1 hover:bg-surface-container-high cursor-pointer"
              onClick={handleModalClose}
            >
              <MdOutlineClose className="text-on-background/70" />
            </button>
          </div>
          <div className="p-5 flex flex-col gap-5">
            <Input
              label={"URL"}
              name={"url"}
              type={"url"}
              placeholder={"www.google.com"}
              value={input.url}
              onChange={handleInput}
              validationError={error?.response?.data?.errors?.url}
            />
            <Input
              label={"Title"}
              name={"title"}
              placeholder={"Resource title"}
              value={input.title}
              onChange={handleInput}
              validationError={error?.response?.data?.errors?.title}
            />

            <div className="flex flex-col">
              <label htmlFor="tags" className=" text-on-surface text-sm">
                Tags
              </label>
              <div className="bg-surface-container-low flex flex-wrap gap-2 w-full font-display p-2 text-on-surface text-sm focus-within:border-primary border rounded-sm border-outline-variant">
                {input.tags?.map((tag, i) => {
                  return (
                    <span
                      key={i}
                      className="flex items-center bg-primary/50 text-on-surface/70 px-2 rounded-xl gap-2 justify-between "
                    >
                      #{tag}
                      <button
                        type="button"
                        className="hover:bg-on-surface-variant/20 cursor-pointer"
                        onClick={() => handleTags(i)}
                      >
                        <MdOutlineClose className="text-on-background" />
                      </button>
                    </span>
                  );
                })}
                <input
                  type="text"
                  className="flex-1 outline-none"
                  id="tags"
                  name="note"
                  placeholder="Add tag..."
                  onChange={(e) => setInputTag(e.target.value)}
                  value={inputTag}
                  onKeyDown={(e) => handleTagInsertion(e)}
                />
              </div>
            </div>

            <div className="flex flex-col">
              <label htmlFor="notes" className=" text-on-surface text-sm">
                Notes
              </label>
              <textarea
                value={input.note}
                onChange={handleInput}
                name="note"
                id="notes"
                className="bg-surface-container-low w-full resize-none placeholder:text-on-surface/50 font-display p-2 text-on-surface font-normal text-sm outline-none focus:border-primary border rounded-sm border-outline-variant"
                placeholder="Add a brief personal note for quick recall..."
                rows="3"
              ></textarea>
            </div>
            <div className="flex justify-between">
              <span className="flex items-center gap-1 font-display text-on-surface text-sm">
                <FaStar className="text-accent-favorite" />
                Marks as Favorite
              </span>
              <button
                className={`w-10 border relative flex items-center transition-all duration-200 border-outline rounded-2xl cursor-pointer ${input.isFavorite ? "bg-primary" : "bg-surface-container-high"}`}
                type="button"
                onClick={() =>
                  setInput((prev) => ({
                    ...prev,
                    isFavorite: !prev.isFavorite,
                  }))
                }
              >
                <div
                  className={`size-4 bg-on-surface rounded-full transition-all duration-200 ${input.isFavorite ? "translate-x-5" : "translate-x-0.5"}`}
                ></div>
              </button>
            </div>
          </div>
          <div className="flex justify-end bg-surface-container-low text-sm text-on-background gap-3 p-5">
            <button
              className="bg-surface-container-high border border-outline-variant px-3.5 py-2 rounded-lg cursor-pointer"
              type="button"
              onClick={handleModalClose}
            >
              Cancel
            </button>
            <FormButton
              text={"Save Link"}
              isPending={isPending}
              pendingText={"Submitting..."}
            />
          </div>
        </form>
      </dialog>
    </>
  );
};

export default Dialog;
