const FormButton = ({ text, type, bg = "bg-primary", isPending, pendingText }) => {
  return (
    <button
      type={type}
      disabled = {isPending}
      className={` text-on-background text-sm font-semibold px-3 py-2 rounded-lg cursor-pointer ${bg}`}
    >
      {isPending ? pendingText : text}
    </button>
  );
};

export default FormButton;
