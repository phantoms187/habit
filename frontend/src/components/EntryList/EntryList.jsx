import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import { useConfirmDelete } from "../ConfirmDialog";
import {
  CategoryTag,
  EntryChrome,
  EntryMeta,
  MiniActions,
  ScheduleEntryCard
} from "../ScheduleList/ScheduleList.styles";
import { Input } from "../TextInput/TextInput.styles";
import {
  AddAction,
  AddLabel,
  AddToggleWrap,
  CloseLabel,
  Control,
  Empty,
  ExerciseTitle,
  FadeForm,
  Row,
  Stack,
  Title
} from "./EntryList.styles";

/** Exercise rows reuse locked health category pastel surface + tag chrome. */
const HEALTH_CATEGORY = "health";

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
  onDelete,
  showAdd = true
}) => {
  const [adding, setAdding] = useState(false);
  const [value, setValue] = useState("");
  const inputRef = useRef(null);
  const { requestDelete, dialog } = useConfirmDelete();
  const healthStyle = id === "exercise";

  useEffect(() => {
    if (adding) inputRef.current?.focus();
  }, [adding]);

  const closeAdd = () => {
    setValue("");
    setAdding(false);
  };

  useEffect(() => {
    if (!showAdd) {
      setValue("");
      setAdding(false);
    }
  }, [showAdd]);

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
          showAdd ? (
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
          ) : null
        }
      >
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
        {items.length === 0 && empty ? <Empty>{empty}</Empty> : null}
        {items.length > 0 ? (
          <Stack>
            {items.map((item) =>
              healthStyle ? (
                <ScheduleEntryCard
                  key={item.id}
                  $category={HEALTH_CATEGORY}
                  data-entry-style="health"
                  data-testid="exercise-entry"
                >
                  <EntryChrome>
                    <ExerciseTitle>{item.title}</ExerciseTitle>
                    <MiniActions>
                      <Button
                        variant="remove"
                        aria-label="Remove"
                        onClick={() => requestDelete(item.title, () => onDelete(item))}
                      >
                        ×
                      </Button>
                    </MiniActions>
                  </EntryChrome>
                  <EntryMeta>
                    <CategoryTag $category={HEALTH_CATEGORY}>exercise</CategoryTag>
                  </EntryMeta>
                </ScheduleEntryCard>
              ) : (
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
              )
            )}
          </Stack>
        ) : null}
      </Card>
      {dialog}
    </>
  );
};

EntryList.propTypes = {
  id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  empty: PropTypes.string,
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
  onDelete: PropTypes.func.isRequired,
  showAdd: PropTypes.bool
};

export default EntryList;
