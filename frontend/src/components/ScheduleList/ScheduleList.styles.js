import styled from "styled-components";

export const Split = styled.div`
  display: grid;
  gap: 1.15rem;

  @media (min-width: 720px) {
    grid-template-columns: minmax(0, 1.1fr) minmax(180px, 0.9fr);
    align-items: stretch;
  }
`;

export const Timeline = styled.div`
  display: flex;
  flex-direction: column;
`;

export const Marker = styled.p`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin: 0;
  color: ${({ theme }) => theme.colors.bark};
  font-size: 14px;
  font-weight: 700;
`;

export const Square = styled.span`
  width: 0.5em;
  height: 0.5em;
  background: ${({ theme }) => theme.colors.forest};
`;

export const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const Panel = styled.div`
  flex: 1;
  margin: 0.75rem 0;
  padding: 1rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.parchment};
`;

export const AddEvent = styled.form`
  width: 100%;
  margin-top: 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.75rem;
`;

export const TitleField = styled.div`
  display: grid;
  gap: 0.35rem;
`;

export const FieldLabel = styled.label`
  color: ${({ theme }) => theme.colors.bark};
  font-size: 0.85rem;
  font-weight: 700;
`;

export const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;

  input {
    flex: 1;
    min-width: 0;
    width: auto;
  }

  button {
    flex-shrink: 0;
  }
`;

export const TimeRow = styled.div`
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.65rem;
  align-items: end;
`;

export const EventDescription = styled.div`
  width: 100%;

  textarea {
    min-height: calc(1.55em * 4 + 1.4rem);
  }
`;

export const Empty = styled.p`
  color: ${({ theme }) => theme.colors.muted};
  font-style: italic;
`;

export const Entries = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  margin: 0.75rem 0 0.75rem 1rem;
`;

export const Entry = styled.div`
  position: relative;
  z-index: ${({ $open }) => ($open ? 20 : 1)};
  display: flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
  color: ${({ theme }) => theme.colors.forest};
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
`;

export const EntryTime = styled.button`
  flex-shrink: 0;
  padding: 0;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.colors.forest};
  font: inherit;
  font-size: 14px;
  font-weight: inherit;
  line-height: inherit;
  cursor: pointer;
`;

export const TitleToggle = styled.button`
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-weight: inherit;
  line-height: inherit;
  text-align: left;
  cursor: pointer;
`;

export const Popover = styled.div`
  position: absolute;
  top: calc(100% + 0.35rem);
  left: 0;
  z-index: 30;
  width: min(18rem, 70vw);
  padding: 0.75rem 0.85rem;
  border: 1px solid ${({ theme }) => theme.colors.parchment};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.white};
  box-shadow: ${({ theme }) => theme.shadows.soft};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 13px;
  font-weight: 400;
  font-style: italic;
  line-height: 1.45;
  white-space: normal;
`;

export const MiniActions = styled.div`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.15rem;
  margin-left: auto;

  button,
  button:hover:not(:disabled) {
    width: 1rem;
    height: 1rem;
    min-width: 1rem;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    font-size: 0.85rem;
    line-height: 1;
    color: ${({ theme }) => theme.colors.bark};
  }
`;

export const CategoryField = styled.div`
  display: grid;
  gap: 0.45rem;
`;

export const CategoryOptions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
`;

/* Darker than the original pastels; same hue family. Bark border/text stay. */
const CATEGORY_FILLS = {
  work: "#D992B0",
  dogs: "#E0AE78",
  music: "#E0AE78",
  health: "#D4C86A",
  growth: "#8FC48A"
};

const categoryFill = (name) => CATEGORY_FILLS[name] || "#C4B090";

export const CategoryOption = styled.button`
  margin: 0;
  padding: 0.28rem 0.7rem;
  border: 1px solid ${({ theme }) => theme.colors.bark};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $category }) => categoryFill($category)};
  color: ${({ theme }) => theme.colors.bark};
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.2;
  cursor: pointer;
  filter: ${({ $active }) => ($active ? "brightness(0.96)" : "none")};

  &:hover {
    filter: brightness(0.97);
  }
`;

export const CategoryTag = styled.span`
  flex-shrink: 0;
  padding: 0.12rem 0.45rem;
  border: 1px solid ${({ theme }) => theme.colors.bark};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $category }) => categoryFill($category)};
  color: ${({ theme }) => theme.colors.bark};
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: lowercase;
`;
export const CustomCategoryRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;

  input {
    flex: 1;
    min-width: 0;
  }
`;
