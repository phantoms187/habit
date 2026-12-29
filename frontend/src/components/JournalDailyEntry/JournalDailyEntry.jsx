import PropTypes from "prop-types";
import { useState } from "react";
import Button from "../Button";
import Card from "../Card";
import TextArea from "../TextArea";
import TextInput from "../TextInput";
import { journalTitle } from "../../utils/journalEntries";
import { formatLocalIsoDate } from "../../utils/localDate";
import {
  EditorActions,
  Empty,
  EntryBody,
  EntryHeader,
  EntryList,
  EntryTitle,
  Form,
  Panel,
  SavedEntry
} from "./JournalDailyEntry.styles";

const FORM_ID = "journal-entry-form";

const entryShape = PropTypes.shape({
  id: PropTypes.number,
  title: PropTypes.string,
  body: PropTypes.string
});

const dayCardTitle = (isoDate) =>
  formatLocalIsoDate(isoDate, { weekday: "short", month: "short", day: "numeric" });

const Editor = ({ date, entry, saving, onCancel, onSave }) => {
  const [form, setForm] = useState({ title: entry?.title || "", body: entry?.body || "" });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const hasContent = Boolean(form.title.trim() || form.body.trim());
  const dirty = form.title !== (entry?.title || "") || form.body !== (entry?.body || "");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!hasContent || saving) return;
    onSave({ title: form.title.trim(), body: form.body });
  };

  return (
    <Panel $fill>
      <Card
        title={dayCardTitle(date)}
        flushHeader
        headerAction={
          <EditorActions>
            <Button variant="ghost" compact disabled={saving} onClick={onCancel}>
              Cancel
            </Button>
            <Button
              type="submit"
              form={FORM_ID}
              dirty={dirty && hasContent}
              disabled={saving || !hasContent}
            >
              {saving ? "Saving…" : "Save"}
            </Button>
          </EditorActions>
        }
      >
        <Form id={FORM_ID} onSubmit={handleSubmit}>
          <TextInput
            id="journal-title"
            label="Title"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Name this entry"
            maxLength={200}
            autoFocus
          />
          <TextArea
            id="journal-body"
            label="Entry"
            name="body"
            value={form.body}
            onChange={handleChange}
            placeholder="Write about this day"
          />
        </Form>
      </Card>
    </Panel>
  );
};

Editor.propTypes = {
  date: PropTypes.string.isRequired,
  entry: entryShape,
  saving: PropTypes.bool,
  onCancel: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired
};

/** `editing` is null for the read view, or `{ entry }` while editing (`entry` null for a new entry). */
const JournalDailyEntry = ({
  date,
  entries,
  editing = null,
  loading = false,
  saving = false,
  onEdit,
  onCancel,
  onSave
}) => {
  if (editing) {
    return (
      <Editor
        key={editing.entry?.id ?? "new"}
        date={date}
        entry={editing.entry}
        saving={saving}
        onCancel={onCancel}
        onSave={onSave}
      />
    );
  }

  return (
    <Panel>
      <Card
        title={dayCardTitle(date)}
        flushHeader
        headerAction={
          <Button disabled={loading} onClick={() => onEdit(null)}>
            New entry
          </Button>
        }
      >
        {!loading && entries.length === 0 ? <Empty>No journal entries for this day yet.</Empty> : null}
        {entries.length > 0 ? (
          <EntryList aria-label="Journal entries">
            {entries.map((entry) => (
              <SavedEntry key={entry.id}>
                <article aria-label={journalTitle(entry)}>
                  <EntryHeader>
                    <EntryTitle>{journalTitle(entry)}</EntryTitle>
                    <Button
                      variant="ghost"
                      compact
                      aria-label={`Edit ${journalTitle(entry)}`}
                      onClick={() => onEdit(entry)}
                    >
                      Edit
                    </Button>
                  </EntryHeader>
                  {entry.body ? <EntryBody>{entry.body}</EntryBody> : null}
                </article>
              </SavedEntry>
            ))}
          </EntryList>
        ) : null}
      </Card>
    </Panel>
  );
};

JournalDailyEntry.propTypes = {
  date: PropTypes.string.isRequired,
  entries: PropTypes.arrayOf(entryShape).isRequired,
  editing: PropTypes.shape({ entry: entryShape }),
  loading: PropTypes.bool,
  saving: PropTypes.bool,
  onEdit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired
};

export default JournalDailyEntry;
