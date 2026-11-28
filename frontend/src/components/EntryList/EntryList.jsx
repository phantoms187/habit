import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import { useConfirmDelete } from "../ConfirmDialog";
import { Input } from "../TextInput/TextInput.styles";
import {
  AddAction,
  AddLabel,
  AddToggleWrap,
  CloseLabel,
  Control,
  Empty,
  FadeForm,
  Row,
  Stack,
  Title
} from "./EntryList.styles";

const EntryList = ({
  id,
  title,
  subtitle,
  empty,
  fieldLabel,
  addLabel,
  placeholder,
  items,
  onAdd,
  onDelete
}) => {
  const [adding, setAdding] = useState(() => items.length === 0);
  const [value, setValue] = useState("");
  const inputRef = useRef(null);
  const prevCount = useRef(items.length);
  const { requestDelete, dialog } = useConfirmDelete();

  useEffect(() => {
    const count = items.length;
    if (count === 0 && prevCount.current > 0) setAdding(true);
    if (count > 0 && prevCount.current === 0) setAdding(false);
    prevCount.current = count;
  }, [items.length]);

  useEffect(() => {
    if (adding) inputRef.current?.focus();
  }, [adding]);

  const closeAdd = () => {
    setValue("");
    setAdding(false);
  };

  const toggleAdd = () => {
    if (adding) closeAdd();
    else setAdding(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextValue = value.trim();
    if (!nextValue) return;
    onAdd(nextValue);
    closeAdd();
  };

  return (
    <>
      <Card
        title={title}
        subtitle={subtitle}
        titleBump
        empty={items.length === 0 && !adding}
        headerAction={
          <AddAction>
            <AddLabel
              type="button"
              $hidden={adding}
              tabIndex={adding ? -1 : 0}
              aria-hidden={adding || undefined}
              onClick={toggleAdd}
            >
              {addLabel}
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
                aria-label={adding ? "close" : addLabel}
                aria-expanded={adding}
                onClick={toggleAdd}
              >
                +
              </Button>
            </AddToggleWrap>
          </AddAction>
        }
      >
        {items.length === 0 ? <Empty>{empty}</Empty> : null}
        {items.length > 0 ? (
          <Stack>
            {items.map((item) => (
              <Row key={item.id}>
                <Title>{item.title}</Title>
                <Button
                  variant="remove"
                  aria-label="Remove"
                  onClick={() => requestDelete(item.title, () => onDelete(item))}
                >
                  ×
                </Button>
              </Row>
            ))}
          </Stack>
        ) : null}
        <FadeForm $open={adding} onSubmit={handleSubmit} aria-hidden={!adding}>
          <Control>
            <Input
              ref={inputRef}
              id={id}
              aria-label={fieldLabel}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder={placeholder}
              tabIndex={adding ? 0 : -1}
            />
            <Button
              type="submit"
              variant="icon"
              aria-label={`Save ${fieldLabel}`}
              tabIndex={adding ? 0 : -1}
            >
              ✓
            </Button>
          </Control>
        </FadeForm>
      </Card>
      {dialog}
    </>
  );
};

EntryList.propTypes = {
  id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  empty: PropTypes.string.isRequired,
  fieldLabel: PropTypes.string.isRequired,
  addLabel: PropTypes.string.isRequired,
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
