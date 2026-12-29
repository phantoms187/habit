import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import Button from "../Button";
import Card from "../Card";
import TextArea from "../TextArea";
import TextInput from "../TextInput";
import { formatLocalIsoDate } from "../../utils/localDate";
import { Form, Panel } from "./JournalDailyEntry.styles";

const emptyEntry = { title: "", body: "" };
const FORM_ID = "journal-entry-form";

const dayCardTitle = (isoDate) =>
  formatLocalIsoDate(isoDate, { weekday: "short", month: "short", day: "numeric" });

const JournalDailyEntry = ({ date, entry, saving = false, onSave }) => {
  const [form, setForm] = useState(() => ({
    title: entry?.title || "",
    body: entry?.body || ""
  }));

  useEffect(() => {
    setForm({
      title: entry?.title || "",
      body: entry?.body || ""
    });
  }, [date, entry?.title, entry?.body]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave({ title: form.title.trim(), body: form.body });
  };

  const dirty =
    form.title !== (entry?.title || "") || form.body !== (entry?.body || emptyEntry.body);

  return (
    <Panel>
      <Card
        title={dayCardTitle(date)}
        flushHeader
        headerAction={
          <Button type="submit" form={FORM_ID} dirty={dirty} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        }
      >
        <Form id={FORM_ID} onSubmit={handleSubmit}>
          <TextInput
            id="journal-title"
            label="Title"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Name this day"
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

JournalDailyEntry.propTypes = {
  date: PropTypes.string.isRequired,
  entry: PropTypes.shape({
    title: PropTypes.string,
    body: PropTypes.string
  }),
  saving: PropTypes.bool,
  onSave: PropTypes.func.isRequired
};

export default JournalDailyEntry;
