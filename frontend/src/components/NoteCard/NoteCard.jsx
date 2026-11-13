import PropTypes from "prop-types";
import Button from "../Button";
import { Article, Body, Header, Title } from "./NoteCard.styles";

const NoteCard = ({ note, onDelete }) => (
  <Article>
    <Header>
      <Title>{note.title || "Untitled note"}</Title>
      <Button variant="ghost" compact onClick={() => onDelete(note)}>
        Remove
      </Button>
    </Header>
    <Body>{note.body}</Body>
  </Article>
);

NoteCard.propTypes = {
  note: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string,
    body: PropTypes.string.isRequired
  }).isRequired,
  onDelete: PropTypes.func.isRequired
};

export default NoteCard;
