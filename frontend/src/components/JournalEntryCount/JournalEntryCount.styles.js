import styled, { css } from "styled-components";
import { MOBILE_NAV_MAX } from "../SidebarLayout/MobileBottomNav.styles";

const weeklyCountCss = css`
  margin-top: 0.75rem;
  min-height: 10.1rem;
  font-size: 2rem;

  @media (min-width: 720px) {
    min-height: 9.5rem;
  }
`;

const monthlyCountCss = css`
  min-height: 0;
  font-size: 1.35rem;

  @media (max-width: ${MOBILE_NAV_MAX}) {
    font-size: 1rem;
  }
`;

export const Count = styled.p`
  display: grid;
  flex: 1 1 auto;
  place-items: center;
  margin: 0;
  min-width: 0;
  color: ${({ theme, $empty }) => ($empty ? theme.colors.muted : theme.colors.forest)};
  font-family: ${({ theme }) => theme.fonts.journal};
  font-weight: ${({ $empty }) => ($empty ? 400 : 700)};
  line-height: 1;
  text-align: center;
  ${({ $compact }) => ($compact ? monthlyCountCss : weeklyCountCss)}
`;
