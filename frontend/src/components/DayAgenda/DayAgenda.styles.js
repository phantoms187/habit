import styled from "styled-components";
import { Marker } from "../ScheduleList/ScheduleList.styles";

/** Match ScheduleList Timeline opacity so entry fills look identical. */
export const Stack = styled.div`
  display: grid;
  gap: 0.75rem;
  margin-top: ${({ $spaced }) => ($spaced ? "20px" : "0")};
  opacity: 0.69;
`;

export const Empty = styled.p`
  margin: ${({ $spaced }) => ($spaced ? "20px 0 0" : "0")};
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.95rem;
`;

/** 20px from date title → wake; 15px only below wake / above bed — not between events. */
export const WakeMarker = styled(Marker)`
  margin-top: 20px;
  margin-bottom: 15px;
`;

export const BedMarker = styled(Marker)`
  margin-top: 15px;
`;

export const AllDayCheck = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin: 0;
  color: ${({ theme }) => theme.colors.bark};
  font-size: 0.85rem;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;

  input {
    margin: 0;
  }
`;

export const TimeRowWithAllDay = styled.div`
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 0.65rem;

  & > *:first-child {
    flex: 1 1 16rem;
    min-width: 0;
  }
`;

export const DetailActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  margin-top: 0.55rem;
`;

export const DetailTime = styled.p`
  margin: 0 0 0.35rem;
  font-style: normal;
  font-weight: 700;
`;

export const DetailPanel = styled.div`
  margin-top: 0.35rem;
  padding: 0.7rem 0.8rem;
  border: 1px solid ${({ theme }) => theme.colors.parchment};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 13px;
  font-weight: 400;
  line-height: 1.45;
  white-space: normal;

  p {
    margin: 0.35rem 0 0;
    font-style: italic;
  }
`;
