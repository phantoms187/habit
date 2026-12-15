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
