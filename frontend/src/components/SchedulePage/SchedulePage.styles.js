import styled from "styled-components";

export { Status } from "../Dashboard/Dashboard.styles";

export const SchedulePane = styled.div`
  min-width: 0;
  max-width: 100%;

  > * {
    max-width: 100%;
    min-width: 0;
  }
`;
