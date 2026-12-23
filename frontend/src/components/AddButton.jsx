import Icon from "./Icon";

// Phones only: stays in the corner, above the bottom menu.
function AddButton({ onClick, label = "Add transaction" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="lg:hidden fixed right-4 bottom-20 z-10 grid place-items-center size-14 rounded-[20px] bg-brand text-white shadow-lg"
    >
      <Icon name="plus" size={24} />
    </button>
  );
}

export default AddButton;
