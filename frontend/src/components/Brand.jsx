import Icon from "./Icon";

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid place-items-center size-9 rounded-[10px] bg-brand text-white">
        <Icon name="wheat" size={22} />
      </span>
      <span className="text-lg font-semibold tracking-tight">Manna</span>
    </div>
  );
}

export default Brand;
