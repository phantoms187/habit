import { Link } from "react-router-dom";
import styled from "styled-components";

export const Bar = styled.header`
  position: relative;
  /* Above page pane chrome so date-picker popovers are not covered/clipped. */
  z-index: 100;
  display: grid;
  /* Brand | timeframe (date + view tabs) | Today */
  grid-template-columns: minmax(0, auto) minmax(12rem, 1fr) minmax(0, auto);
  align-items: center;
  gap: 0.75rem 1rem;
  padding: 1.25rem 1.75rem;
  background: linear-gradient(
    135deg,
    ${({ theme }) => theme.colors.forestDeep},
    ${({ theme }) => theme.colors.forest}
  );
  color: ${({ theme }) => theme.colors.fern};
  overflow: visible;

  @media (max-width: 900px) {
    /* Brand + Today on top; hamburger beside date/tabs under the logo. */
    grid-template-columns: ${({ $hasLeading }) =>
      $hasLeading ? "auto minmax(0, 1fr) auto" : "minmax(0, 1fr) auto"};
    grid-template-areas: ${({ $hasLeading }) =>
      $hasLeading
        ? `"brand brand action"
      "leading nav nav"`
        : `"brand action"
      "nav nav"`};
    gap: 0.65rem 0.75rem;
    padding: 1rem 1.15rem;
  }
`;

export const LeadingSlot = styled.div`
  display: flex;
  position: relative;
  z-index: 2;
  align-items: center;
  flex-shrink: 0;
  grid-area: leading;

  @media (min-width: 901px) {
    display: none;
  }
`;

export const Brand = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.85rem;
  min-width: 0;
  justify-self: start;
  position: relative;
  z-index: 2;
  text-decoration: none;
  color: inherit;
  cursor: pointer;

  @media (max-width: 900px) {
    grid-area: brand;
  }
`;

export const NavSlot = styled.div`
  justify-self: center;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  position: relative;
  z-index: 2;
  overflow: visible;

  @media (max-width: 900px) {
    grid-area: nav;
  }
`;

export const ActionSlot = styled.div`
  justify-self: end;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
  position: relative;
  z-index: 2;

  @media (max-width: 900px) {
    grid-area: action;
  }
`;

export const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

/** Today button stacked above the period year (header corner, not the date cluster). */
export const HeaderTodayStack = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
`;

export const HeaderYear = styled.span`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 0.85rem;
  font-weight: 700;
  line-height: 1.2;
  color: ${({ theme }) => theme.colors.sage};
  letter-spacing: 0.02em;
`;

export const Mark = styled.span`
  width: 2.4rem;
  height: 2.4rem;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.moss};
  color: ${({ theme }) => theme.colors.white};
  font-family: ${({ theme }) => theme.fonts.display};
  font-weight: 650;
`;

export const Titles = styled.div`
  h1 {
    margin: 0;
    color: ${({ theme }) => theme.colors.white};
    font-size: 1.7rem;
  }

  p {
    margin: 0.15rem 0 0;
    color: ${({ theme }) => theme.colors.sage};
  }
`;

/**
 * Decorative tortoise silhouette — left of Prev, between title & subtitle
 * height, roughly halfway from brand toward Previous.
 */
export const Tortoise = styled.span`
  position: absolute;
  left: 18%;
  top: 52%;
  z-index: 1;
  display: block;
  width: 3.1rem;
  height: 1.85rem;
  transform: translate(-10%, -58%);
  pointer-events: none;
  color: ${({ theme }) => theme.colors.forestDeep};
  opacity: 0.72;
  filter: drop-shadow(0 1px 0 rgba(0, 0, 0, 0.35));

  svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  @media (max-width: 900px) {
    left: 28%;
    width: 2.55rem;
    height: 1.5rem;
  }

  @media (max-width: 640px) {
    display: none;
  }
`;
