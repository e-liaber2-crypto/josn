let alleVapen = [];

const sok = document.getElementById("sok");
const type = document.getElementById("type");
const liste = document.getElementById("vapenListe");
const resultat = document.getElementById("resultat");

// Hent våpena frå JSON-fila når sida opnar
fetch("vapen.json")
    .then(svar => svar.json())
    .then(data => {
        alleVapen = data;
        visVapen();
    })
    .catch(() => {
        resultat.textContent = "Klarte ikkje å hente våpena.";
    });

// Bruk det same vindauget for alle bileta
function visDetaljar(vapen) {
    let stortBilete = document.getElementById("stortBilete");
    stortBilete.src = vapen.bilete;
    stortBilete.alt = vapen.name + " i Counter-Strike 2";
    document.getElementById("vapenNamn").textContent = vapen.name;
    document.getElementById("vapenInfo").textContent = vapen.type + " · Pris i spelet: $" + vapen.price;
    document.getElementById("detaljar").showModal();
}

function visVapen() {
    liste.innerHTML = "";
    let soketekst = sok.value.toLowerCase().trim();
    let tal = 0;

    for (let vapen of alleVapen) {
        let rettNamn = vapen.name.toLowerCase().includes(soketekst);
        // Tom verdi betyr at brukaren har valt alle typar
        let rettType = type.value === "" || type.value === vapen.type;

        if (rettNamn && rettType) {
            let kort = document.createElement("article");
            let namn = document.createElement("h3");
            let bilete = document.createElement("img");
            let info = document.createElement("p");

            namn.textContent = vapen.name;
            bilete.src = vapen.bilete;
            bilete.alt = vapen.name + " i Counter-Strike 2";
            info.textContent = vapen.type + " · $" + vapen.price;

            // Ein knapp gjer at biletet også kan opnast med tastaturet
            let knapp = document.createElement("button");
            knapp.setAttribute("aria-label", "Vis større bilete av " + vapen.name);
            knapp.append(bilete);
            knapp.addEventListener("click", function () {
                visDetaljar(vapen);
            });

            kort.append(namn, knapp, info);
            liste.append(kort);
            tal++;
        }
    }

    resultat.textContent = tal + " våpen";
    if (tal === 0) {
        resultat.textContent = "Ingen treff. Prøv eit anna søk.";
    }
}

sok.addEventListener("input", visVapen);
type.addEventListener("change", visVapen);

document.getElementById("nullstill").addEventListener("click", function () {
    sok.value = "";
    type.value = "";
    visVapen();
    sok.focus();
});
