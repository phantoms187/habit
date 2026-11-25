import styled from "styled-components";
import { chromeOnFill } from "../../chrome";

export const Row = styled.li`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.35rem 0.75rem;
  align-items: center;
  padding: 0.7rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.parchment};

  > :first-child {
    grid-column: 1 / -1;
  }
`;

export const Time = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.forest};
  font-size: 13px;
  font-weight: 700;
`;

export const Title = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.forest};
`;

const CATEGORY_PASTELS = {
  work: "#F7D6E8",
  dogs: "#FDE0C8",
  music: "#FDE0C8",
  health: "#F8F0C4",
  growth: "#D8F0D4"
};

const categoryFill = (name) => CATEGORY_PASTELS[name] || "#E8DCC8";

export const Category = styled.span`
  justify-self: start;
  padding: 0.12rem 0.45rem;
  border: 1px solid
    ${({ $category, theme }) =>
      chromeOnFill(categoryFill($category), theme.colors.forest, theme.colors.white)};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $category }) => categoryFill($category)};
  color: ${({ $category, theme }) =>
    chromeOnFill(categoryFill($category), theme.colors.forest, theme.colors.white)};
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: lowercase;
`;
