import styled from "styled-components";
import { HeaderRow, Surface, Title } from "../Card/Card.styles";
import { Board, NotesSlot } from "../Dashboard/Dashboard.styles";
import { DetailPanel, Empty, EntrySummary, InlineEntryChrome, Stack } from "../DayAgenda/DayAgenda.styles";
import {
  AddEvent,
  CategoryTag,
  EntryTime,
  MiniActions,
  Popover,
  ScheduleEntryCard,
  TitleToggle
} from "../ScheduleList/ScheduleList.styles";

/** Vertical day stack on small screens; seven day columns from 720px up. */
export const WeekBoard = styled(Board)`
  > ${Surface}[aria-current="date"] {
    border: 2px solid ${({ theme }) => theme.colors.forest};
    padding: calc(${({ theme }) => theme.space.lg} - 1px);

    @media (min-width: 720px) {
      padding: calc(clamp(0.5rem, 0.8vw, 0.9rem) - 1px) calc(clamp(0.3rem, 0.6vw, 0.75rem) - 1px);
    }
  }

  > ${Surface}[data-open-day="true"] {
    cursor: pointer;
    transition: border-color 0.15s ease;

    &:hover {
      border-color: ${({ theme }) => theme.colors.forest};
    }

    &:focus-visible {
      outline: 2px solid ${({ theme }) => theme.colors.forest};
      outline-offset: 2px;
    }

    ${ScheduleEntryCard} {
      cursor: auto;
    }
  }

  @media (min-width: 720px) {
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 24px clamp(4px, 0.6vw, 12px);
    align-items: stretch;

    > ${NotesSlot} {
      grid-column: 1 / -1;
    }

    > ${Surface} {
      padding: clamp(0.5rem, 0.8vw, 0.9rem) clamp(0.3rem, 0.6vw, 0.75rem);
      border-radius: ${({ theme }) => theme.radii.md};

      > ${HeaderRow} > ${Title} {
        font-size: clamp(0.9rem, 1.05vw, 1.2rem);
        overflow-wrap: break-word;
      }

      > ${Empty} {
        margin-top: 0.6rem;
        font-size: 0.8rem;
        line-height: 1.3;
      }

      > ${Stack} {
        grid-template-columns: minmax(0, 1fr);
        gap: 0.45rem;
        margin-top: 0.6rem;
      }

      ${ScheduleEntryCard} {
        padding: 0.3rem clamp(0.2rem, 0.35vw, 0.45rem);
        border-radius: ${({ theme }) => theme.radii.sm};
        box-shadow: none;
        font-size: clamp(11px, 0.95vw, 13px);
      }

      ${InlineEntryChrome} {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.2rem;

        > ${EntrySummary} {
          flex: 0 0 auto;
          flex-direction: column;
          align-items: flex-start;
          gap: 0.2rem;
          width: 100%;
        }

        ${TitleToggle} {
          flex: 0 0 auto;
          width: 100%;
          min-width: 0;
          overflow-wrap: break-word;
          hyphens: auto;
        }

        ${EntryTime} {
          font-size: clamp(10px, 0.8vw, 11px);
          overflow-wrap: break-word;
        }

        ${CategoryTag} {
          padding: 0.05rem 0.3rem;
          font-size: clamp(10px, 0.8vw, 11px);
          line-height: 1.3;
          overflow-wrap: break-word;
        }

        /* Title takes three quarters; edit and delete sit in the top right quarter. */
        &:has(> ${MiniActions}) {
          display: grid;
          grid-template-columns: minmax(0, 3fr) minmax(0, 1fr);
          align-items: start;
          gap: 0.2rem 0;

          > ${EntrySummary} {
            display: contents;
          }

          ${TitleToggle} {
            grid-column: 1;
            grid-row: 1;
          }

          ${EntryTime},
          ${CategoryTag} {
            grid-column: 1 / -1;
            justify-self: start;
          }
        }

        > ${MiniActions} {
          grid-column: 2;
          grid-row: 1;
          justify-self: end;
          align-self: start;
          justify-content: flex-end;
          gap: 0;
          width: 100%;
          max-width: 2.7rem;
          margin-left: 0;
          padding: 0;

          button,
          button:hover:not(:disabled),
          button:focus-visible {
            flex: 0 1 1.35rem;
            width: 1.35rem;
            height: 1.35rem;
            min-width: 0;
            padding: 0;
          }

          /* Narrow columns stack the pair so both stay inside their quarter. */
          @media (max-width: 1279px) {
            flex-direction: column;
            align-items: flex-end;

            button,
            button:hover:not(:disabled),
            button:focus-visible {
              flex: 0 0 auto;
              width: 100%;
              max-width: 1.35rem;
              height: 1.2rem;
              font-size: 1.1rem;
            }

            button[aria-label^="Edit"],
            button[aria-label^="Edit"]:hover:not(:disabled),
            button[aria-label^="Edit"]:focus-visible {
              font-size: 0.9rem;
            }
          }
        }
      }

      /* Columns are too narrow for an inline details panel. */
      ${DetailPanel} {
        position: absolute;
        top: calc(100% + 0.25rem);
        left: 0;
        z-index: 50;
        width: min(16rem, 70vw);
        margin-top: 0;
        box-shadow: ${({ theme }) => theme.shadows.soft};
      }

      &:has(${Popover}, ${DetailPanel}) {
        overflow: visible;

        /* Move the shared opacity onto each entry so only the opened one turns solid. */
        > ${Stack} {
          opacity: 1;

          > ${ScheduleEntryCard}:not(:has(${Popover}, ${DetailPanel})) {
            opacity: 0.69;
          }
        }
      }

      &:has(${Popover}, ${DetailPanel}):not(:has(> ${AddEvent})) {
        z-index: 20;
      }

      &:nth-child(n + 5) {
        ${Popover},
        ${DetailPanel} {
          left: auto;
          right: 0;
        }
      }

      /* The edit form opens as a centered panel instead of squeezing into a column. */
      &:has(> ${AddEvent})::before {
        content: "";
        position: fixed;
        inset: 0;
        z-index: 200;
        background: color-mix(in srgb, ${({ theme }) => theme.colors.forestDeep} 45%, transparent);
      }

      > ${AddEvent} {
        position: fixed;
        top: 50%;
        left: 50%;
        z-index: 201;
        width: min(40rem, calc(100vw - 2rem));
        max-height: calc(100vh - 2rem);
        margin: 0;
        padding: ${({ theme }) => theme.space.lg};
        overflow-y: auto;
        transform: translate(-50%, -50%);
        border: 1px solid ${({ theme }) => theme.colors.parchment};
        border-radius: ${({ theme }) => theme.radii.lg};
        background: ${({ theme }) => theme.colors.white};
        box-shadow: ${({ theme }) => theme.shadows.soft};

        > * {
          flex-shrink: 0;
        }
      }
    }
  }
`;
