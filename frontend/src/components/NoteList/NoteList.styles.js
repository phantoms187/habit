import styled from "styled-components";

export const Stack = styled.div`
  display: grid;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
`;

export const Layout = styled.div`
  display: grid;
  gap: 1rem;

  @media (min-width: 800px) {
    grid-template-columns: minmax(180px, 240px) minmax(0, 1fr);
    align-items: start;
  }
`;

export const Intro = styled.div`
  display: grid;
  gap: 0.35rem;
`;

export const Form = styled.form`
  display: grid;
  gap: 0.65rem;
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
  max-width: 100%;
  min-width: 0;

  input {
    flex: 1 1 0;
    min-width: 0;
    width: 0;
    max-width: 100%;
  }

  button {
    flex-shrink: 0;
  }
`;

export const Empty = styled.p`
  color: ${({ theme }) => theme.colors.muted};
  font-style: italic;
`;
