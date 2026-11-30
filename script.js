// A HTML-elemek kiválasztása
const kartyak = document.querySelectorAll(".kartya");
const keresoInput = document.getElementById("keresoInput");
const szuroGombok = document.querySelectorAll(".szuro-gomb");
const darabSzam = document.getElementById("darabSzam");

let aktualisKategoria = "mind";

// Mentett adatok betöltése
let kedvencek = JSON.parse(localStorage.getItem("kedvencek")) || [];
let ontozesek = JSON.parse(localStorage.getItem("ontozesek")) || [];

// Új funkciók létrehozása
const funkciok = document.createElement("div");
funkciok.className = "uj-funkciok";

funkciok.innerHTML = `
    <div class="funkcio-doboz">
        <h3>🌱 Növénykvíz</h3>
        <p>Teszteld a növényismeretedet!</p>
        <button id="kvizGomb">Kvíz indítása</button>
        <div id="kvizEredmeny" class="funkcio-eredmeny"></div>
    </div>

    <div class="funkcio-doboz">
        <h3>🌸 Növényteszt</h3>
        <p>Melyik növény illik hozzád?</p>
        <button id="tesztGomb">Teszt indítása</button>
        <div id="tesztEredmeny" class="funkcio-eredmeny"></div>
    </div>

    <div class="funkcio-doboz">
        <h3>💧 Öntözési emlékeztető</h3>
        <p>A beállított öntözési dátumaid:</p>
        <div id="ontozesLista"></div>
    </div>

    <div class="funkcio-doboz">
        <h3>❤️ Kedvenc növényeim</h3>
        <p>Itt találod a kedvencnek jelölt növényeidet.</p>
        <div id="kedvencekLista"></div>
    </div>
`;

// A funkciók beszúrása a növények után
const viragRacs = document.querySelector(".virag-racs");
viragRacs.parentNode.insertBefore(
    funkciok,
    viragRacs.nextSibling
);

// Növénykártyák beállítása
kartyak.forEach(kartya => {
    const nev = kartya.querySelector("h3").textContent;

    // Kedvenc gomb létrehozása
    const kedvencGomb = document.createElement("button");
    kedvencGomb.className = "kedvenc-gomb";

    function kedvencAllapot() {
        if (kedvencek.includes(nev)) {
            kedvencGomb.textContent = "❤️";
            kedvencGomb.classList.add("kedvenc");
        } else {
            kedvencGomb.textContent = "♡";
            kedvencGomb.classList.remove("kedvenc");
        }
    }

    kedvencAllapot();
    kartya.appendChild(kedvencGomb);

    kedvencGomb.addEventListener("click", function(event) {
        event.stopPropagation();

        if (kedvencek.includes(nev)) {
            kedvencek = kedvencek.filter(elem => elem !== nev);
        } else {
            kedvencek.push(nev);
        }

        localStorage.setItem("kedvencek", JSON.stringify(kedvencek));

        kedvencAllapot();
        kedvencekMegjelenitese();
    });

    // Öntözés gomb létrehozása
    const ontozesGomb = document.createElement("button");
    ontozesGomb.className = "ontozes-gomb";
    ontozesGomb.textContent = "💧 Öntözés";

    kartya.appendChild(ontozesGomb);

    ontozesGomb.addEventListener("click", function(event) {
        event.stopPropagation();

        const napok = prompt(
            "Hány nap múlva szeretnéd megöntözni a növényt?"
        );

        if (napok === null) return;

        const nap = Number(napok);

        if (!Number.isInteger(nap) || nap < 1 || nap > 365) {
            alert("Kérlek, 1 és 365 közötti egész számot adj meg!");
            return;
        }

        const datum = new Date();
        datum.setDate(datum.getDate() + nap);

        const datumSzoveg = datum.toLocaleDateString("hu-HU");

        ontozesek = ontozesek.filter(elem => elem.nev !== nev);

        ontozesek.push({
            nev: nev,
            datum: datumSzoveg
        });

        localStorage.setItem("ontozesek", JSON.stringify(ontozesek));

        ontozesMegjelenitese();

        alert("Sikeresen beállítottad az öntözési dátumot! 🌱");
    });

    // Kártya megnyitása és bezárása
    kartya.addEventListener("click", function(event) {
        if (event.target.closest("button")) return;

        this.classList.toggle("nyitva");
    });
});

// Keresés és szűrés
function szures() {
    const keresettSzo = keresoInput.value.toLowerCase();
    let darab = 0;

    kartyak.forEach(kartya => {
        const nev = kartya.querySelector("h3").textContent.toLowerCase();
        const leiras = kartya.querySelector(".leiras").textContent.toLowerCase();

        const tipusSor = Array.from(
            kartya.querySelectorAll(".leiras p")
        ).find(p => p.textContent.includes("Típus:"));

        const tipus = tipusSor ? tipusSor.textContent : "";

        const megfeleloNev =
            nev.includes(keresettSzo) ||
            leiras.includes(keresettSzo);

        let megfeleloKategoria = true;

        if (aktualisKategoria === "Benti") {
            megfeleloKategoria = tipus.includes("Benti növény");
        }

        if (aktualisKategoria === "Kinti") {
            megfeleloKategoria = tipus.includes("Kinti növény");
        }

        if (megfeleloNev && megfeleloKategoria) {
            kartya.classList.remove("elrejtve");
            darab++;
        } else {
            kartya.classList.add("elrejtve");
            kartya.classList.remove("nyitva");
        }
    });

    darabSzam.textContent = darab;
}

keresoInput.addEventListener("input", szures);

// Szűrőgombok működése
szuroGombok.forEach(gomb => {
    gomb.addEventListener("click", function() {
        szuroGombok.forEach(elem => {
            elem.classList.remove("active");
        });

        this.classList.add("active");
        aktualisKategoria = this.dataset.kategoria;

        szures();
    });
});

// Kedvencek megjelenítése
function kedvencekMegjelenitese() {
    const lista = document.getElementById("kedvencekLista");
    lista.innerHTML = "";

    if (kedvencek.length === 0) {
        lista.textContent = "Még nincs kedvenc növényed.";
        return;
    }

    kedvencek.forEach(nev => {
        const sor = document.createElement("p");
        sor.className = "kedvenc-sor";
        sor.textContent = "❤️ " + nev;
        lista.appendChild(sor);
    });
}

// Öntözési dátumok megjelenítése
function ontozesMegjelenitese() {
    const lista = document.getElementById("ontozesLista");
    lista.innerHTML = "";

    if (ontozesek.length === 0) {
        lista.textContent = "Még nincs beállított emlékeztető.";
        return;
    }

    ontozesek.forEach(elem => {
        const sor = document.createElement("p");
        sor.className = "ontozes-sor";
        sor.textContent = "💧 " + elem.nev + " – " + elem.datum;

        lista.appendChild(sor);
    });
}

// Növénykvíz (csak 1, 2, 3 gombokkal választható)
document.getElementById("kvizGomb").addEventListener("click", function() {
    const kerdesek = [
        {
            kerdes: "Melyik növény követi fiatal korában a Nap mozgását?",
            valaszok: ["1. Orchidea", "2. Napraforgó", "3. Tulipán"],
            helyes: 1,
            magyarazat: "A napraforgó fiatal virágfeje követi a Nap mozgását."
        },
        {
            kerdes: "Melyik növény bírja különösen jól a szárazságot?",
            valaszok: ["1. Kövirózsa", "2. Hortenzia", "3. Vitorlavirág"],
            helyes: 0,
            magyarazat: "A kövirózsa húsos leveleiben vizet tárol."
        },
        {
            kerdes: "Melyik növény kedveli a párás környezetet?",
            valaszok: ["1. Kaktusz", "2. Flamingóvirág", "3. Levendula"],
            helyes: 1,
            magyarazat: "A flamingóvirág trópusi növény, ezért szereti a párát."
        }
    ];

    const kerdes = kerdesek[Math.floor(Math.random() * kerdesek.length)];
    const eredmeny = document.getElementById("kvizEredmeny");
    
    eredmeny.innerHTML = `<p><strong>${kerdes.kerdes}</strong></p>`;
    
    kerdes.valaszok.forEach((szoveg, index) => {
        const gomb = document.createElement("button");
        gomb.textContent = szoveg;
        gomb.style.margin = "5px";
        
        gomb.addEventListener("click", function() {
            if (index === kerdes.helyes) {
                eredmeny.innerHTML = "<p>Helyes válasz! Ügyes vagy! 🌸</p>";
            } else {
                eredmeny.innerHTML = `<p>Nem egészen! ${kerdes.magyarazat}</p>`;
            }
        });
        
        eredmeny.appendChild(gomb);
    });
});

// Milyen növény illik hozzád? (csak 1, 2, 3 gombokkal választható)
document.getElementById("tesztGomb").addEventListener("click", function() {
    const eredmeny = document.getElementById("tesztEredmeny");
    
    eredmeny.innerHTML = `
        <p><strong>Milyen helyet kedvelsz a legjobban?</strong></p>
        <button class="teszt-valasz" data-valasz="1" style="margin: 5px;">1. Napos, meleg helyet</button>
        <button class="teszt-valasz" data-valasz="2" style="margin: 5px;">2. Árnyékos, nyugodt helyet</button>
        <button class="teszt-valasz" data-valasz="3" style="margin: 5px;">3. Világos, otthonos helyet</button>
    `;

    eredmeny.querySelectorAll(".teszt-valasz").forEach(gomb => {
        gomb.addEventListener("click", function() {
            const valasz = this.dataset.valasz;
            if (valasz === "1") {
                eredmeny.innerHTML = "<p>Hozzád a levendula illik! 💜</p>";
            } else if (valasz === "2") {
                eredmeny.innerHTML = "<p>Hozzád a vitorlavirág illik! 🌿</p>";
            } else if (valasz === "3") {
                eredmeny.innerHTML = "<p>Hozzád az orchidea illik! 🌸</p>";
            }
        });
    });
});

// Kapcsolati űrlap ellenőrzése
const kapcsolatForm = document.getElementById("kapcsolatForm");

// Csak betűk engedélyezése a név mezőben
const nevMezo = kapcsolatForm.querySelector("input[type='text']");
if (nevMezo) {
    nevMezo.addEventListener("input", function() {
        this.value = this.value.replace(/[^A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű\s]/g, "");
    });
}

kapcsolatForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const telefon = document.getElementById("telefon").value.trim();
    const telefonHiba = document.getElementById("telefonHiba");
const joTelefon = /^06\d{9}$/.test(telefon);
if (!joTelefon) {
telefonHiba.style.display = "block";
return;
}
telefonHiba.style.display = "none";
alert("Az űrlap kitöltése sikeres!");
kapcsolatForm.reset();
});
// Vissza a tetejére gomb
const topGomb = document.getElementById("topGomb");
window.addEventListener("scroll", function() {
if (window.scrollY > 300) {
topGomb.style.display = "block";
} else {
topGomb.style.display = "none";
}
});
topGomb.addEventListener("click", function() {
window.scrollTo({
top: 0,
behavior: "smooth"
});
});
// Kezdeti megjelenítés
szures();
kedvencekMegjelenitese();
ontozesMegjelenitese();
// Fejléc címének eltüntetése görgetéskor
const fejléc = document.querySelector("header");
window.addEventListener("scroll", function () {
if (window.scrollY > 50) {
fejléc.classList.add("elrejtve");
} else {
fejléc.classList.remove("elrejtve");
}
});
// Időjárás API (Mátészalka koordinátáival)
const apiUrl = "open-meteo.com";
fetch(apiUrl)
.then(valasz => valasz.json())
.then(adat => {
const homerseklet = adat.current_weather.temperature;
let tipp = "";
if (homerseklet > 25) {
tipp = "☀️ Kánikula van! A kinti virágokat ma mindenképp locsold meg!";
} else if (homerseklet < 5) {
tipp = "❄️ Hideg van! A fagyérzékeny növényeket (pl. muskátli, leander) vidd védett helyre!";
} else {
tipp = "🌱 Kellemes az idő, elég a szokásos ütemterv szerint öntözni.";
}
const doboz = document.getElementById("idojaras-doboz");
if (doboz) {
doboz.innerHTML = `<strong>Aktuális hőmérséklet: ${homerseklet} °C</strong><br>${tipp}`;
}
})
.catch(hiba => {
const doboz = document.getElementById("idojaras-doboz");
if (doboz) {
doboz.innerHTML = "Nem sikerült betölteni az időjárást.";
}
});
