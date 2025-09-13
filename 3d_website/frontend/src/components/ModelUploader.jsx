 import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import LocalPreview from "./LocalPreview";
import ModelPreview from "./ModelPreview";

function ModelUploader({ onUpload }) {
  const [file, setFile] = useState(null);
  const [fileDetails, setFileDetails] = useState(null);
  const [fileUrl, setFileUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setFileDetails({
      name: selectedFile.name,
      size: selectedFile.size > 1024 * 1024
        ? (selectedFile.size / (1024 * 1024)).toFixed(2) + " MB"
        : (selectedFile.size / 1024).toFixed(2) + " KB",
      format: selectedFile.name.split(".").pop().toUpperCase(),
      uploaded: new Date().toLocaleString(),
    });
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);

    const fd = new FormData();
    fd.append("model", file);

    try {
      const res = await axios.post("http://localhost:5000/api/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Upload successful!");
      setFileUrl(res.data.fileUrl);
      onUpload(res.data.fileUrl, fileDetails, file);
      navigate("/order");
    } catch (err) {
      console.error("Upload failed:", err);
      alert("Failed to upload model.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <h1 className="text-4xl font-bold text-center text-gray-800">3D Model Uploader</h1>

      <div className="flex flex-col md:flex-row gap-8 bg-white shadow-2xl rounded-3xl overflow-hidden border border-gray-200 p-6">
        <div className="w-full md:w-1/2 h-[450px] rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
            <ambientLight intensity={0.7} />
            <directionalLight position={[10, 10, 5]} intensity={1.2} />
            <React.Suspense fallback={<Html center><p className="text-gray-500 font-medium">Loading 3D Model...</p></Html>}>
              {!fileUrl && file && <LocalPreview file={file} color="#ff6600" />}
              {fileUrl && <ModelPreview fileUrl={fileUrl} color="#ff6600" />}
            </React.Suspense>
            <OrbitControls autoRotate autoRotateSpeed={1.5} enableZoom enableRotate enablePan />
          </Canvas>
        </div>

        <div className="w-full md:w-1/2 flex flex-col justify-between space-y-6">
          <div className="p-6 border-2 border-dashed rounded-2xl text-center hover:border-blue-500 transition cursor-pointer">
            <input
              type="file"
              accept=".stl"
              onChange={handleFileChange}
              className="hidden"
              id="model-upload"
            />
            <label htmlFor="model-upload" className="cursor-pointer text-lg font-medium">
              {file ? file.name : "Click to select your 3D model (.stl)"}
            </label>

            {fileDetails && (
              <div className="mt-4 text-left space-y-1 text-gray-600">
                <p><b>Size:</b> {fileDetails.size}</p>
                <p><b>Format:</b> {fileDetails.format}</p>
                <p><b>Uploaded:</b> {fileDetails.uploaded}</p>
              </div>
            )}
          </div>

          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className={`w-full py-4 rounded-2xl font-bold text-white text-lg transition shadow-lg ${
              file ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700" : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            {loading ? "Uploading..." : "Upload & Order To Next Process"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ModelUploader;
