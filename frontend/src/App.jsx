import { useState, useEffect } from 'react';
import axios from 'axios';
import ReactQuill from 'react-quill';
import Quill from 'quill';
import 'react-quill/dist/quill.snow.css';
import DrawingCanvas from './DrawingCanvas';
import './App.css';

const API = 'http://localhost:5000/api/notes';

// Register extra sizes
const Size = Quill.import('attributors/style/size');
Size.whitelist = ['10px', '12px', '14px', '16px', '18px', '24px', '32px', '48px'];
Quill.register(Size, true);

// Register extra fonts
const Font = Quill.import('attributors/style/font');
Font.whitelist = [
  'sans-serif',
  'serif',
  'monospace',
  'cursive',
  'arial',
  'georgia',
  'courier',
  'comic-sans',
];
Quill.register(Font, true);

const colorPalette = [
  '#000000', '#4d4d4d', '#808080', '#b3b3b3', '#ffffff',
  '#e60000', '#ff9900', '#ffff00', '#008a00', '#0066cc',
  '#9933ff', '#facccc', '#ffebcc', '#ffffcc', '#cce8cc',
  '#cce0f5', '#ebd6ff', '#bbbbbb', '#f06666', '#ffc266',
  '#ffff66', '#66b966', '#66a3e0', '#c285ff',
];

const quillModules = {
  toolbar: [
    [{ font: Font.whitelist }],
    [{ size: Size.whitelist }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ color: colorPalette }, { background: colorPalette }],
    [{ align: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['blockquote', 'code-block'],
    ['link', 'image'],
    ['clean'],
  ],
};

function App() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [activeNote, setActiveNote] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [showDrawing, setShowDrawing] = useState(false);

  const fetchNotes = async (query = '') => {
    const res = await axios.get(API, { params: query ? { search: query } : {} });
    setNotes(res.data);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchNotes();
  }, []);

  useEffect(() => {
    const delay = setTimeout(() => fetchNotes(search), 300);
    return () => clearTimeout(delay);
  }, [search]);

  const resetEditor = () => {
    setActiveNote(null);
    setTitle('');
    setContent('');
    setTagsInput('');
  };

  const selectNote = (note) => {
    setActiveNote(note);
    setTitle(note.title);
    setContent(note.content);
    setTagsInput(note.tags.join(', '));
  };

  const saveNote = async () => {
    if (!title.trim()) return alert('Title is required');
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (activeNote) {
      await axios.put(`${API}/${activeNote._id}`, { title, content, tags });
    } else {
      await axios.post(API, { title, content, tags });
    }
    resetEditor();
    fetchNotes(search);
  };

  const deleteNote = async (id) => {
    if (!confirm('Delete this note?')) return;
    await axios.delete(`${API}/${id}`);
    if (activeNote?._id === id) resetEditor();
    fetchNotes(search);
  };

  const togglePin = async (id) => {
    await axios.patch(`${API}/${id}/pin`);
    fetchNotes(search);
  };

  const insertDrawing = (dataUrl) => {
    setContent((prev) => prev + `<p><img src="${dataUrl}" style="max-width:100%;" /></p>`);
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <input
          className="search-box"
          placeholder="Search notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="button" className="new-btn" onClick={resetEditor}>
          + New Note
        </button>
        <ul className="note-list">
          {notes.map((note) => (
            <li
              key={note._id}
              className={activeNote?._id === note._id ? 'active' : ''}
              onClick={() => selectNote(note)}
            >
              <div className="note-item-header">
                <span>{note.pinned ? '📌 ' : ''}{note.title}</span>
              </div>
              <div className="tags">
                {note.tags.map((t) => (
                  <span key={t} className="tag">{t}</span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </aside>

      <main className="editor">
        <input
          className="title-input"
          placeholder="Note title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="tags-input"
          placeholder="Tags (comma separated)"
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
        />

        <ReactQuill
          theme="snow"
          value={content}
          onChange={setContent}
          modules={quillModules}
        />

        <div className="actions">
          <button type="button" onClick={saveNote}>
            {activeNote ? 'Update' : 'Save'}
          </button>
          <button type="button" onClick={() => setShowDrawing(true)}>
            🖊️ Draw
          </button>
          {activeNote && (
            <>
              <button type="button" onClick={() => togglePin(activeNote._id)}>
                {activeNote.pinned ? 'Unpin' : 'Pin'}
              </button>
              <button
                type="button"
                className="danger"
                onClick={() => deleteNote(activeNote._id)}
              >
                Delete
              </button>
            </>
          )}
        </div>

        {showDrawing && (
          <DrawingCanvas
            onInsert={insertDrawing}
            onClose={() => setShowDrawing(false)}
          />
        )}
      </main>
    </div>
  );
}

export default App;