import React, { useState, useEffect, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import axios from "axios";
import ColorSelector from "./ColorSelector";
import ModelPreview from "./ModelPreview";
import LocalPreview from "./LocalPreview";

function OrderForm({ fileUrl, fileDetails, file }) {
  const [formData, setFormData] = useState({
    material: "PLA",
    color: "",
    infill: "20%",
    quality: "0.2 mm Standard Quality",
    name: "",
    email: "",
  });

  const [weight, setWeight] = useState(null);
  const [cost, setCost] = useState(null);
  const [result, setResult] = useState(null);

  const printQualityOptions = [
    "0.2 mm Standard Quality",
    "0.15 mm Medium Quality",
    "0.1 mm High Quality",
    "0.15 Standard Quality + 0.25 mm Nozzle",
    "0.2 mm Standard Quality + 0.6mm Nozzle",
  ];

  const infillOptions = [
    "10%",
    "15%",
    "20%",
    "30%",
    "40%",
    "50%",
    "60%",
    "70%",
    "80%",
    "90%",
  ];

  const handleChange = (e) => {
    const updatedData = { ...formData, [e.target.name]: e.target.value };
    setFormData(updatedData);
  };

  const handleColorSelect = ({ material, color }) => {
    const updatedData = { ...formData, material, color };
    setFormData(updatedData);
  };

  // Called by LocalPreview to supply calculated weight
  const handleCalculate = ({ volume, weight }) => {
    setWeight(weight);
  };

  useEffect(() => {
    const calculateCost = async () => {
      if (!weight) return;
      try {
        const res = await axios.post("http://localhost:5000/api/order", {
          material: formData.material,
          infill: formData.infill,
          quality: formData.quality,
          weight: weight,
        });
        setCost(res.data);
      } catch (err) {
        console.error("Cost calculation error:", err);
      }
    };
    calculateCost();
  }, [formData, weight]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!weight || !cost) {
      setResult("Please wait until the weight and cost are calculated.");
      return;
    }
    setResult(
      `Order placed! File: ${fileDetails?.name || "Unknown"}, Material: ${
        formData.material
      }, Color: ${formData.color || "Default"}, Infill: ${
        formData.infill
      }, Quality: ${formData.quality}, Weight: ${Number(weight).toFixed(
        2
      )} g, Cost: $${cost.costUSD} / ₹${cost.costINR}`
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <h1 className="text-4xl font-bold text-center">
        Place Your 3D Printing Order
      </h1>

      <div className="flex flex-col md:flex-row gap-10 bg-gray-100 p-6 rounded-3xl shadow-2xl">
        {(file || fileUrl) && (
          <div className="w-full md:w-1/2 h-[500px] rounded-2xl shadow-xl border border-gray-200 overflow-hidden bg-white">
            <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
              <ambientLight intensity={0.7} />
              <directionalLight position={[10, 10, 5]} intensity={1.2} />
              <Suspense fallback={<Html center>Loading 3D Model...</Html>}>
                {!fileUrl && file && (
                  <LocalPreview
                    file={file}
                    material={formData.material}
                    color={formData.color || "#ff6600"}
                    onCalculate={handleCalculate}
                  />
                )}
                {fileUrl && (
                  <ModelPreview
                    fileUrl={fileUrl}
                    color={formData.color || "#ff6600"}
                    material={formData.material}
                    onCalculate={handleCalculate}
                  />
                )}
              </Suspense>
              <OrbitControls
                autoRotate
                autoRotateSpeed={1.5}
                enableZoom
                enableRotate
                enablePan
              />
            </Canvas>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="w-full md:w-1/2 bg-white p-8 rounded-3xl shadow-2xl space-y-6 border border-gray-200"
        >
          <h2 className="text-3xl font-bold border-b-2 pb-2">Order Details</h2>

          <div>
            <label className="block font-semibold mb-2">Print Quality</label>
            <select
              name="quality"
              value={formData.quality}
              onChange={handleChange}
              className="w-full p-3 border rounded-xl"
            >
              {printQualityOptions.map((opt, i) => (
                <option key={i} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <ColorSelector onSelect={handleColorSelect} />

          <div>
            <label className="block font-semibold mb-2">Infill</label>
            <select
              name="infill"
              value={formData.infill}
              onChange={handleChange}
              className="w-full p-3 border rounded-xl"
            >
              {infillOptions.map((opt, i) => (
                <option key={i} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-2">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter full name"
              className="w-full p-3 border rounded-xl"
            />
          </div>

          <div>
            <label className="block font-semibold mb-2">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter email"
              className="w-full p-3 border rounded-xl"
            />
          </div>
          <p>Estimate cost</p>
          {weight && cost && (
            <div className="p-4 bg-green-100 rounded-xl text-center">
              <p>Weight: {Number(weight).toFixed(2)} g</p>
              <p>Cost (USD): ${cost.costUSD}</p>
              <p>Cost (INR): ₹{cost.costINR}</p>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition"
          >
            Place Order
          </button>

          {result && (
            <div className="mt-4 p-4 bg-green-100 text-green-800 rounded-xl border border-green-300">
              {result}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default OrderForm;
