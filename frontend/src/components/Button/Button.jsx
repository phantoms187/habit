import PropTypes from "prop-types";
import { StyledButton } from "./Button.styles";

const Button = ({
  children,
  variant = "primary",
  compact = false,
  type = "button",
  dirty = false,
  ...props
}) => (
  <StyledButton type={type} $variant={variant} $compact={compact} $dirty={dirty} {...props}>
    {children}
  </StyledButton>
);

Button.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(["primary", "ghost", "danger", "header", "icon", "remove"]),
  compact: PropTypes.bool,
  type: PropTypes.string,
  dirty: PropTypes.bool
};

export default Button;
