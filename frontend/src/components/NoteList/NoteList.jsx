import { useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import { Subtitle as CardSubtitle, Title as CardTitle } from "../Card/Card.styles";
import NoteCard from "../NoteCard";
import TextArea from "../TextArea";
import { Input } from "../TextInput/TextInput.styles";
import { Empty, FieldLabel, Form, Intro, Layout, Stack, TitleField, TitleRow } from "./NoteList.styles";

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
    <Card>
      <Layout>
        <Intro>
          <CardTitle>Notes</CardTitle>
          <CardSubtitle>Leave a trail for tomorrow</CardSubtitle>
          {notes.length === 0 ? <Empty>No notes yet. Capture something small.</Empty> : null}
        </Intro>
        <div>
          {notes.length > 0 ? (
            <Stack>
              {notes.map((note) => (
                <NoteCard key={note.id} note={note} onDelete={onDelete} />
              ))}
            </Stack>
          ) : null}
          <Form onSubmit={handleSubmit}>
            <TitleField>
            <FieldLabel htmlFor="note-title">Title</FieldLabel>
            <TitleRow>
              <Input
                id="note-title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Optional heading"
              />
              <Button type="submit">Save note</Button>
            </TitleRow>
            </TitleField>
            <TextArea
              id="note-body"
              label="Note"
              name="body"
              value={form.body}
              onChange={handleChange}
              placeholder="What do you want to remember?"
            />
          </Form>
        </div>
      </Layout>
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
