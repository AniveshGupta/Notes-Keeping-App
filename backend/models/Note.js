const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, default: '' }, // stores rich text HTML
    tags: [{ type: String, trim: true }],
    pinned: { type: Boolean, default: false },
  },
  { timestamps: true }
);

NoteSchema.index({ title: 'text', content: 'text', tags: 'text' });

module.exports = mongoose.model('Note', NoteSchema);