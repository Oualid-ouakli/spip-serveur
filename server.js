import express from "express";
import cors from "cors";
import pg from "pg";

const { Pool } = pg;
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function initBase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS parcours (
      id          BIGINT PRIMARY KEY,
      nom         TEXT NOT NULL,
      batiment    TEXT,
      categorie   TEXT,
      lat         DOUBLE PRECISION,
      lon         DOUBLE PRECISION,
      date        TEXT,
      pas         INTEGER DEFAULT 0,
      tuiles      JSONB,
      markers     JSONB,
      etages      JSONB,
      transitions JSONB,
      cree_le     TIMESTAMPTZ DEFAULT now()
    )
  `);
  await pool.query(`ALTER TABLE parcours ADD COLUMN IF NOT EXISTS batiment TEXT`);
  await pool.query(`ALTER TABLE parcours ADD COLUMN IF NOT EXISTS categorie TEXT`);
  await pool.query(`ALTER TABLE parcours ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION`);
  await pool.query(`ALTER TABLE parcours ADD COLUMN IF NOT EXISTS lon DOUBLE PRECISION`);
  console.log("Table parcours prete");
}

app.get("/", (req, res) => {
  res.json({ message: "Serveur Spip en ligne", heure: new Date().toISOString() });
});

app.get("/parcours", async (req, res) => {
  try {
    const r = await pool.query("SELECT * FROM parcours ORDER BY cree_le DESC");
    res.json(r.rows);
  } catch (e) {
    res.status(500).json({ erreur: e.message });
  }
});

app.get("/parcours/:id", async (req, res) => {
  try {
    const r = await pool.query("SELECT * FROM parcours WHERE id = $1", [req.params.id]);
    if (r.rows.length === 0) return res.status(404).json({ erreur: "Parcours introuvable" });
    res.json(r.rows[0]);
  } catch (e) {
    res.status(500).json({ erreur: e.message });
  }
});

app.post("/parcours", async (req, res) => {
  try {
    const p = req.body;
    const id = Date.now();
    const r = await pool.query(
      `INSERT INTO parcours (id, nom, batiment, categorie, lat, lon, date, pas, tuiles, markers, etages, transitions)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
      [
        id,
        p.nom || "Parcours sans nom",
        p.batiment || "",
        p.categorie || "",
        p.lat != null ? p.lat : null,
        p.lon != null ? p.lon : null,
        p.date || new Date().toLocaleString("fr-CA"),
        p.pas || 0,
        JSON.stringify(p.tuiles || []),
        JSON.stringify(p.markers || []),
        JSON.stringify(p.etages || []),
        JSON.stringify(p.transitions || []),
      ]
    );
    res.status(201).json(r.rows[0]);
  } catch (e) {
    res.status(500).json({ erreur: e.message });
  }
});

app.delete("/parcours/:id", async (req, res) => {
  try {
    const r = await pool.query("DELETE FROM parcours WHERE id = $1", [req.params.id]);
    if (r.rowCount === 0) return res.status(404).json({ erreur: "Parcours introuvable" });
    res.json({ supprime: true });
  } catch (e) {
    res.status(500).json({ erreur: e.message });
  }
});

initBase()
  .then(() => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log("Serveur Spip demarre sur le port " + PORT);
    });
  })
  .catch((e) => {
    console.error("Erreur au demarrage :", e.message);
    process.exit(1);
  });
