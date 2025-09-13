 import express from "express";
import multer from "multer";
import cors from "cors";
import path from "path";
import fs from "fs";

const app = express();
app.use(cors());
app.use(express.json());

const uploadDir = "./uploads";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// Upload 3D model
app.post("/api/upload", upload.single("model"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  res.json({ fileUrl: `http://localhost:5000/uploads/${req.file.filename}` });
});

// Place order with cost calculation
app.post("/api/order", (req, res) => {
  const { material, infill, quality, weight } = req.body;

  const materialCosts = {
    PLA: 0.05,
    ABS: 0.06,
    PETG: 0.07,
    TPU: 0.08,
    ASA: 0.07,
    "PLA Glass": 0.06,
    Engineering: 0.12,
    ePLA: 0.06,
  };

  const qualityMultiplier = {
    "0.2 mm Standard Quality": 1,
    "0.15 mm Medium Quality": 1.2,
    "0.1 mm High Quality": 1.5,
    "0.15 Standard Quality + 0.25 mm Nozzle": 1.1,
    "0.2 mm Standard Quality + 0.6mm Nozzle": 1.05,
  };

  const infillMultiplier = {
    "10%": 0.5,
    "15%": 0.6,
    "20%": 0.8,
    "30%": 1,
    "40%": 1.1,
    "50%": 1.2,
    "60%": 1.3,
    "70%": 1.4,
    "80%": 1.5,
    "90%": 1.6,
  };

  const baseCost = materialCosts[material] || 0.05;
  const qualityMult = qualityMultiplier[quality] || 1;
  const infillMult = infillMultiplier[infill] || 1;

  const usdCost = baseCost * Number(weight) * qualityMult * infillMult;
  const usdToInrRate = 83;
  const inrCost = usdCost * usdToInrRate;

  res.json({
    success: true,
    weight: parseFloat(weight).toFixed(2),
    costUSD: usdCost.toFixed(2),
    costINR: inrCost.toFixed(2),
  });
});

// Serve uploaded files
app.use("/uploads", express.static("uploads"));

app.listen(5000, () => console.log("🚀 Server running on http://localhost:5000"));
