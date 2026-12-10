import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import { useConfirmDelete } from "../ConfirmDialog";
import { Input } from "../TextInput/TextInput.styles";
import { isLocalIsoDate, localIsoDate } from "../../utils/localDate";
import { calendarDaysUntil, formatDaysUntilLine } from "./daysUntilMath";
import { loadDaysUntilEntries, saveDaysUntilEntries } from "./daysUntilStorage";
import {
  AddAction,
  AddLabel,
  AddToggleWrap,
  CloseLabel,
  Control,
  EditButton,
  Empty,
  FadeForm,
  Line,
  Row,
  RowActions,
  Stack
} from "./DaysUntilCard.styles";

const DEFAULT_EMPTY = "No countdown dates yet.";
const DEFAULT_STORAGE = { load: loadDaysUntilEntries, save: saveDaysUntilEntries };

const nextId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const DaysUntilCard = ({
  fromDate,
  showAdd = false,
  empty = DEFAULT_EMPTY,
  storage = DEFAULT_STORAGE
}) => {
  const titleRef = useRef(null);
  const { requestDelete, dialog } = useConfirmDelete();
  const [entries, setEntries] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");

  const today = fromDate && isLocalIsoDate(fromDate) ? fromDate : localIsoDate();

  useEffect(() => {
    setEntries(storage.load());
  }, [storage]);

  useEffect(() => {
    if (!showAdd) {
      setFormOpen(false);
      setEditingId(null);
      setTitle("");
      setDate("");
    }
  }, [showAdd]);

  useEffect(() => {
    if (formOpen) titleRef.current?.focus();
  }, [formOpen, editingId]);

  const persist = (updater) => {
    setEntries((current) => {
      const next = typeof updater === "function" ? updater(current) : updater;
      return storage.save(next);
    });
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setTitle("");
    setDate("");
  };

  const openAdd = () => {
    setEditingId(null);
    setTitle("");
    setDate("");
    setFormOpen(true);
  };

  const openEdit = (entry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setDate(entry.date);
    setFormOpen(true);
  };

  const toggleAdd = () => {
    if (formOpen && !editingId) closeForm();
    else if (formOpen && editingId) closeForm();
    else openAdd();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextTitle = title.trim();
    const nextDate = date.trim();
    if (!nextTitle || !isLocalIsoDate(nextDate)) return;

    if (editingId) {
      persist((current) =>
        current.map((entry) =>
          entry.id === editingId ? { ...entry, title: nextTitle, date: nextDate } : entry
        )
      );
    } else {
      persist((current) => [...current, { id: nextId(), title: nextTitle, date: nextDate }]);
    }
    closeForm();
  };

  const removeEntry = (entry) => {
    persist((current) => current.filter((item) => item.id !== entry.id));
    if (editingId === entry.id) closeForm();
  };

  return (
    <>
      <Card
        title="Days until"
        titleBump
        empty={entries.length === 0 && !formOpen}
        headerAction={
          showAdd ? (
            <AddAction>
              <AddLabel
                type="button"
                $hidden={formOpen}
                tabIndex={formOpen ? -1 : 0}
                aria-hidden={formOpen || undefined}
                onClick={openAdd}
              >
                Add countdown
              </AddLabel>
              <CloseLabel
                type="button"
                $hidden={!formOpen}
                tabIndex={formOpen ? 0 : -1}
                aria-hidden={!formOpen || undefined}
                onClick={closeForm}
              >
                close
              </CloseLabel>
              <AddToggleWrap $open={formOpen}>
                <Button
                  type="button"
                  variant="icon"
                  aria-label={formOpen ? "close" : "Add countdown"}
                  aria-expanded={formOpen}
                  onClick={toggleAdd}
                >
                  +
                </Button>
              </AddToggleWrap>
            </AddAction>
          ) : null
        }
      >
        {entries.length === 0 && empty ? <Empty>{empty}</Empty> : null}
        {entries.length > 0 ? (
          <Stack>
            {entries.map((entry) => {
              const days = calendarDaysUntil(today, entry.date);
              const line = formatDaysUntilLine(entry.title, days);
              return (
                <Row key={entry.id}>
                  <Line>{line}</Line>
                  {showAdd ? (
                    <RowActions>
                      <EditButton type="button" onClick={() => openEdit(entry)}>
                        Edit
                      </EditButton>
                      <Button
                        variant="remove"
                        aria-label={`Remove ${entry.title}`}
                        onClick={() => requestDelete(entry.title, () => removeEntry(entry))}
                      >
                        ×
                      </Button>
                    </RowActions>
                  ) : null}
                </Row>
              );
            })}
          </Stack>
        ) : null}
        <FadeForm $open={formOpen} onSubmit={handleSubmit} aria-hidden={!formOpen}>
          <Control>
            <Input
              ref={titleRef}
              id="days-until-title"
              aria-label="Countdown title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What's the date for?"
              tabIndex={formOpen ? 0 : -1}
            />
          </Control>
          <Control>
            <Input
              id="days-until-date"
              type="date"
              aria-label="Countdown date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              tabIndex={formOpen ? 0 : -1}
            />
            <Button
              type="submit"
              variant="icon"
              aria-label="Save countdown"
              tabIndex={formOpen ? 0 : -1}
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

DaysUntilCard.propTypes = {
  /** Local YYYY-MM-DD to count from (defaults to today). */
  fromDate: PropTypes.string,
  showAdd: PropTypes.bool,
  empty: PropTypes.string,
  storage: PropTypes.shape({
    load: PropTypes.func.isRequired,
    save: PropTypes.func.isRequired
  })
};

export default DaysUntilCard;
