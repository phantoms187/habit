import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import { useConfirmDelete } from "../ConfirmDialog";
import { Input } from "../TextInput/TextInput.styles";
import { loadDogsEntries, saveDogsEntries } from "./dogsStorage";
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
} from "./DogsCard.styles";

const DEFAULT_EMPTY = "No dog activities yet.";
const DEFAULT_STORAGE = { load: loadDogsEntries, save: saveDogsEntries };

const nextId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const DogsCard = ({ showAdd = false, empty = DEFAULT_EMPTY, storage = DEFAULT_STORAGE }) => {
  const titleRef = useRef(null);
  const { requestDelete, dialog } = useConfirmDelete();
  const [entries, setEntries] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");

  useEffect(() => {
    setEntries(storage.load());
  }, [storage]);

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
      return storage.save(next);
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
      persist((current) => [...current, { id: nextId(), title: nextTitle }]);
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
        title="Dogs"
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
                Add activity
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
                  aria-label={formOpen ? "close" : "Add activity"}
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
              id="dogs-activity-title"
              aria-label="Dog activity title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What are the dogs doing?"
              tabIndex={formOpen ? 0 : -1}
            />
            <Button
              type="submit"
              variant="icon"
              aria-label="Save activity"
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

DogsCard.propTypes = {
  showAdd: PropTypes.bool,
  empty: PropTypes.string,
  storage: PropTypes.shape({
    load: PropTypes.func.isRequired,
    save: PropTypes.func.isRequired
  })
};

export default DogsCard;
