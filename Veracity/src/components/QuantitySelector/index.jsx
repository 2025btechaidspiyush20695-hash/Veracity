import { useState } from "react";

export default function QuantitySelector() {

  const [qty,setQty]=useState(1);

  return (
    <div className="flex items-center gap-3 mt-4">

      <button
        onClick={()=> qty>1 && setQty(qty-1)}
        className="border px-3 py-1 rounded"
      >
        -
      </button>

      <span className="font-semibold">{qty}</span>

      <button
        onClick={()=> setQty(qty+1)}
        className="border px-3 py-1 rounded"
      >
        +
      </button>

    </div>
  );
}