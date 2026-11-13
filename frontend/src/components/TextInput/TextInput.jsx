import PropTypes from "prop-types";
import { Field, Input } from "./TextInput.styles";

const TextInput = ({ label, id, ...props }) => (
  <Field htmlFor={id}>
    {label}
    <Input id={id} {...props} />
  </Field>
);

TextInput.propTypes = {
  label: PropTypes.string.isRequired,
  id: PropTypes.string.isRequired
};

export default TextInput;
