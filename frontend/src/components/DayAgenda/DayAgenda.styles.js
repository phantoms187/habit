import styled from "styled-components";
import { categoryFill, categoryInk } from "../ScheduleList/ScheduleList.styles";

export const Stack = styled.div`
  display: grid;
  gap: 0.75rem;
`;

export const Empty = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.95rem;
`;

/** NoteCard chrome; fill from schedule category. */
export const Entry = styled.article`
  background: ${({ theme, $category, $color }) =>
    $category || $color ? categoryFill($category, $color) : theme.colors.cream};
  border: 1px solid ${({ theme }) => theme.colors.parchment};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: 0.9rem;
  display: grid;
  gap: 0.55rem;
  color: ${({ theme, $category, $color }) =>
    $category || $color
      ? categoryInk($category, categoryFill($category, $color), theme)
      : theme.colors.forest};
`;

export const Header = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  align-items: start;
`;

export const Title = styled.h3`
  margin: 0;
  color: inherit;
  font-size: 1.05rem;
`;

export const Time = styled.p`
  margin: 0;
  color: inherit;
  opacity: 0.85;
  white-space: pre-wrap;
`;
