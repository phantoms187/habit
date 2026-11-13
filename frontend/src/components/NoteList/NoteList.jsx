import { useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import NoteCard from "../NoteCard";
import TextArea from "../TextArea";
import TextInput from "../TextInput";
import { Empty, Form, Stack } from "./NoteList.styles";

const emptyForm = { title: "", body: "" };

const NoteList = ({ notes, onAdd, onDelete }) => {
  const [form, setForm] = useState(emptyForm);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.body.trim()) return;
    onAdd({ title: form.title.trim(), body: form.body.trim() });
    setForm(emptyForm);
  };

  return (
    <Card title="Notes" subtitle="Leave a trail for tomorrow">
      {notes.length === 0 ? (
        <Empty>No notes yet. Capture something small.</Empty>
      ) : (
        <Stack>
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} onDelete={onDelete} />
          ))}
        </Stack>
      )}
      <Form onSubmit={handleSubmit}>
        <TextInput
          id="note-title"
          label="Title"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Optional heading"
        />
        <TextArea
          id="note-body"
          label="Note"
          name="body"
          value={form.body}
          onChange={handleChange}
          placeholder="What do you want to remember?"
        />
        <Button type="submit">Save note</Button>
      </Form>
    </Card>
  );
};

NoteList.propTypes = {
  notes: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string,
      body: PropTypes.string.isRequired
    })
  ).isRequired,
  onAdd: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
};

export default NoteList;
