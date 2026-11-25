import styled from "styled-components";

export const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  width: 100%;
  color: ${({ theme }) => theme.colors.forest};
  font-size: 0.85rem;
  font-weight: 700;
`;

export const Input = styled.input`
  width: 100%;
  border: 1px solid ${({ theme }) => theme.colors.forest};
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.forest};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: 0.7rem 0.85rem;
  font-size: 1rem;

  &:focus {
    outline: 2px solid ${({ theme }) => theme.colors.forest};
    outline-offset: 1px;
  }
`;
