import Note from '../models/Note.js';

const getNotes = async (req, res) => {
    const notes = await Note.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json(notes);
};

const createNote = async (req, res) => {
    const { title, content } = req.body;

    if (!title || !content) {
        return res.status(400).json({ message: 'Please add a title and content' });
    }

    const note = new Note({
        owner: req.user._id,
        title,
        content,
    });

    const createdNote = await note.save();
    res.status(201).json(createdNote);
};

const updateNote = async (req, res) => {
    const { title, content } = req.body;

    const note = await Note.findById(req.params.id);

    if (note) {
        if (note.owner.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized to update this note' });
        }

        note.title = title || note.title;
        note.content = content || note.content;

        const updatedNote = await note.save();
        res.json(updatedNote);
    } else {
        res.status(404).json({ message: 'Note not found' });
    }
};

const deleteNote = async (req, res) => {
    const note = await Note.findById(req.params.id);

    if (note) {
        if (note.owner.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized to delete this note' });
        }
        
        await Note.deleteOne({ _id: note._id });
        res.json({ message: 'Note removed' });
    } else {
        res.status(404).json({ message: 'Note not found' });
    }
};

export { getNotes, createNote, updateNote, deleteNote };