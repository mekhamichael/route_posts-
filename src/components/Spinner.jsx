import { ImSpinner8 } from "react-icons/im";

export default function Spinner({ full = false }) {
  return (
    <div className={`flex items-center justify-center ${full ? "min-h-screen" : "py-10"}`}>
      <ImSpinner8 className="animate-spin text-2xl text-brand" aria-label="Loading" />
    </div>
  );
}
