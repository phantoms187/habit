import PropTypes from "prop-types";
import { StyledButton } from "./Button.styles";

const Button = ({ children, variant = "primary", compact = false, type = "button", ...props }) => (
  <StyledButton type={type} $variant={variant} $compact={compact} {...props}>
    {children}
  </StyledButton>
);

Button.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(["primary", "ghost", "danger", "header", "icon", "remove"]),
  compact: PropTypes.bool,
  type: PropTypes.string
};

export default Button;
