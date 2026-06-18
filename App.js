const modal = document.querySelector("#note-modal");
const Description = document.querySelector("#Description");
const savenote = document.querySelector("#save-note");
const Title = document.querySelector("#Title");
const mode = document.querySelector("#mode");
const alertdv = document.querySelector("#alertdv");
const btnclear = document.querySelector("#clear-note");
const notecardconatiner = document.querySelector("#note-card-conatiner");
const clear = document.querySelector("#clear");
const btnmodal = document.querySelector("#btnmodal");
const notefilter = document.querySelector("#notefilter");
const btntopscrool = document.querySelector("#btn-top-scrool");
let Notes = [];

modal.addEventListener("show.bs.modal", () => {
  Title.value = "";
  Description.setAttribute("style", "height:207px");
  Description.value = "";
});

modal.addEventListener("shown.bs.modal", () => {
  Title.focus();
});

modal.addEventListener("keydown", (e) => {
  if (e.keyCode === 13) {
    e.preventDefault();
    savenote.click();
  }
  if (e.keyCode === 46) {
    e.preventDefault();
    btnclear.click();
  }
});


btnclear.addEventListener("click", () => {
  Title.value = "";
  Description.value = "";
});

mode.addEventListener("click", () => {
  if (!document.body.classList.contains("dark")) {
    document.body.classList.add("dark");
    localStorage.setItem("Mode", "Dark");
    mode.innerHTML = "<i class='fa-solid fa-sun me-1'></i>Light Mode";
  } else {
    document.body.classList.remove("dark");
    localStorage.setItem("Mode", "Default");
    mode.innerHTML = "<i class='fa-solid fa-moon me-1'></i>Dark Mode";
  }
});

notefilter.addEventListener("keydown", (e) => {
  if (e.keyCode === 13) {
    const allcards = document.querySelectorAll(".Note-Card");
    const valuefilter = notefilter.value
      .toLocaleLowerCase()
      .replace(/\s+/g, "")
      .trim();
    allcards.forEach((n) => {
      const title = n
        .querySelector(".note-title")
        .textContent.toLocaleLowerCase()
        .replace(/\s+/g, "")
        .trim();
      if (title.includes(valuefilter)) {
        n.setAttribute("style", "display: block");
      } else {
        n.setAttribute("style", "display: none");
      }
    });
  }
});

document.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("Mode") === "Dark") {
    document.body.classList.add("dark");
    mode.innerHTML = "<i class='fa-solid fa-sun me-1'></i>Light Mode";
  }
  loadFromStorage();
  controldisabledfilter();
  controldisabledallclear();
  ScroolControl();
});

btnmodal.addEventListener("click", () => {
  const modalInstance = bootstrap.Modal.getOrCreateInstance(modal);
  modalInstance.show();
});

btntopscrool.addEventListener("click", () => {
  document.documentElement.scrollTop = 0;
});

notecardconatiner.addEventListener("click", (e) => {
  if (e.target.className === "fa-solid fa-trash ms-2") {
    Swal.fire({
      title: "Warning",
      text: "Are you sure you want to delete the selected note?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes",
      confirmButtonColor: "red",
    }).then((result) => {
      if (result.isConfirmed) {
        const parent = e.target.parentElement.parentElement;
        const dateselect =
          e.target.parentElement.parentElement.querySelector(
            ".note-date",
          ).innerHTML;
        parent.remove();
        const arrayupdate = JSON.parse(localStorage.getItem("NotesArray"));
        Notes = arrayupdate.filter((note) => note.date !== dateselect);
        savestroge();
        renderNotes();
        controldisabledfilter();
        controldisabledallclear();
      }
    });
  }
});

savenote.addEventListener("click", () => {
  const title = Title.value.trim();
  const description = Description.value.trim();
  if (title === "" || description === "") {
    AlertMessage("Warning! Title or Description empty");
  } else {
    CreateNoteCard(title, description);
  }
});

window.addEventListener("scroll", () => {
  ScroolControl();
});

function ScroolControl() {
  btntopscrool.classList.toggle("d-none", window.scrollY <= 100);
}

function AlertMessage(TextContent) {
  const div = document.createElement("div");
  const btn = document.createElement("button");
  if (document.body.classList.contains("dark")) {
    div.className = "alert alert-dark fw-bold text-center";
  } else {
    div.className = "alert alert-warning text-center";
  }
  div.role = "alert";
  btn.type = "button";
  btn.className = "btn-close ms-3";
  btn.setAttribute("data-bs-dismiss", "alert");
  btn.setAttribute("aria-label", "Close");
  div.textContent = TextContent;
  div.appendChild(btn);
  alertdv.appendChild(div);
  if (div) {
    setInterval(() => {
      div.remove();
    }, 3000);
  }
}

clear.addEventListener("click", () => {
  Swal.fire({
    title: "Warning",
    text: "Are you sure you want to clear the current notes?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes",
    confirmButtonColor: "red",
  }).then((result) => {
    if (result.isConfirmed) {
      Notes = [];
      localStorage.removeItem("NotesArray");
      renderNotes();
      controldisabledfilter();
      controldisabledallclear();
    }
  });
});

function CreateNoteCard(title, description) {
  const divglobal = document.createElement("div");
  const divtitle = document.createElement("div");
  const divdescripton = document.createElement("div");
  const divtimespan = document.createElement("span");
  const divtime = document.createElement("div");
  const itrash = document.createElement("i");
  divtitle.textContent = title;
  divdescripton.textContent = description;
  divtimespan.innerHTML = `<i class="fa-solid fa-calendar me-1"></i> ${new Date().toLocaleString()}`;
  divtime.className = "text-end mb-3 pe-3";
  divtimespan.className = "note-date";
  itrash.className = "fa-solid fa-trash ms-2";
  divglobal.className = "Note-Card";
  divtitle.className = "note-title";
  divdescripton.className = "note-description";
  divtime.append(divtimespan, itrash);
  divglobal.append(divtime, divtitle, divdescripton);
  notecardconatiner.appendChild(divglobal);
  let note = {
    title: title,
    description: description,
    date: divtimespan.innerHTML,
  };
  Notes.push(note);
  savestroge();
  renderNotes();
  const modalInstance = bootstrap.Modal.getOrCreateInstance(modal);
  modalInstance.hide();
  controldisabledfilter();
  controldisabledallclear();
}

function loadFromStorage() {
  let data = localStorage.getItem("NotesArray");
  if (data) {
    Notes = JSON.parse(data);
  } else {
    Notes = [];
  }
  renderNotes();
}

function renderNotes() {
  notecardconatiner.innerHTML = "";
  Notes.forEach((note) => {
    notecardconatiner.innerHTML += `
            <div class="Note-Card">
                <div class="text-end mb-3 pe-3">
                <span class="note-date">${note.date}</span>
                <i class="fa-solid fa-trash ms-2"></i>
                </div>
                <div class="note-title">${note.title}</div>
                <div class="note-description">${note.description}</div>
            </div>
           `;
  });
}

function savestroge() {
  localStorage.setItem("NotesArray", JSON.stringify(Notes));
}

function controldisabledfilter() {
  const allcards = document.querySelectorAll(".Note-Card");
  if (allcards.length > 2) {
    notefilter.disabled = false;
  } else {
    notefilter.disabled = true;
  }
}

function controldisabledallclear() {
  const allcards = document.querySelectorAll(".Note-Card");
  if (allcards.length > 0) {
    clear.disabled = false;
  } else {
    clear.disabled = true;
  }
}
