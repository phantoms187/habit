import styled from "styled-components";
import { HeaderAction, HeaderRow, Surface } from "../Card/Card.styles";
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

export const Panel = styled.div`
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  width: 100%;
  min-width: 0;

  > ${Surface} {
    flex: 1 1 0;
    width: 100%;
    min-height: min-content;
  }

  ${HeaderRow} {
    flex-shrink: 0;
    align-items: center;
  }

  ${HeaderAction} {
    align-items: center;
    margin-top: 0;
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
    padding: ${PAGE_TOP}px 1rem ${PAGE_TOP}px ${MARGIN_X + 14}px;
    color: ${({ theme }) => theme.colors.ink};
    caret-color: ${({ theme }) => theme.colors.ink};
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
    background-attachment: local;

    &::placeholder {
      color: ${({ theme }) => theme.colors.muted};
      opacity: 1;
    }

    &::selection {
      background: rgba(45, 106, 79, 0.28);
      color: ${({ theme }) => theme.colors.ink};
    }

    @media (max-width: 520px) {
      padding-left: 38px;
      background-position: 26px 0, 0 ${PAGE_TOP}px;
    }
  }
`;
