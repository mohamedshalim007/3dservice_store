 import React, { useState } from "react";

const materials = {
  ABS: ["#000000", "#1E90FF", "#0000FF", "#808080", "#FFA500", "#FFFF00", "#00FFFF"],
  ASA: ["#000000", "#FFFFFF", "#C0C0C0", "#FF4500", "#32CD32", "#0000FF", "#FFFF00"],
  Engineering: ["#000000"],
  PETG: ["#000000", "#0000FF", "#FFD700", "#FFFFE0", "#FFA500"],
  PLA: ["#000000", "#FFA500", "#0000FF", "#008000", "#FFFF00", "#FF0000", "#800080", "#A52A2A"],
  "PLA Glass": ["#FFFF00", "#FFC0CB", "#FF69B4"],
  "TPU Flexible": ["#FF0000", "#000000", "#808080", "#FFA500", "#00FF00", "#00FFFF"],
  ePLA: ["#FFFFFF", "#000000", "#1E90FF", "#808080", "#D2B48C"],
};

function ColorSelector({ onSelect }) {
  const [selected, setSelected] = useState({ material: "PLA", color: materials.PLA[1] });

  const pick = (material, color) => {
    setSelected({ material, color });
    if (onSelect) onSelect({ material, color });
  };

  return (
    <div className="mt-4">
      <h3 className="font-semibold mb-2">Select Material & Color:</h3>

      <div className="space-y-4 max-h-48 overflow-auto pr-2">
        {Object.keys(materials).map((material) => (
          <div key={material}>
            <p className="font-medium mb-1">{material}</p>
            <div className="flex flex-wrap gap-2">
              {materials[material].map((color, i) => (
                <button
                  key={i}
                  onClick={() => pick(material, color)}
                  className={`w-8 h-8 rounded cursor-pointer border-2 ${selected.material === material && selected.color === color ? "border-black" : "border-gray-300"}`}
                  style={{ backgroundColor: color }}
                  aria-label={`${material} ${color}`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {selected.material && selected.color && (
        <p className="mt-4">
          ✅ Selected: <b>{selected.material}</b> –{" "}
          <span style={{ display: "inline-block", width: "16px", height: "16px", backgroundColor: selected.color, border: "1px solid #000", marginLeft: "6px" }} />
        </p>
      )}
    </div>
  );
}

export default ColorSelector;
