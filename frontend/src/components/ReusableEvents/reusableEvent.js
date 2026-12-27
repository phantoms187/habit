import { allDayScheduleTimes } from "../../utils/allDay";
import { DEFAULT_CUSTOM_COLOR, PRESET_CATEGORIES } from "../../utils/categories";

export const emptyForm = {
  title: "",
  category: "",
  customCategory: "",
  customColor: DEFAULT_CUSTOM_COLOR,
  customOpen: false,
  dailyTask: false
};

export const formFromEvent = (event) => {
  const isPreset = PRESET_CATEGORIES.includes(event.category);
  const isCustom = Boolean(event.category && !isPreset);
  return {
    title: event.title || "",
    category: isPreset ? event.category : "",
    customCategory: isCustom ? event.category : "",
    customColor: isCustom ? event.category_color || DEFAULT_CUSTOM_COLOR : DEFAULT_CUSTOM_COLOR,
    customOpen: isCustom,
    dailyTask: Boolean(event.daily_task)
  };
};

export const payloadFromForm = (form) => {
  const category = form.customOpen ? form.customCategory.trim() : form.category;
  return {
    title: form.title.trim(),
    category: category || null,
    category_color:
      form.customOpen && category ? (form.customColor || DEFAULT_CUSTOM_COLOR).toUpperCase() : null,
    daily_task: Boolean(form.dailyTask)
  };
};

/** Copy a reusable event's details into a new schedule item at the chosen time. */
export const scheduleItemFromEvent = (event, { start, end, allDay }) => {
  const times = allDay ? allDayScheduleTimes() : { starts_at: start, ends_at: end || null };
  return {
    title: event.title,
    starts_at: times.starts_at,
    ends_at: times.ends_at,
    category: event.category || null,
    category_color: event.category_color || null,
    daily_task: Boolean(event.daily_task)
  };
};
