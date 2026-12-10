import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import { useConfirmDelete } from "../ConfirmDialog";
import { Input } from "../TextInput/TextInput.styles";
import { isLocalIsoDate, localIsoDate } from "../../utils/localDate";
import { DownArrow, UpArrow } from "./countArrows";
import { decrementCount, incrementCount } from "./timesThisMonthMath";
import { loadTimesThisMonthEntries, saveTimesThisMonthEntries } from "./timesThisMonthStorage";
import {
  AddAction,
  AddLabel,
  AddToggleWrap,
  ArrowButton,
  CloseLabel,
  Control,
  CountControl,
  CountValue,
  EditButton,
  Empty,
  FadeForm,
  Line,
  Row,
  RowActions,
  Stack
} from "./TimesThisMonthCard.styles";

const DEFAULT_EMPTY = "No monthly trackers yet.";
const DEFAULT_STORAGE = {
  load: loadTimesThisMonthEntries,
  save: saveTimesThisMonthEntries
};

const nextId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const TimesThisMonthCard = ({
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

  const today = fromDate && isLocalIsoDate(fromDate) ? fromDate : localIsoDate();

  useEffect(() => {
    setEntries(storage.load(today));
  }, [storage, today]);

  useEffect(() => {
    if (!showAdd) {
      setFormOpen(false);
      setEditingId(null);
      setTitle("");
    }
  }, [showAdd]);

  useEffect(() => {
    if (formOpen) titleRef.current?.focus();
  }, [formOpen, editingId]);

  const persist = (updater) => {
    setEntries((current) => {
      const next = typeof updater === "function" ? updater(current) : updater;
      return storage.save(next, today);
    });
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setTitle("");
  };

  const openAdd = () => {
    setEditingId(null);
    setTitle("");
    setFormOpen(true);
  };

  const openEdit = (entry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setFormOpen(true);
  };

  const toggleAdd = () => {
    if (formOpen) closeForm();
    else openAdd();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextTitle = title.trim();
    if (!nextTitle) return;

    if (editingId) {
      persist((current) =>
        current.map((entry) =>
          entry.id === editingId ? { ...entry, title: nextTitle } : entry
        )
      );
    } else {
      persist((current) => [...current, { id: nextId(), title: nextTitle, count: 0 }]);
    }
    closeForm();
  };

  const removeEntry = (entry) => {
    persist((current) => current.filter((item) => item.id !== entry.id));
    if (editingId === entry.id) closeForm();
  };

  const bumpCount = (entry, direction) => {
    persist((current) =>
      current.map((item) => {
        if (item.id !== entry.id) return item;
        const count =
          direction === "down" ? decrementCount(item.count) : incrementCount(item.count);
        return { ...item, count };
      })
    );
  };

  return (
    <>
      <Card
        title="Times this month"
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
                Add tracker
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
                  aria-label={formOpen ? "close" : "Add tracker"}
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
            {entries.map((entry) => (
              <Row key={entry.id}>
                <Line>{entry.title}</Line>
                <CountControl>
                  <ArrowButton
                    type="button"
                    aria-label={`Decrease ${entry.title} (${entry.count} this month)`}
                    disabled={entry.count <= 0}
                    onClick={() => bumpCount(entry, "down")}
                  >
                    <DownArrow />
                  </ArrowButton>
                  <CountValue aria-label={`${entry.title}: ${entry.count} this month`}>
                    {entry.count}
                  </CountValue>
                  <ArrowButton
                    type="button"
                    aria-label={`Increase ${entry.title} (${entry.count} this month)`}
                    onClick={() => bumpCount(entry, "up")}
                  >
                    <UpArrow />
                  </ArrowButton>
                </CountControl>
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
            ))}
          </Stack>
        ) : null}
        <FadeForm $open={formOpen} onSubmit={handleSubmit} aria-hidden={!formOpen}>
          <Control>
            <Input
              ref={titleRef}
              id="times-this-month-title"
              aria-label="Tracker title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What are you tracking?"
              tabIndex={formOpen ? 0 : -1}
            />
            <Button
              type="submit"
              variant="icon"
              aria-label="Save tracker"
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

TimesThisMonthCard.propTypes = {
  /** Local YYYY-MM-DD used for month-key reset (defaults to today). */
  fromDate: PropTypes.string,
  showAdd: PropTypes.bool,
  empty: PropTypes.string,
  storage: PropTypes.shape({
    load: PropTypes.func.isRequired,
    save: PropTypes.func.isRequired
  })
};

export default TimesThisMonthCard;
