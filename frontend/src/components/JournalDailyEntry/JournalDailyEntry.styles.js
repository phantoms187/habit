import styled from "styled-components";
import { Area } from "../TextArea/TextArea.styles";

export const Form = styled.form`
  display: grid;
  gap: 1rem;
  margin-top: 1.15rem;
  min-width: 0;

  ${Area} {
    min-height: 16rem;
  }
`;

export const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
`;
