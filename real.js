const byId = id => document.getElementById(id);
const cars = window.CARS.filter(car => window.REAL_CARS[car.code]);
const bay = car => "Bay " + String(car.id).padStart(2, "0");

byId("tally").textContent = cars.length + " of " + window.CARS.length + " garage models matched";
for (const car of cars) {
  const label = bay(car) + " · " + car.model;
  byId("jump").add(new Option(label, car.code));
  const link = document.createElement("a");
  link.href = "#" + car.code;
  const image = document.createElement("img");
  image.src = "img/thumb/" + car.code + ".jpg";
  image.alt = "";
  image.loading = "lazy";
  link.append(image, label);
  byId("bays").append(link);
}

function compare() {
  const code = location.hash.slice(1) || "HW028";
  const index = Math.max(0, cars.findIndex(car => car.code === code));
  const car = cars[index];
  const match = window.REAL_CARS[car.code];
  byId("jump").value = car.code;
  byId("bay").textContent = bay(car);
  byId("model").textContent = car.model;
  byId("name").textContent = match.name;
  byId("toy").src = "img/full/" + car.code + ".jpg";
  byId("toy").alt = "Open Ruhaan’s " + car.model + " in the garage";
  byId("real").src = "img/real/" + car.code + ".webp";
  byId("real").alt = match.name;
  byId("clue").textContent = match.clue;
  byId("source").textContent = match.author;
  byId("source").href = match.source;
  byId("license").textContent = match.license;
  if (match.licenseUrl) byId("license").href = match.licenseUrl;
  else byId("license").removeAttribute("href");
  byId("garage").href = "index.html?car=" + car.code;
  byId("return").href = byId("garage").href;
  byId("return").textContent = "Open " + bay(car) + " in the garage ↗";
  byId("prev").href = "#" + cars.at(index - 1).code;
  byId("next").href = "#" + cars[(index + 1) % cars.length].code;
  for (const link of byId("bays").children) {
    link.setAttribute("aria-current", String(link.hash === "#" + car.code));
  }
}

byId("jump").onchange = event => { location.hash = event.target.value; };
if (cars.length) {
  byId("bays").onclick = event => {
    if (event.target.closest("a")) {
      byId("jump").focus();
      window.scrollTo(0, 0);
    }
  };
  window.addEventListener("hashchange", () => {
    compare();
    window.scrollTo(0, 0);
  });
  compare();
} else {
  document.querySelector("section").hidden = true;
}
