const audio = document.querySelector("#excerpt-audio");
const trackControls = document.querySelector("#tracks");
const playToggle = document.querySelector("#play-toggle");
const playLabel = document.querySelector("#play-label");
const spectrum = document.querySelector("#spectrum-image");
const playhead = document.querySelector("#playhead");
const statusMessage = document.querySelector("#player-status");

function updatePlayback() {
  const playing = !audio.paused && !audio.ended;
  playToggle.classList.toggle("is-playing", playing);
  playLabel.textContent = playing ? "Pause" : "Play excerpt";
  playhead.hidden = !audio.currentTime || audio.ended;
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    playhead.style.left = (100 * audio.currentTime / audio.duration) + "%";
  }
}

function reportPlaybackError() {
  statusMessage.textContent = "This excerpt couldn’t play. You can also listen on the Deconstruct page.";
  statusMessage.hidden = false;
}

async function playExcerpt() {
  statusMessage.hidden = true;
  try {
    await audio.play();
  } catch (error) {
    if (error.name !== "AbortError") reportPlaybackError();
  }
}

playToggle.addEventListener("click", () => {
  if (audio.paused) playExcerpt();
  else audio.pause();
});

for (const button of trackControls.querySelectorAll("button")) {
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") === "true") return;
    const wasPlaying = !audio.paused;
    const track = button.dataset.track;
    const label = button.textContent.toLowerCase();
    audio.pause();
    audio.src = "assets/" + track + ".mp3";
    audio.setAttribute("aria-label", "City Dreams, " + label);
    spectrum.src = "assets/" + track + "-spectrum.webp";
    spectrum.alt = "Spectrogram of the " + label + " from City Dreams.";
    for (const choice of trackControls.querySelectorAll("button")) {
      choice.setAttribute("aria-pressed", String(choice === button));
    }
    statusMessage.hidden = true;
    updatePlayback();
    if (wasPlaying) playExcerpt();
  });
}

for (const event of ["play", "pause", "ended", "emptied", "timeupdate"]) {
  audio.addEventListener(event, updatePlayback);
}
audio.addEventListener("error", reportPlaybackError);
audio.hidden = true;
trackControls.hidden = false;
playToggle.hidden = false;
