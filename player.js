// Replay the published Dossie kick comparison. The 70-candidate rankings
// and the isolated clips are from dossie.audio/blog/building-dossie/#listen.
const clips = [...document.querySelectorAll(".sound")];
const choices = document.querySelectorAll("[data-mode]");
const explanation = document.querySelector("#explanation");
const statusMessage = document.querySelector(".player-status");
const modes = {
  whole: { ranks: [1, 49], text: explanation.textContent },
  body: { ranks: [41, 1], text: "Match B moves from 49th to first when I compare the decay after 65 ms and the length of each kick." },
};

function rankBy(mode) {
  for (const choice of choices) {
    choice.setAttribute("aria-pressed", String(choice.dataset.mode === mode));
  }
  const { ranks, text } = modes[mode];
  ranks.forEach((rank, index) => {
    const clip = clips[index + 1];
    clip.querySelector(".rank").textContent = "#" + rank;
    clip.classList.toggle("first", rank === 1);
    clip.setAttribute("aria-label", clip.dataset.label + ", rank " + rank + " of 70");
  });
  explanation.textContent = text;
}

for (const choice of choices) {
  choice.addEventListener("click", () => rankBy(choice.dataset.mode));
}

// Allow direct access to the files when scripts are off. With scripts on,
// each click starts a fresh hit, even on repeated taps of the same sample.
const audio = new Audio();
let active = null;

function clearActive() {
  active?.classList.remove("playing");
  active = null;
}

function playbackError() {
  clearActive();
  statusMessage.textContent = "Couldn’t play this kick. Try the listening example in the blog.";
  statusMessage.hidden = false;
}

for (const clip of clips) {
  clip.setAttribute("role", "button");
  const label = clip.querySelector("small").parentElement;
  clip.dataset.label = "Play " + label.firstChild.textContent + ", " + label.querySelector("small").textContent;
  clip.setAttribute("aria-label", clip.dataset.label);
  clip.addEventListener("keydown", event => {
    if (event.key === " ") {
      event.preventDefault();
      if (!event.repeat) clip.click();
    }
  });
  clip.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    statusMessage.hidden = true;
    clearActive();
    active = clip;
    clip.classList.add("playing");
    audio.src = clip.href;
    audio.play().catch(error => {
      if (error.name !== "AbortError" && active === clip) playbackError();
    });
  });
}

rankBy("whole");
document.querySelector(".criteria").hidden = false;
audio.addEventListener("ended", clearActive);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    audio.pause();
    clearActive();
  }
});
