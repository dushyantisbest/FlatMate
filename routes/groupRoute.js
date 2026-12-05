import express from "express";
import { bestGroup, factors } from "../utils/groupMatching.js";
import { observeMatch } from "../utils/matchMetrics.js";

const router = express.Router();
const defaults = { sleep: 0, clean: 0, guests: 0, rent: 21000, minutes: 20, budget: 8000, commute: 30 };
router.get("/", (req, res) => res.render("groups", { factors, values: defaults, submitted: false, result: null, formError: null }));

router.post("/", observeMatch("group"), (req, res) => {
  const values = {};
  for (const key of Object.keys(defaults)) {
    const raw = req.body?.[key];
    const lifestyle = factors.some(f => f.key === key);
    const value = Number(raw);
    if (!["string", "number"].includes(typeof raw) || !/^\d+$/.test(String(raw)) ||
        !Number.isSafeInteger(value) || (lifestyle ? value > 2 : value <= 0)) {
      return res.status(400).render("groups", { factors, values: defaults, submitted: false, result: null, formError: "Please enter valid preferences and positive whole numbers." });
    }
    values[key] = value;
  }
  const result = bestGroup({ ...values, name: "You" }, values.rent, values.minutes);
  res.render("groups", { factors, values, submitted: true, result, formError: null });
});

export default router;
