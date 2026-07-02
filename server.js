import express from "express";
import cors from "cors";
import { JSONFilePreset } from "lowdb/node";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

const db = await JSONFilePreset("spip.db.json", { parcours: [] });

app.get("/", (req, res) => {
  res.json({ message: "Serveur Spip en ligne", heure: new Date().toISOString() });
});

app.get("/parcours", (req, res) => {
  const liste = [...db.data.parcours].sort((a, b) => (b.id || 0) - (a.id || 0));
  res.json(liste);
});

app.get("/parcours/:id", (req, res) => {
  const p = db.data.parcours.find((x) => String(x.id) === String(req.params.id));
  if (!p) return res.status(404).json({ erreur: "Parcours introuvable" });
  res.json(p);
});

app.post("/parcours", async (req, res) => {
  try {
    const p = req.body;
    const nouveau = {
      id: Date.now(),
      nom: p.nom || "Parcours sans nom",
      date: p.date || new Date().toLocaleString("fr-CA"),
      pas: p.pas || 0,
      tuiles: p.tuiles || [],
      markers: p.markers || [],
      etages: p.etages || [],
      transitions: p.transitions || [],
      cree_le: new Date().toISOString(),
    };
    db.data.parcours.push(nouveau);
    await db.write();
    res.status(201).json(nouveau);
  } catch (e) {
    res.status(500).json({ erreur: e.message });
  }
});

app.delete("/parcours/:id", async (req, res) => {
  const avant = db.data.parcours.length;
  db.data.parcours = db.data.parcours.filter((x) => String(x.id) !== String(req.params.id));
  if (db.data.parcours.length === avant) {
    return res.status(404).json({ erreur: "Parcours introuvable" });
  }
  await db.write();
  res.json({ supprime: true });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("=====================================");
  console.log(" Serveur Spip demarre");
  console.log(" Local    : http://localhost:" + PORT);
  console.log(" Reseau   : http://<TON-IP-LOCALE>:" + PORT);
  console.log("=====================================");
});
