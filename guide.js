const byId = id => document.getElementById(id);
const cars = window.CARS.filter(car => car.brand === "HOT WHEELS");
const byCode = new Map(cars.map(car => [car.code, car]));
const notes = new Map();
for (const [theme, question, first, firstClue, second, secondClue] of pairs) {
  notes.set(first, { theme, question, clue: firstClue, partner: second });
  notes.set(second, { theme, question, clue: secondClue, partner: first });
}

// Newly added cars can still be explored before a comparison is written.
function noteFor(car) {
  return notes.get(car.code) || {
    theme: "New arrivals",
    question: "What makes this one yours?",
    clue: "Look at the wheels, paint and lettering. Which detail would help you recognise this car in a different colour?"
  };
}

const choices = pairs.map(pair => pair[2]).filter(code => byCode.has(code));
for (const car of cars) {
  const partner = noteFor(car).partner;
  if (!byCode.has(partner) && !choices.includes(car.code)) choices.push(car.code);
}

function entry(car) {
  const card = byId("entry").content.cloneNode(true);
  const photo = card.querySelector(".photo");
  photo.href = "index.html?car=" + encodeURIComponent(car.code);
  photo.querySelector("img").src = "img/full/" + car.code + ".jpg";
  photo.querySelector("img").alt = car.model;
  photo.querySelector("span").textContent = "View in garage ↗";
  const bay = document.createElement("span");
  bay.className = "bay";
  bay.textContent = "Bay " + String(car.id).padStart(2, "0");
  card.querySelector(".meta").append(bay, "Ruhaan’s rating ★ " + car.rating + "/5 · Owned ×" + car.qty);
  card.querySelector("h3").textContent = car.model;
  card.querySelector("p").textContent = noteFor(car).clue;
  const release = card.querySelector(".release");
  if (releases[car.code]) {
    const [year, series, toy, details, url] = releases[car.code];
    const source = document.createElement("a");
    source.href = url;
    source.textContent = year + " · " + series + " · " + toy + " ↗";
    const specs = document.createElement("span");
    specs.textContent = details;
    release.append("Possible release", source, specs);
  } else {
    release.textContent = "Collector check · Find the toy code on the back of the package.";
  }
  return card;
}

function showCar() {
  const car = byCode.get(location.hash.slice(1)) || byCode.get(choices[0]);
  if (!car) return;
  const note = noteFor(car);
  const partner = byCode.get(note.partner);
  const index = choices.findIndex(code => code === car.code || code === note.partner);
  byId("jump").value = car.code;
  byId("theme").textContent = note.theme + "   /   " + (index + 1) + " of " + choices.length;
  byId("question").textContent = note.question;
  byId("comparison").replaceChildren(entry(car));
  if (partner) byId("comparison").append(entry(partner));
  byId("prev").onclick = () => selectCar(choices[(index + choices.length - 1) % choices.length]);
  byId("next").onclick = () => selectCar(choices[(index + 1) % choices.length]);
  document.querySelectorAll("#grid button").forEach(button => {
    button.setAttribute("aria-current", String(button.value === car.code));
  });
}

function selectCar(code) {
  if (location.hash !== "#" + code) history.pushState(null, "", "#" + code);
  showCar();
  if (!byId("feature").contains(document.activeElement)) {
    byId("feature").focus({preventScroll: true});
  }
  byId("feature").scrollIntoView({block: "start"});
}

function filterCars(theme) {
  for (const button of byId("filters").children) {
    button.setAttribute("aria-pressed", String(button.value === theme));
  }
  for (const button of byId("grid").children) {
    button.hidden = theme !== "All" && noteFor(byCode.get(button.value)).theme !== theme;
  }
}

byId("intro").textContent = cars.length + " models from Ruhaan’s collection. Pick a pair and spot the details together.";
for (const car of [...cars].sort((a, b) => a.model.localeCompare(b.model))) {
  byId("jump").add(new Option(car.model + " · Bay " + String(car.id).padStart(2, "0"), car.code));
  const button = document.createElement("button");
  button.value = car.code;
  const image = new Image();
  image.loading = "lazy";
  image.src = "img/thumb/" + car.code + ".jpg";
  image.alt = "";
  button.append(image, car.model);
  button.onclick = () => selectCar(car.code);
  byId("grid").append(button);
}
for (const theme of new Set(["All", ...cars.map(car => noteFor(car).theme)])) {
  const button = document.createElement("button");
  button.textContent = button.value = theme;
  button.onclick = () => filterCars(theme);
  byId("filters").append(button);
}
byId("jump").onchange = event => selectCar(event.target.value);
window.addEventListener("hashchange", showCar);
filterCars("All");
showCar();
