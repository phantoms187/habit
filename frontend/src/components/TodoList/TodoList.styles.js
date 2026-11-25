import styled from "styled-components";

export const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const Form = styled.form`
  display: grid;
  gap: 0.35rem;
  margin-top: 1.5rem;
`;

export const FieldLabel = styled.label`
  color: ${({ theme }) => theme.colors.forest};
  font-size: 0.85rem;
  font-weight: 700;
`;

export const Control = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;

  input {
    flex: 1;
    min-width: 0;
    width: auto;
  }

  button {
    flex-shrink: 0;
  }
`;

export const Empty = styled.p`
  color: ${({ theme }) => theme.colors.forest};
  font-style: italic;
`;
