import styled from "styled-components";
import { Surface, Title as CardTitle } from "../Card/Card.styles";
import { Row, Title as EntryTitle } from "../EntryList/EntryList.styles";

export const Panel = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.85rem;
  min-width: 0;
`;

export const PanelTitle = styled.h3`
  margin: 0;
  color: ${({ theme }) => theme.colors.forest};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.3rem;
  font-weight: 600;
  line-height: 1.25;
`;

export const Columns = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  align-items: stretch;
  min-width: 0;

  @media (min-width: 640px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: 1280px) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
`;

export const Column = styled.div`
  min-width: 0;

  & > ${Surface} {
    padding: 1.35rem 1.15rem 1.15rem;
  }

  & > ${Surface} ${CardTitle} {
    font-size: 1.4rem;
  }

  ${Row} {
    padding: 0.7rem;
  }

  ${EntryTitle} {
    min-width: 0;
    overflow-wrap: anywhere;
  }
`;
