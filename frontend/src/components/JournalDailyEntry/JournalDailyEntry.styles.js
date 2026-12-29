import styled, { css } from "styled-components";
import { StyledButton } from "../Button/Button.styles";
import { HeaderAction, HeaderRow, Surface, Title } from "../Card/Card.styles";
import { Area, Field as EntryField } from "../TextArea/TextArea.styles";
import { Field as TitleField } from "../TextInput/TextInput.styles";

/* Whole pixels keep the ruled lines and text from drifting apart over long entries. */
const LINE_HEIGHT = 32;
const RULE_OFFSET = 27;
const PAGE_TOP = 8;
const MARGIN_X = 40;
const PAPER = "#FFFBEA";
const RULE = "#B7CFE3";
const MARGIN_RULE = "#D9534F";

const notebookPaper = css`
  padding: ${PAGE_TOP}px 1rem ${PAGE_TOP}px ${MARGIN_X + 14}px;
  font-family: ${({ theme }) => theme.fonts.journal};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 16px;
  font-weight: 500;
  line-height: ${LINE_HEIGHT}px;
  background-color: ${PAPER};
  background-image:
    linear-gradient(${MARGIN_RULE}, ${MARGIN_RULE}),
    linear-gradient(
      to bottom,
      transparent ${RULE_OFFSET}px,
      ${RULE} ${RULE_OFFSET}px,
      ${RULE} ${RULE_OFFSET + 1}px,
      transparent ${RULE_OFFSET + 1}px
    );
  background-repeat: repeat-y, repeat;
  background-size: 1.5px 100%, 100% ${LINE_HEIGHT}px;
  background-position: ${MARGIN_X}px 0, 0 ${PAGE_TOP}px;
  background-origin: padding-box;

  &::selection {
    background: rgba(45, 106, 79, 0.28);
    color: ${({ theme }) => theme.colors.ink};
  }

  @media (max-width: 520px) {
    padding-left: 38px;
    background-position: 26px 0, 0 ${PAGE_TOP}px;
  }
`;

export const Panel = styled.div`
  display: flex;
  flex: ${({ $fill }) => ($fill ? "1 1 0" : "0 0 auto")};
  flex-direction: column;
  width: 100%;
  min-width: 0;

  > ${Surface} {
    flex: ${({ $fill }) => ($fill ? "1 1 0" : "0 0 auto")};
    width: 100%;
    min-height: min-content;
  }

  ${HeaderRow} {
    flex-shrink: 0;
    align-items: center;
  }

  @media (max-width: 520px) {
    > ${Surface} {
      padding: 1rem 0.9rem;
    }

    > ${Surface} > ${HeaderRow} > ${Title} {
      font-size: 1.2rem;
    }

    ${HeaderAction} ${StyledButton} {
      padding: 0.45rem 0.75rem;
      white-space: nowrap;
    }
  }

  ${HeaderAction} {
    align-items: center;
    margin-top: 0;
    margin-left: auto;
  }
`;

export const EditorActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;

  @media (max-width: 520px) {
    gap: 0.45rem;
  }
`;

export const Form = styled.form`
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1rem;
  min-width: 0;

  ${TitleField} {
    flex-shrink: 0;
  }

  ${EntryField} {
    flex: 1 1 0;
  }

  ${Area} {
    flex: 1 1 0;
    width: 100%;
    min-height: ${LINE_HEIGHT * 5}px;
    resize: none;
    overflow-y: auto;
    ${notebookPaper}
    background-attachment: local;
    caret-color: ${({ theme }) => theme.colors.ink};

    &::placeholder {
      color: ${({ theme }) => theme.colors.muted};
      opacity: 1;
    }
  }
`;

export const EntryList = styled.ul`
  display: grid;
  gap: 1.5rem;
  margin: 1.15rem 0 0;
  padding: 0;
  list-style: none;
`;

export const SavedEntry = styled.li`
  min-width: 0;
`;

export const EntryHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
`;

export const EntryTitle = styled.h3`
  margin: 0;
  min-width: 0;
  color: ${({ theme }) => theme.colors.forest};
  font-size: 1.2rem;
  line-height: 1.25;
  overflow-wrap: anywhere;
`;

export const EntryBody = styled.p`
  margin: 0.6rem 0 0;
  border: 1px solid ${({ theme }) => theme.colors.sand};
  border-radius: ${({ theme }) => theme.radii.md};
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  ${notebookPaper}
`;

export const Empty = styled.p`
  margin: 1.15rem 0 0;
  color: ${({ theme }) => theme.colors.muted};
`;
