const express = require("express");
const { requireAuth } = require("../middlewares/auth");
const { validate } = require("../middlewares/validate");
const { createNoteSchema, updateNoteSchema } = require("../schemas/note.schema");
const { createNote, getNotes, getNoteById, updateNote, deleteNote } = require("../controllers/note.controller");

const router = express.Router();

router.use(requireAuth);
router.post("/", validate(createNoteSchema), createNote);
router.get("/", getNotes);
router.get("/:id", getNoteById);
router.put("/:id", validate(updateNoteSchema), updateNote);
router.delete("/:id", deleteNote);

module.exports = router;
