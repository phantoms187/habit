import { useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import ScheduleItem from "../ScheduleItem";
import TextInput from "../TextInput";
import { Empty, Form, List, TimeRow } from "./ScheduleList.styles";

const emptyForm = { title: "", starts_at: "", ends_at: "" };

const ScheduleList = ({ items, onAdd, onDelete }) => {
  const [form, setForm] = useState(emptyForm);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.starts_at) return;
    onAdd({
      title: form.title.trim(),
      starts_at: form.starts_at,
      ends_at: form.ends_at || null
    });
    setForm(emptyForm);
  };

  return (
    <Card title="Daily schedule" subtitle="Give the day a gentle shape">
      {items.length === 0 ? (
        <Empty>Nothing scheduled yet.</Empty>
      ) : (
        <List>
          {items.map((item) => (
            <ScheduleItem key={item.id} item={item} onDelete={onDelete} />
          ))}
        </List>
      )}
      <Form onSubmit={handleSubmit}>
        <TextInput
          id="schedule-title"
          label="Block title"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Walk, cook, rest"
        />
        <TimeRow>
          <TextInput
            id="schedule-start"
            label="Starts"
            name="starts_at"
            type="time"
            value={form.starts_at}
            onChange={handleChange}
            required
          />
          <TextInput
            id="schedule-end"
            label="Ends"
            name="ends_at"
            type="time"
            value={form.ends_at}
            onChange={handleChange}
          />
        </TimeRow>
        <Button type="submit">Add block</Button>
      </Form>
    </Card>
  );
};

ScheduleList.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
      starts_at: PropTypes.string.isRequired,
      ends_at: PropTypes.string
    })
  ).isRequired,
  onAdd: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
};

export default ScheduleList;
