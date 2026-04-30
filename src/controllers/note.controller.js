const { prisma } = require("../lib/prisma");

async function createNote(req, res) {
  const { title, content, completed = false } = req.body;
  const note = await prisma.note.create({
    data: {
      userId: req.user.id,
      title,
      content: content || null,
      completed,
    },
  });
  return res.status(201).json({ code: 201, status: "success", message: "Note created", data: note });
}

async function getNotes(req, res) {
  const notes = await prisma.note.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc" },
  });
  return res.status(200).json({ code: 200, status: "success", data: notes });
}

async function getNoteById(req, res) {
  const note = await prisma.note.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!note) {
    return res.status(404).json({ code: 404, status: "error", message: "Note not found" });
  }
  return res.status(200).json({ code: 200, status: "success", data: note });
}

async function updateNote(req, res) {
  const existing = await prisma.note.findFirst({
    where: { id: req.params.id, userId: req.user.id },
    select: { id: true },
  });
  if (!existing) {
    return res.status(404).json({ code: 404, status: "error", message: "Note not found" });
  }

  const note = await prisma.note.update({
    where: { id: existing.id },
    data: req.body,
  });
  return res.status(200).json({ code: 200, status: "success", message: "Note updated", data: note });
}

async function deleteNote(req, res) {
  const existing = await prisma.note.findFirst({
    where: { id: req.params.id, userId: req.user.id },
    select: { id: true },
  });
  if (!existing) {
    return res.status(404).json({ code: 404, status: "error", message: "Note not found" });
  }

  await prisma.note.delete({ where: { id: existing.id } });
  return res.status(200).json({ code: 200, status: "success", message: "Note deleted" });
}

module.exports = { createNote, getNotes, getNoteById, updateNote, deleteNote };
