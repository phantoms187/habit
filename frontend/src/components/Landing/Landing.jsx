import { Link } from "react-router-dom";
import { BrandMark, Chooser, Lead, NavLink, Page, Welcome } from "./Landing.styles";

const Landing = () => (
  <Page>
    <BrandMark aria-hidden="true">H</BrandMark>
    <Welcome>Welcome to Habit</Welcome>
    <Lead>Pick a view to get going.</Lead>
    <Chooser>
      View
      <NavLink as={Link} to="/daily">
        daily
      </NavLink>
    </Chooser>
  </Page>
);

export default Landing;
