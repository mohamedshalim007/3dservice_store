 import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import ModelUploader from "./components/ModelUploader";
import OrderForm from "./components/OrderForm";

function App() {
  const [fileUrl, setFileUrl] = useState(null);
  const [fileDetails, setFileDetails] = useState(null);
  const [file, setFile] = useState(null);

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            <ModelUploader
              onUpload={(url, details, selectedFile) => {
                setFileUrl(url);
                setFileDetails(details);
                setFile(selectedFile);
              }}
            />
          }
        />
        <Route
          path="/order"
          element={
            fileUrl ? (
              <OrderForm fileUrl={fileUrl} fileDetails={fileDetails} file={file} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
