import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import RecordingsList from "./RecordingsList";

describe("RecordingsList", () => {
  it("uploads audio from the device in edit mode", async () => {
    const user = userEvent.setup();
    const save = jest.fn();
    const load = jest.fn(() => []);

    renderWithTheme(<RecordingsList date="2026-12-05" showAdd storage={{ load, save }} />);

    expect(screen.getByText("Recordings")).toBeInTheDocument();
    const file = new File([new Uint8Array([1, 2, 3, 4])], "voice-note.webm", {
      type: "audio/webm"
    });
    const input = document.querySelector('input[type="file"]');
    expect(input).toBeTruthy();

    await user.upload(input, file);

    await waitFor(() => {
      expect(save).toHaveBeenCalled();
    });
    expect(await screen.findByText("voice-note.webm")).toBeInTheDocument();
    expect(screen.getByText(/Uploaded audio from this device/i)).toBeInTheDocument();
  });

  it("starts and stops a phone recording via MediaRecorder", async () => {
    const user = userEvent.setup();
    const save = jest.fn();
    const load = jest.fn(() => []);
    const trackStop = jest.fn();
    const stream = { getTracks: () => [{ stop: trackStop }] };
    const listeners = {};

    class FakeMediaRecorder {
      constructor() {
        this.state = "inactive";
        this.mimeType = "audio/webm";
      }

      addEventListener(type, handler) {
        listeners[type] = handler;
      }

      start() {
        this.state = "recording";
      }

      stop() {
        this.state = "inactive";
        listeners.dataavailable?.({ data: new Blob([new Uint8Array([9, 9, 9])], { type: "audio/webm" }) });
        listeners.stop?.();
      }
    }

    FakeMediaRecorder.isTypeSupported = () => true;
    global.MediaRecorder = FakeMediaRecorder;
    navigator.mediaDevices = {
      getUserMedia: jest.fn().mockResolvedValue(stream)
    };

    renderWithTheme(<RecordingsList date="2026-12-05" showAdd storage={{ load, save }} />);

    await user.click(screen.getByRole("button", { name: "Start recording" }));
    expect(await screen.findByRole("button", { name: "Stop recording" })).toBeInTheDocument();
    expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalledWith({ audio: true });

    await user.click(screen.getByRole("button", { name: "Stop recording" }));

    await waitFor(() => {
      expect(save).toHaveBeenCalled();
    });
    expect(screen.getByTitle(/Phone recording/i)).toBeInTheDocument();
    expect(screen.getByText("Saved phone recording.")).toBeInTheDocument();
    expect(trackStop).toHaveBeenCalled();
  });

  it("hides capture actions outside edit mode", () => {
    renderWithTheme(
      <RecordingsList
        date="2026-12-05"
        showAdd={false}
        storage={{ load: () => [], save: jest.fn() }}
      />
    );

    expect(screen.queryByRole("button", { name: "Upload audio" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Start recording" })).not.toBeInTheDocument();
  });
});
