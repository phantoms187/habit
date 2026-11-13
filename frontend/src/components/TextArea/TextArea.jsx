import PropTypes from "prop-types";
import { Area, Field } from "./TextArea.styles";

const TextArea = ({ label, id, ...props }) => (
  <Field htmlFor={id}>
    {label}
    <Area id={id} {...props} />
  </Field>
);

TextArea.propTypes = {
  label: PropTypes.string.isRequired,
  id: PropTypes.string.isRequired
};

export default TextArea;
