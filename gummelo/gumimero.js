const opening =
  document.getElementById("opening");

const liveScreen =
  document.getElementById("liveScreen");

const ending =
  document.getElementById("ending");

const startButton =
  document.getElementById("startButton");

const pauseButton =
  document.getElementById("pauseButton");

const replayButton =
  document.getElementById("replayButton");

const backButton =
  document.getElementById("backButton");

const forwardButton =
  document.getElementById("forwardButton");

const liveMusic =
  document.getElementById("liveMusic");

const progressBar =
  document.getElementById("progressBar");

const progressFill =
  document.getElementById("progressFill");

const currentTime =
  document.getElementById("currentTime");

const duration =
  document.getElementById("duration");


let isPaused = false;


/* =========================================
             TIME FORMAT
========================================= */

function formatTime(seconds) {

  if (!Number.isFinite(seconds)) {
    return "0:00";
  }

  const minutes =
    Math.floor(seconds / 60);

  const secs =
    Math.floor(seconds % 60);

  return (
    minutes +
    ":" +
    String(secs).padStart(2, "0")
  );
}


/* =========================================
              LIVE START
========================================= */

startButton.addEventListener(
  "click",
  async () => {

    opening.style.display =
      "none";

    ending.style.display =
      "none";

    liveScreen.style.display =
      "flex";

    liveMusic.currentTime = 0;

    try {

      await liveMusic.play();

      pauseButton.textContent =
        "❚❚";

      pauseButton.setAttribute(
        "aria-label",
        "一時停止"
      );

      isPaused = false;

    } catch (error) {

      console.error(
        "再生エラー:",
        error
      );

    }

  }
);


/* =========================================
               PAUSE / PLAY
========================================= */

pauseButton.addEventListener(
  "click",
  async () => {

    if (!isPaused) {

      liveMusic.pause();

      pauseButton.textContent =
        "▶";

      pauseButton.setAttribute(
        "aria-label",
        "再生"
      );

      isPaused = true;

    } else {

      try {

        await liveMusic.play();

        pauseButton.textContent =
          "❚❚";

        pauseButton.setAttribute(
          "aria-label",
          "一時停止"
        );

        isPaused = false;

      } catch (error) {

        console.error(
          "再生エラー:",
          error
        );

      }

    }

  }
);


/* =========================================
             10 SEC BACK
========================================= */

backButton.addEventListener(
  "click",
  () => {

    liveMusic.currentTime =
      Math.max(
        0,
        liveMusic.currentTime - 10
      );

  }
);


/* =========================================
             10 SEC FORWARD
========================================= */

forwardButton.addEventListener(
  "click",
  () => {

    if (
      Number.isFinite(
        liveMusic.duration
      )
    ) {

      liveMusic.currentTime =
        Math.min(
          liveMusic.duration,
          liveMusic.currentTime + 10
        );

    }

  }
);


/* =========================================
             MUSIC META
========================================= */

liveMusic.addEventListener(
  "loadedmetadata",
  () => {

    duration.textContent =
      formatTime(
        liveMusic.duration
      );

  }
);


/* =========================================
               PROGRESS
========================================= */

liveMusic.addEventListener(
  "timeupdate",
  () => {

    currentTime.textContent =
      formatTime(
        liveMusic.currentTime
      );

    if (
      Number.isFinite(
        liveMusic.duration
      ) &&
      liveMusic.duration > 0
    ) {

      const percentage =
        (
          liveMusic.currentTime /
          liveMusic.duration
        ) * 100;

      progressFill.style.width =
        percentage + "%";

    }

  }
);


/* =========================================
              SEEK BAR
========================================= */

progressBar.addEventListener(
  "click",
  (event) => {

    if (
      !Number.isFinite(
        liveMusic.duration
      )
    ) {
      return;
    }

    const rect =
      progressBar
        .getBoundingClientRect();

    const clickX =
      event.clientX - rect.left;

    const ratio =
      clickX / rect.width;

    liveMusic.currentTime =
      ratio *
      liveMusic.duration;

  }
);


/* =========================================
               END LIVE
========================================= */

liveMusic.addEventListener(
  "ended",
  () => {

    liveScreen.style.display =
      "none";

    ending.style.display =
      "flex";

    progressFill.style.width =
      "0%";

    currentTime.textContent =
      "0:00";

    liveMusic.currentTime = 0;

    pauseButton.textContent =
      "❚❚";

    isPaused = false;

  }
);


/* =========================================
               REPLAY
========================================= */

replayButton.addEventListener(
  "click",
  () => {

    ending.style.display =
      "none";

    opening.style.display =
      "flex";

    progressFill.style.width =
      "0%";

    currentTime.textContent =
      "0:00";

    liveMusic.currentTime = 0;

  }
);


/* =========================================
            MEMBER PROFILES
========================================= */

const memberProfiles = {
  rin: {
    name: "リン",
    color: "担当カラー：イエロー",
    rgb: "255, 211, 64",
    image: "images/members/rin.webp",
    comment: "キラキラで元気になれる！グミでみんなもハッピーになろうね☆"
  },
  miruru: {
    name: "ミフル",
    color: "担当カラー：グリーン",
    rgb: "62, 220, 143",
    image: "images/members/mifuru.webp",
    comment: "やさしい甘さに癒される〜！グミでみんなをやさしく包みたいな☆"
  },
  nami: {
    name: "ナミ",
    color: "担当カラー：ブルー",
    rgb: "69, 169, 255",
    image: "images/members/nami.webp",
    comment: "さっぱり爽やかでリフレッシュ！みんなの毎日がもっと輝きますように☆"
  },
  rira: {
    name: "リラ",
    color: "担当カラー：レッド",
    rgb: "255, 72, 82",
    image: "images/members/rira.webp",
    comment: "甘酸っぱくてときめきいっぱい！みんなにドキドキと元気を届けるよ〜☆"
  },
  megu: {
    name: "メグ",
    color: "担当カラー：パープル",
    rgb: "174, 103, 255",
    image: "images/members/megu.webp",
    comment: "コクのある甘さにうっとり…♪ごほうびグミでみんなの心を満たしたいな☆"
  },
  karen: {
    name: "カレン",
    color: "担当カラー：オレンジ",
    rgb: "255, 145, 47",
    image: "images/members/karen.webp",
    comment: "フルーティーでハッピー全開！みんなの楽しい時間をもっと盛り上げるよ☆"
  },
  miku: {
    name: "ミク",
    color: "担当カラー：ピンク",
    rgb: "255, 103, 190",
    image: "images/members/miku.webp",
    comment: "じゅわっと甘くて幸せいっぱい！グミでみんなの毎日をかわいく彩るね☆"
  }
};

const memberDialog =
  document.getElementById("memberDialog");

const memberDialogClose =
  document.getElementById("memberDialogClose");

const memberDialogName =
  document.getElementById("memberDialogName");

const memberDialogColor =
  document.getElementById("memberDialogColor");

const memberDialogComment =
  document.getElementById("memberDialogComment");

const memberDialogPortrait =
  document.getElementById("memberDialogPortrait");

const memberHotspots =
  document.querySelectorAll(".member-hotspot");

let selectedMemberButton = null;

memberHotspots.forEach((button) => {
  button.addEventListener("click", () => {
    const profile = memberProfiles[button.dataset.member];

    if (!profile) {
      return;
    }

    if (selectedMemberButton) {
      selectedMemberButton.classList.remove("is-selected");
    }

    selectedMemberButton = button;
    button.classList.add("is-selected");

    memberDialog.style.setProperty(
      "--member-rgb",
      profile.rgb
    );

    memberDialogName.textContent = profile.name;
    memberDialogColor.textContent = profile.color;
    memberDialogComment.textContent = profile.comment;
    memberDialogPortrait.src = profile.image;

    memberDialog.showModal();
  });
});

memberDialogClose.addEventListener("click", () => {
  memberDialog.close();
});

memberDialog.addEventListener("click", (event) => {
  if (event.target === memberDialog) {
    memberDialog.close();
  }
});
