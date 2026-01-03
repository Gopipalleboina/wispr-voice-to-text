
const startBtn = document.getElementById("start");
const stopBtn = document.getElementById("stop");
const statusText = document.getElementById("status");
const outputDiv = document.getElementById("output");

let mediaRecorder;
let audioChunks = [];
let audioBlob;


function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => {
      const base64data = reader.result.split(",")[1];
      resolve(base64data);
    };
    reader.onerror = reject;
  });
}



async function sendToDeepgram(blob) {
  statusText.innerText = "Transcribing... ⏳";

  const response = await fetch(
    "https://api.deepgram.com/v1/listen?model=nova-2&smart_format=true",
    {
      method: "POST",
      headers: {
        "Authorization": "Token f58b50b837a9aa13020f5935f51d41378d6d5116",
        "Content-Type": "audio/webm"
      },
      body: blob
    }
  );

  const data = await response.json();

  console.log("Deepgram response:", data);

  const transcript =
    data.results?.channels[0]?.alternatives[0]?.transcript;

  outputDiv.innerText = transcript || "No speech detected ❌";
  statusText.innerText = "Transcription complete ✅";
}



startBtn.onclick = async () => {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

  mediaRecorder = new MediaRecorder(stream);
  audioChunks = [];

  mediaRecorder.ondataavailable = (event) => {
    audioChunks.push(event.data);
  };

  mediaRecorder.onstop = () => {
    audioBlob = new Blob(audioChunks, { type: "audio/webm" });
    sendToDeepgram(audioBlob);
  };

  mediaRecorder.start();
  statusText.innerText = "Recording... 🎤";
};


stopBtn.onclick = () => {
  mediaRecorder.stop();
  statusText.innerText = "Recording stopped ⏹️";
};
