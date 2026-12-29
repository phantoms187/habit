import styled from "styled-components";
import { MOBILE_NAV_MAX } from "../SidebarLayout/MobileBottomNav.styles";

export const CenteredTitle = styled.p`
  display: grid;
  flex: 1 1 auto;
  place-items: center;
  margin: 0;
  min-width: 0;
  color: ${({ theme }) => theme.colors.forest};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 0.85rem;
  font-weight: 650;
  line-height: 1.25;
  text-align: center;
  overflow-wrap: anywhere;

  @media (max-width: ${MOBILE_NAV_MAX}) {
    font-size: 0.65rem;
  }
`;
