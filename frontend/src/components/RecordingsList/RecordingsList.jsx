import { useEffect, useId, useRef, useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import { useConfirmDelete } from "../ConfirmDialog";
import {
  blobToDataUrl,
  loadRecordings,
  pickSupportedMimeType,
  saveRecordings
} from "./recordingStorage";
import {
  Actions,
  Empty,
  HiddenFile,
  List,
  Meta,
  Name,
  Player,
  Row,
  StatusLine
} from "./RecordingsList.styles";

const DEFAULT_EMPTY = "No recordings yet.";
const DEFAULT_STORAGE = { load: loadRecordings, save: saveRecordings };

const nextId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const RecordingsList = ({
  date,
  showAdd = true,
  empty = DEFAULT_EMPTY,
  storage = DEFAULT_STORAGE
}) => {
  const fileInputId = useId();
  const fileRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const { requestDelete, dialog } = useConfirmDelete();
  const [recordings, setRecordings] = useState([]);
  const [recording, setRecording] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setRecordings(storage.load(date));
    setStatus("");
    setError("");
    setRecording(false);
  }, [date, storage]);

  useEffect(
    () => () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
    },
    []
  );

  const persist = (updater) => {
    setRecordings((current) => {
      const next = typeof updater === "function" ? updater(current) : updater;
      storage.save(date, next);
      return next;
    });
  };

  const addRecording = async ({ blob, name, mimeType }) => {
    const dataUrl = await blobToDataUrl(blob);
    const item = {
      id: nextId(),
      name,
      createdAt: new Date().toISOString(),
      mimeType: mimeType || blob.type || "audio/webm",
      dataUrl
    };
    persist((current) => [item, ...current]);
  };

  const onUploadClick = () => {
    setError("");
    setStatus("");
    fileRef.current?.click();
  };

  const onFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      setError("");
      await addRecording({ blob: file, name: file.name || "Uploaded audio", mimeType: file.type });
      setStatus("Uploaded audio from this device.");
    } catch (uploadError) {
      setError(uploadError.message || "Could not upload audio.");
    }
  };

  const stopTracks = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const stopRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === "inactive") return;
    recorder.stop();
  };

  const startRecording = async () => {
    setError("");
    setStatus("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("This browser cannot record audio. Try uploading a file instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mimeType = pickSupportedMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.addEventListener("dataavailable", (event) => {
        if (event.data?.size) chunksRef.current.push(event.data);
      });

      recorder.addEventListener("stop", async () => {
        setRecording(false);
        const type = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        chunksRef.current = [];
        stopTracks();
        mediaRecorderRef.current = null;
        if (!blob.size) {
          setError("Recording was empty. Try again.");
          return;
        }
        try {
          const stamp = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
          await addRecording({
            blob,
            name: `Phone recording ${stamp}`,
            mimeType: type
          });
          setStatus("Saved phone recording.");
        } catch (saveError) {
          setError(saveError.message || "Could not save recording.");
        }
      });

      recorder.start();
      setRecording(true);
      setStatus("Recording… tap Stop when finished.");
    } catch (recordError) {
      stopTracks();
      mediaRecorderRef.current = null;
      setRecording(false);
      setError(recordError.message || "Microphone permission was denied.");
    }
  };

  const removeRecording = (item) => {
    persist((current) => current.filter((entry) => entry.id !== item.id));
  };

  const visible = recordings.filter((item) => item.dataUrl);
  const emptyCopy = empty === "" ? "" : empty || DEFAULT_EMPTY;

  return (
    <>
      <Card
        title="Recordings"
        subtitle="Capture a voice note for the day"
        titleBump
        empty={visible.length === 0 && !recording}
        overflowVisible
      >
        {visible.length === 0 && emptyCopy ? <Empty>{emptyCopy}</Empty> : null}
        {visible.length > 0 ? (
          <List>
            {visible.map((item) => (
              <Row key={item.id}>
                <Meta>
                  <Name title={item.name}>{item.name}</Name>
                  <Player controls preload="metadata" src={item.dataUrl}>
                    <track kind="captions" />
                  </Player>
                </Meta>
                <Button
                  variant="remove"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => requestDelete(item.name, () => removeRecording(item))}
                >
                  ×
                </Button>
              </Row>
            ))}
          </List>
        ) : null}

        {showAdd ? (
          <Actions $flush={visible.length === 0}>
            <HiddenFile
              ref={fileRef}
              id={fileInputId}
              type="file"
              accept="audio/*"
              onChange={onFileChange}
            />
            <Button type="button" variant="ghost" compact onClick={onUploadClick}>
              Upload audio
            </Button>
            {recording ? (
              <Button type="button" variant="danger" compact onClick={stopRecording}>
                Stop recording
              </Button>
            ) : (
              <Button type="button" compact onClick={startRecording}>
                Start recording
              </Button>
            )}
          </Actions>
        ) : null}

        {status ? <StatusLine>{status}</StatusLine> : null}
        {error ? <StatusLine $error>{error}</StatusLine> : null}
      </Card>
      {dialog}
    </>
  );
};

RecordingsList.propTypes = {
  date: PropTypes.string.isRequired,
  showAdd: PropTypes.bool,
  empty: PropTypes.string,
  storage: PropTypes.shape({
    load: PropTypes.func.isRequired,
    save: PropTypes.func.isRequired
  })
};

export default RecordingsList;
