import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import NoteCard from "../NoteCard";
import TextArea from "../TextArea";
import { Input } from "../TextInput/TextInput.styles";
import {
  AddAction,
  AddLabel,
  AddToggleWrap,
  CloseLabel,
  Empty,
  FadeForm,
  FieldLabel,
  Stack,
  TitleField,
  TitleRow
} from "./NoteList.styles";

const emptyForm = { title: "", body: "" };
const DEFAULT_EMPTY = "No notes yet. Capture something small.";

const NoteList = ({ notes, onAdd, onDelete, showAdd = true, empty = DEFAULT_EMPTY }) => {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const titleRef = useRef(null);

  useEffect(() => {
    if (adding) titleRef.current?.focus();
  }, [adding]);

  const closeAdd = () => {
    setForm(emptyForm);
    setAdding(false);
  };

  useEffect(() => {
    if (!showAdd) {
      setForm(emptyForm);
      setAdding(false);
    }
  }, [showAdd]);

  const toggleAdd = () => {
    if (adding) closeAdd();
    else setAdding(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.body.trim()) return;
    onAdd({ title: form.title.trim(), body: form.body.trim() });
    closeAdd();
  };

  return (
    <Card
      title="Notes"
      subtitle="Leave a trail for tomorrow"
      titleBump
      empty={notes.length === 0 && !adding}
      headerAction={
        showAdd ? (
          <AddAction>
            <AddLabel
              type="button"
              $hidden={adding}
              tabIndex={adding ? -1 : 0}
              aria-hidden={adding || undefined}
              onClick={toggleAdd}
            >
              Add Note
            </AddLabel>
            <CloseLabel
              type="button"
              $hidden={!adding}
              tabIndex={adding ? 0 : -1}
              aria-hidden={!adding || undefined}
              onClick={toggleAdd}
            >
              close
            </CloseLabel>
            <AddToggleWrap $open={adding}>
              <Button
                type="button"
                variant="icon"
                aria-label={adding ? "close" : "Add Note"}
                aria-expanded={adding}
                onClick={toggleAdd}
              >
                +
              </Button>
            </AddToggleWrap>
          </AddAction>
        ) : null
      }
    >
      {notes.length === 0 && empty ? <Empty>{empty}</Empty> : null}
      {notes.length > 0 ? (
        <Stack>
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} onDelete={onDelete} />
          ))}
        </Stack>
      ) : null}
      <FadeForm $open={adding} onSubmit={handleSubmit} aria-hidden={!adding}>
        <TitleField>
          <FieldLabel htmlFor="note-title">Title</FieldLabel>
          <TitleRow>
            <Input
              ref={titleRef}
              id="note-title"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Optional heading"
              tabIndex={adding ? 0 : -1}
            />
            <Button type="submit" tabIndex={adding ? 0 : -1}>
              Save note
            </Button>
          </TitleRow>
        </TitleField>
        <TextArea
          id="note-body"
          label="Note"
          name="body"
          value={form.body}
          onChange={handleChange}
          placeholder="What do you want to remember?"
          tabIndex={adding ? 0 : -1}
        />
      </FadeForm>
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
  onDelete: PropTypes.func.isRequired,
  showAdd: PropTypes.bool,
  empty: PropTypes.string
};

export default NoteList;
