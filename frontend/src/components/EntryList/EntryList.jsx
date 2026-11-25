import { useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import { Input } from "../TextInput/TextInput.styles";
import { Control, Empty, FieldLabel, Form, Row, Title } from "./EntryList.styles";

const EntryList = ({ id, title, subtitle, empty, fieldLabel, placeholder, items, onAdd, onDelete }) => {
  const [value, setValue] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextValue = value.trim();
    if (!nextValue) return;
    onAdd(nextValue);
    setValue("");
  };

  return (
    <Card title={title} subtitle={subtitle}>
      {items.length === 0 ? (
        <Empty>{empty}</Empty>
      ) : (
        items.map((item) => (
          <Row key={item.id}>
            <Title>{item.title}</Title>
            <Button variant="remove" aria-label="Remove" onClick={() => onDelete(item)}>
              ×
            </Button>
          </Row>
        ))
      )}
      <Form onSubmit={handleSubmit}>
        <FieldLabel htmlFor={id}>{fieldLabel}</FieldLabel>
        <Control>
          <Input
            id={id}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={placeholder}
          />
          <Button type="submit" variant="icon" aria-label={`Add ${fieldLabel}`}>
            +
          </Button>
        </Control>
      </Form>
    </Card>
  );
};

EntryList.propTypes = {
  id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  empty: PropTypes.string.isRequired,
  fieldLabel: PropTypes.string.isRequired,
  placeholder: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired
    })
  ).isRequired,
  onAdd: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
};

export default EntryList;
