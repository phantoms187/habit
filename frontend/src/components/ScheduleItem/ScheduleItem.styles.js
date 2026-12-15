import styled from "styled-components";
import { categoryFill } from "../../utils/categories";
import { forestOrVanilla } from "../ScheduleList/chromeSets";

export const Row = styled.li`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.35rem 0.75rem;
  align-items: center;
  padding: 0.7rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.parchment};
  color: ${({ theme }) => theme.colors.ink};

  > :first-child {
    grid-column: 1 / -1;
  }
`;

export const Time = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.moss};
  font-size: 13px;
  font-weight: 700;
`;

export const Title = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.ink};
`;

export const Category = styled.span`
  justify-self: start;
  padding: 0.12rem 0.45rem;
  border: 1px solid
    ${({ $category, $color, theme }) =>
      forestOrVanilla(categoryFill($category, $color), theme)};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $category, $color }) => categoryFill($category, $color)};
  color: ${({ $category, $color, theme }) =>
    forestOrVanilla(categoryFill($category, $color), theme)};
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: lowercase;
`;
