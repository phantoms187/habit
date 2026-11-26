import PropTypes from "prop-types";
import Button from "../Button";
import { useConfirmDelete } from "../ConfirmDialog";
import { Article, Body, Header, Title } from "./NoteCard.styles";

const NoteCard = ({ note, onDelete }) => {
  const { requestDelete, dialog } = useConfirmDelete();
  const label = note.title || "Untitled note";

  return (
    <>
      <Article>
        <Header>
          <Title>{label}</Title>
          <Button
            variant="remove"
            aria-label="Remove"
            onClick={() => requestDelete(label, () => onDelete(note))}
          >
            ×
          </Button>
        </Header>
        <Body>{note.body}</Body>
      </Article>
      {dialog}
    </>
  );
};

NoteCard.propTypes = {
  note: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string,
    body: PropTypes.string.isRequired
  }).isRequired,
  onDelete: PropTypes.func.isRequired
};

export default NoteCard;
