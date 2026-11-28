import { UserButton } from "@clerk/react";
import { useCallback, useEffect, useState } from "react";
import Button from "../Button";
import DayPicker from "../DayPicker";
import { HeaderActions } from "../Header/Header.styles";
import ScheduleList from "../ScheduleList";
import SidebarLayout from "../SidebarLayout";
import {
  createScheduleItem,
  deleteScheduleItem,
  fetchDay,
  updateDay,
  updateScheduleItem
} from "../../api/client";
import { localIsoDate } from "../../utils/localDate";
import { SchedulePane, Status } from "./SchedulePage.styles";

const emptyScheduleDay = {
  schedule_items: [],
  wake_at: "07:11",
  bed_at: "00:11"
};

const SchedulePage = () => {
  const today = localIsoDate();
  const [date, setDate] = useState(today);
  const [day, setDay] = useState(emptyScheduleDay);
  const [status, setStatus] = useState("Loading your schedule...");
  const [error, setError] = useState("");

  const loadDay = useCallback(async (nextDate) => {
    setStatus("Loading your schedule...");
    setError("");
    try {
      const payload = await fetchDay(nextDate);
      setDay({ ...emptyScheduleDay, ...payload });
      setStatus("");
    } catch (loadError) {
      setDay(emptyScheduleDay);
      setError(loadError.message);
    }
  }, []);

  useEffect(() => {
    setDay(emptyScheduleDay);
    loadDay(date);
  }, [date, loadDay]);

  const run = async (action) => {
    setError("");
    try {
      await action();
      await loadDay(date);
    } catch (actionError) {
      setError(actionError.message);
    }
  };

  return (
    <SidebarLayout
      nav={<DayPicker date={date} today={today} onChange={setDate} variant="header" />}
      action={
        <HeaderActions>
          <Button variant="header" compact onClick={() => setDate(today)}>
            Today
          </Button>
          <UserButton />
        </HeaderActions>
      }
    >
      {status ? <Status>{status}</Status> : null}
      {error ? <Status $error>{error}</Status> : null}
      <SchedulePane>
        <ScheduleList
          items={day.schedule_items || []}
          wakeAt={day.wake_at || ""}
          bedAt={day.bed_at || ""}
          onWakeChange={(wakeAt) => run(() => updateDay(date, { wake_at: wakeAt }))}
          onBedChange={(bedAt) => run(() => updateDay(date, { bed_at: bedAt }))}
          onAdd={(item) => run(() => createScheduleItem(date, item))}
          onUpdate={(id, item) => run(() => updateScheduleItem(id, item))}
          onDelete={(item) => run(() => deleteScheduleItem(item.id))}
        />
      </SchedulePane>
    </SidebarLayout>
  );
};

export default SchedulePage;
