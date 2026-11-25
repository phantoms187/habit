import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import { Empty, Row, Title } from "./EntryList.styles";

const EntryList = ({ title, subtitle, empty, items, onDelete }) => (
  <Card title={title} subtitle={subtitle} titleBump empty={items.length === 0}>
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
  </Card>
);

EntryList.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  empty: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired
    })
  ).isRequired,
  onDelete: PropTypes.func.isRequired
};

export default EntryList;
