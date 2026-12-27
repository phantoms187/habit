import styled from "styled-components";
import { Root, TimeInput } from "../TimePicker/TimePicker.styles";

export const Fields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
  max-width: 100%;
  min-width: 0;
`;

/** Fields share a row when there is room and wrap onto new rows in narrow cards. */
export const FieldRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.5rem;
  width: 100%;
  min-width: 0;

  > ${Root} {
    flex: 1 1 8.25rem;
    width: auto;
    min-width: 0;
    max-width: 100%;
  }

  ${TimeInput} {
    width: 0;
  }

  /* Keep the other fields at the top while an in-flow time picker is open. */
  &:has([role="listbox"]) {
    align-items: flex-start;
  }
`;

export const DurationRow = styled.div`
  flex: 1.3 1 ${({ $allDay }) => ($allDay ? "16rem" : "11rem")};
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.5rem;
  min-width: 0;
  max-width: 100%;

  > ${Root} {
    flex: 1 1 11rem;
    width: auto;
    min-width: 0;
    max-width: 100%;
  }
`;

export const DurationInput = styled(TimeInput)`
  padding-right: 0.25rem;
`;

export const ClearButton = styled.button`
  flex-shrink: 0;
  padding: 0.25rem;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.burgundy};
  font: inherit;
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.sage};
    border-radius: ${({ theme }) => theme.radii.sm};
  }
`;

/** Sits in the form's flow so it never covers the category buttons. */
export const Presets = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  padding: 0.45rem;
  border: 1px solid ${({ theme }) => theme.colors.bark};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.cream};
`;

export const Preset = styled.button`
  padding: 0.35rem 0.7rem;
  border: 1px solid ${({ $selected, theme }) => ($selected ? theme.colors.forest : theme.colors.sand)};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $selected, theme }) => ($selected ? theme.colors.forest : theme.colors.white)};
  color: ${({ $selected, theme }) => ($selected ? theme.colors.white : theme.colors.bark)};
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;

  &:hover {
    background: ${({ $selected, theme }) => ($selected ? theme.colors.moss : theme.colors.parchment)};
    color: ${({ $selected, theme }) => ($selected ? theme.colors.white : theme.colors.forest)};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.sage};
    outline-offset: 1px;
  }
`;

export const Hint = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.danger};
  font-size: 0.8rem;
  font-weight: 700;
`;
