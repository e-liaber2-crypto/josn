const finn = id => document.getElementById(id);
const kategoriar = {
  "Assault Rifle": "Rifler",
  "Pistol": "Pistolar",
  "Sniper Rifle": "Skarpskyttarrifler",
  "SMG": "SMG",
  "Shotgun": "Hagler",
  "Machine Gun": "Maskingevær"
};

let alleVapen = [];
let kategori = "";
let berreFavorittar = false;
let indeks = 0;
let favorittar = new Set();

function lagFilter() {
  for (const type of ["", ...Object.keys(kategoriar)]) {
    const knapp = document.createElement("button");
    knapp.textContent = kategoriar[type] || "Alle";
    knapp.dataset.type = type;
    knapp.onclick = () => {
      kategori = type;
      visVapen();
    };
    finn("kategoriar").append(knapp);
  }
}

function visUtvald(steg) {
  if (!alleVapen.length) return;
  indeks = (indeks + steg + alleVapen.length) % alleVapen.length;
  finn("utvald").src = alleVapen[indeks].bilete;
  finn("utvald").alt = alleVapen[indeks].name + " i Counter-Strike 2";
  finn("namn").textContent = alleVapen[indeks].name;
}

function oppdaterTal() {
  finn("tal").textContent = favorittar.size;
}

function lagKort(vapen) {
  const kort = finn("kort").content.cloneNode(true);
  kort.querySelector("small").textContent = vapen.type;
  kort.querySelector("h3").textContent = vapen.name;
  kort.querySelector("b").textContent = "$" + vapen.price;
  kort.querySelector("img").src = vapen.bilete;
  kort.querySelector("img").alt = vapen.name + " i Counter-Strike 2";

  const knapp = kort.querySelector("button");
  knapp.setAttribute("aria-label", "Favoritt – " + vapen.name);
  knapp.setAttribute("aria-pressed", favorittar.has(vapen.name));
  knapp.onclick = () => {
    if (favorittar.has(vapen.name)) favorittar.delete(vapen.name);
    else favorittar.add(vapen.name);
    try {
      localStorage.setItem("cs-favorittar", JSON.stringify([...favorittar]));
    } catch {
      // Favorittane fungerer framleis så lenge sida er open.
    }
    oppdaterTal();
    knapp.setAttribute("aria-pressed", favorittar.has(vapen.name));
    if (berreFavorittar) {
      const plass = [...finn("vapenListe").querySelectorAll("button")].indexOf(knapp);
      visVapen();
      const knappar = finn("vapenListe").querySelectorAll("button");
      (knappar[plass] || knappar[plass - 1] || finn("favorittar")).focus();
    }
  };
  return kort;
}

// Gjer at t.d. «ak47» og «AK-47» gir same treff.
function normaliser(tekst) {
  return tekst.toLowerCase().replace(/[\s-]/g, "");
}

function visVapen() {
  const sok = normaliser(finn("sok").value);
  const treff = alleVapen.filter(v =>
    (!kategori || kategori === v.type) &&
    (!berreFavorittar || favorittar.has(v.name)) &&
    normaliser(v.name).includes(sok)
  );

  const sortering = finn("sort").value;
  if (sortering === "stig") treff.sort((a, b) => a.price - b.price);
  if (sortering === "fall") treff.sort((a, b) => b.price - a.price);
  if (sortering === "az") treff.sort((a, b) => a.name.localeCompare(b.name, "nn"));

  for (const knapp of finn("kategoriar").children) {
    knapp.setAttribute("aria-pressed", knapp.dataset.type === kategori);
  }
  finn("alle").setAttribute("aria-pressed", !berreFavorittar);
  finn("favorittar").setAttribute("aria-pressed", berreFavorittar);
  finn("tittel").textContent = berreFavorittar ? "Favorittar" : kategoriar[kategori] || "Alle våpen";
  finn("resultat").textContent = treff.length;
  finn("vapenListe").replaceChildren(...treff.map(lagKort));
  finn("tom").hidden = treff.length > 0;
  finn("tom").querySelector("p").textContent = berreFavorittar && !favorittar.size
    ? "Trykk på stjerna på eit kort for å lagre ein favoritt."
    : "Ingen treff. Prøv eit anna namn eller ein annan kategori.";
}

function velVisning(favorittmodus) {
  berreFavorittar = favorittmodus;
  kategori = "";
  finn("sok").value = "";
  visVapen();
}

async function start() {
  const svar = await fetch("vapen.json");
  if (!svar.ok) throw new Error(svar.status);
  alleVapen = await svar.json();
  try {
    const lagra = JSON.parse(localStorage.getItem("cs-favorittar")) || [];
    favorittar = new Set(lagra.filter(namn => alleVapen.some(v => v.name === namn)));
  } catch {
    favorittar.clear();
  }
  finn("info").textContent = alleVapen.length + " våpen  /  " + new Set(alleVapen.map(v => v.type)).size + " kategoriar";
  finn("prev").onclick = () => visUtvald(-1);
  finn("next").onclick = () => visUtvald(1);
  finn("alle").onclick = () => velVisning(false);
  finn("favorittar").onclick = () => velVisning(true);
  finn("tom").querySelector("button").onclick = () => velVisning(false);
  finn("sok").oninput = visVapen;
  finn("sort").onchange = visVapen;
  lagFilter();
  oppdaterTal();
  visUtvald(0);
  visVapen();
}

start().catch(() => {
  finn("vapenListe").textContent = "Klarte ikkje å laste vapen.json. Opne sida med Live Server og prøv igjen.";
});
