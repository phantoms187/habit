import styled, { css } from "styled-components";
import { MARGIN_RULE, PAPER, RULE } from "../JournalDailyEntry/JournalDailyEntry.styles";
import { MOBILE_NAV_MAX } from "../SidebarLayout/MobileBottomNav.styles";

/** Paper-colored fill for weekly and monthly journal day cells. */
export const notebookCellCss = css`
  background-color: ${PAPER};
`;

export const Count = styled.p`
  display: grid;
  flex: 1 1 auto;
  place-items: center;
  margin: ${({ $compact }) => ($compact ? "0" : "0.75rem 0 0")};
  min-width: 0;
  min-height: ${({ $compact }) => ($compact ? "0" : "6.5rem")};

  > span {
    display: grid;
    place-items: center;
    width: ${({ $compact }) => ($compact ? "3rem" : "4.5rem")};
    max-width: 100%;
    height: ${({ $compact }) => ($compact ? "3rem" : "4.5rem")};
    padding-left: ${({ $compact }) => ($compact ? "6px" : "9px")};
    border: 1px solid ${({ theme }) => theme.colors.sand};
    border-radius: ${({ theme }) => theme.radii.sm};
    background-color: ${PAPER};
    background-image:
      linear-gradient(${MARGIN_RULE}, ${MARGIN_RULE}),
      linear-gradient(to bottom, transparent 80%, ${RULE} 80%, ${RULE} calc(80% + 1px), transparent calc(80% + 1px));
    background-repeat: repeat-y, no-repeat;
    background-size: 1px 100%, 100% 100%;
    background-position: ${({ $compact }) => ($compact ? "6px 0, 0 0" : "9px 0, 0 0")};
    color: ${({ theme, $empty }) => ($empty ? theme.colors.muted : theme.colors.forest)};
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: ${({ $compact }) => ($compact ? "1.35rem" : "2.1rem")};
    font-weight: 650;
    line-height: 1;
    box-shadow: ${({ theme }) => theme.shadows.soft};

    ${({ $empty }) =>
      $empty &&
      css`
        padding-left: 0;
        border-color: transparent;
        background: none;
        box-shadow: none;
      `}

    ${({ $compact, $empty }) =>
      $compact &&
      css`
        @media (max-width: ${MOBILE_NAV_MAX}) {
          width: 1.75rem;
          height: 1.75rem;
          ${$empty ? "" : "padding-left: 4px;"}
          border-radius: 4px;
          background-position: 3px 0, 0 0;
          font-size: 1rem;
          box-shadow: none;
        }
      `}
  }
`;
