// 1. Pobieramy lupę, obiekty i całą scenę (.stage)
const glass = document.querySelector(".magnifying-glass");
const objects = document.querySelectorAll(".object");
const stage = document.querySelector(".stage");

// 2. Zapamiętujemy pozycję lupy (x i y)
let x = 0;
let y = 0;

// 3. Gdy ktoś naciśnie klawisz...
document.onkeydown = function (event) {
    // a. ignorujemy klawisze inne niż strzałki
    if (!event.key.includes("Arrow")) return;
    event.preventDefault();

    // b. update: zmieniamy x i y co 10px
    if (event.key === "ArrowUp") y -= 10;
    if (event.key === "ArrowDown") y += 10;
    if (event.key === "ArrowLeft") x -= 10;
    if (event.key === "ArrowRight") x += 10;

    // c. limit: nie pozwalamy lupie wyjechać poza biurko
    if (x < 0) x = 0;
    if (x > 600) x = 600;
    if (y < 0) y = 0;
    if (y > 300) y = 300;

    // d. move: przesuwamy lupę
    glass.style.left = x - 10 + "px";
    glass.style.top = y - 10 + "px";

    // e. check: resetujemy szuflady, potem sprawdzamy czy stoimy na obiekcie
    stage.className = "stage";

    for (const item of objects) {
        if (x === item.offsetLeft && y === item.offsetTop) {
            item.classList.add("big");
            stage.classList.add("open-" + item.id);
        } else {
            item.classList.remove("big");
        }
    }
};