import Note from "../models/Note.js";

export const renderNoteForm = (req, res) => res.render("notes/new-note");

export const createNewNote = async (req, res) => {
  const { title, description } = req.body;
  const errors = [];

  if (!title) {
    errors.push({ text: "Please Write a Title." });
  }
  if (!description) {
    errors.push({ text: "Please Write a Description" });
  }
   // Validar máximo de caracteres
  if (title && title.length > 50) {
    errors.push({ text: "The title cannot exceed 50 characters." });
  }

  if (description && description.length > 200) {
    errors.push({ text: "The description cannot exceed 200 characters." });
  }

  if (errors.length > 0)
    return res.render("notes/new-note", {
      errors,
      title,
      description,
    });

   

  const newNote = new Note({ title, description });
  newNote.user = req.user.id;
  await newNote.save();
  req.flash("success_msg", "Note Added Successfully");
  res.redirect("/notes");
};

export const renderNotes = async (req, res) => {
  const notes = await Note.find({ user: req.user.id })
    .sort({ date: "desc" })
    .lean();
  res.render("notes/all-notes", { notes });
};

export const renderEditForm = async (req, res) => {
  const note = await Note.findById(req.params.id).lean();
  if (note.user != req.user.id) {
    req.flash("error_msg", "Not Authorized");
    return res.redirect("/notes");
  }
  res.render("notes/edit-note", { note });
};

export const updateNote = async (req, res) => {
  const { title, description } = req.body;
  const errors = [];

  // Validar campos vacíos
  if (!title) {
    errors.push({ text: "Please Write a Title." });
  }

  if (!description) {
    errors.push({ text: "Please Write a Description." });
  }

  // Validar máximo de caracteres
  if (title && title.length > 50) {
    errors.push({ text: "The title cannot exceed 50 characters." });
  }

  if (description && description.length > 200) {
    errors.push({ text: "The description cannot exceed 200 characters." });
  }

  // Si hay errores
  if (errors.length > 0)
    return res.render("notes/edit-note", {
      errors,
      note: {
        title,
        description,
      },
    });

  // Actualizar la nota
  await Note.findByIdAndUpdate(req.params.id, { title, description });

  req.flash("success_msg", "Note Updated Successfully");
  res.redirect("/notes");
};

export const deleteNote = async (req, res) => {
  await Note.findByIdAndDelete(req.params.id);
  req.flash("success_msg", "Note Deleted Successfully");
  res.redirect("/notes");
};
