import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BrandMark,
  Chooser,
  Lead,
  Menu,
  MenuRoot,
  Option,
  OptionButton,
  Page,
  Trigger,
  Welcome
} from "./Landing.styles";

const DESTINATIONS = {
  daily: "/daily"
};

const OPTIONS = [{ value: "daily", label: "daily" }];

const Landing = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState("daily");
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const choose = (value) => {
    setSelection(value);
    setOpen(false);
    const path = DESTINATIONS[value];
    if (path) navigate(path);
  };

  return (
    <Page>
      <BrandMark aria-hidden="true">H</BrandMark>
      <Welcome>Welcome to Habit</Welcome>
      <Lead>Pick a view to get going.</Lead>
      <Chooser>
        View
        <MenuRoot ref={rootRef}>
          <Trigger
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            $open={open}
            onClick={() => setOpen((prev) => !prev)}
          >
            {selection}
          </Trigger>
          {open ? (
            <Menu role="listbox" aria-label="Habit views">
              {OPTIONS.map((option) => (
                <Option key={option.value} role="none">
                  <OptionButton
                    type="button"
                    role="option"
                    aria-selected={selection === option.value}
                    $active={selection === option.value}
                    onClick={() => choose(option.value)}
                  >
                    {option.label}
                  </OptionButton>
                </Option>
              ))}
            </Menu>
          ) : null}
        </MenuRoot>
      </Chooser>
    </Page>
  );
};

export default Landing;
