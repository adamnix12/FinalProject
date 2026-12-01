const selectScreen = document.getElementById("selectScreen");
const battleScreen = document.getElementById("battleScreen");

const pokemonList = document.getElementById("pokemonList");
const winsDisplay = document.getElementById("wins");

const moveButtons = document.getElementById("moveButtons");
const battleLog = document.getElementById("battleLog");

const playAgainButton = document.getElementById("playAgain");

let pokemans = [];

let playerPokemon = null;
let opponentPokemon = null;

let battleOver = false;

const typeChart = {
    fire: {
        strongAgainst: ["grass"],
        weakAgainst: ["water"]
    },

    water: {
        strongAgainst: ["fire"],
        weakAgainst: ["grass"]
    },

    grass: {
        strongAgainst: ["water"],
        weakAgainst: ["fire"]
    }
};

fetch("data/pokedex.json")
    .then(response => response.json())
    .then(data => {

        pokemans = data;

        showSelectScreen();

    });

function showSelectScreen() {

    selectScreen.classList.remove("hidden");
    battleScreen.classList.add("hidden");

    let wins = localStorage.getItem("pokemonWins");

    if (wins === null) {
        wins = 0;
    }

    winsDisplay.textContent = "Wins: " + wins;


    pokemonList.innerHTML = "";

    pokemans.forEach(p => {

        let card = document.createElement("div");

        card.className = "pokemon-card";

        card.innerHTML = `
            <img src="${p.sprite}" alt="${p.name}">
            <h3>${p.name}</h3>
            <p>Type: ${p.type}</p>
            <p>HP: ${p.hp}</p>
            <button>Choose Pokémon</button>
        `;

        card.addEventListener("click", function() {

            startBattle(p.id);

        });


        pokemonList.appendChild(card);

    });

}

function startBattle(id) {

    let chosenPokemon = pokemans.find(p => p.id === id);

    playerPokemon = {
        ...chosenPokemon,
        currentHP: chosenPokemon.hp
    };

    let possibleOpponents = pokemans.filter(p => p.id !== id);

    let randomNumber = Math.floor(Math.random() * possibleOpponents.length);

    let chosenOpponent = possibleOpponents[randomNumber];

    opponentPokemon = {
        ...chosenOpponent,
        currentHP: chosenOpponent.hp
    };

    battleOver = false;

    selectScreen.classList.add("hidden");
    battleScreen.classList.remove("hidden");

    document.getElementById("playerName").textContent =
        playerPokemon.name;

    document.getElementById("playerImage").src =
        playerPokemon.sprite;

    document.getElementById("playerType").textContent =
        "Type: " + playerPokemon.type;

    document.getElementById("opponentName").textContent =
        opponentPokemon.name;

    document.getElementById("opponentImage").src =
        opponentPokemon.sprite;

    document.getElementById("opponentType").textContent =
        "Type: " + opponentPokemon.type;

    battleLog.innerHTML = "<p>A wild " +
        opponentPokemon.name + " appeared!</p>";

    playAgainButton.classList.add("hidden");

    moveButtons.innerHTML = "";

    playerPokemon.moves.forEach(move => {

        let button = document.createElement("button");

        button.textContent = move.name;

        button.addEventListener("click", function() {

            attack(move);

        });

        moveButtons.appendChild(button);

    });


    updateHealth();

}

function getMultiplier(attackerType, defenderType) {

    let multiplier = 1;

    if (
        typeChart[attackerType] &&
        typeChart[attackerType].strongAgainst.includes(defenderType)
    ) {

        multiplier = 2;

    }

    else if (
        typeChart[attackerType] &&
        typeChart[attackerType].weakAgainst.includes(defenderType)
    ) {

        multiplier = 0.5;

    }

    return multiplier;

}

function attack(move) {

    if (battleOver) {
        return;
    }

    let hitRoll = Math.random() * 100;


    if (hitRoll <= move.accuracy) {

        let multiplier = getMultiplier(
            move.type,
            opponentPokemon.type
        );

        let damage = Math.floor(move.power * multiplier);

        opponentPokemon.currentHP -= damage;

        if (opponentPokemon.currentHP < 0) {
            opponentPokemon.currentHP = 0;
        }

        battleLog.innerHTML += `
            <p>
                ${playerPokemon.name} used ${move.name}!
                It dealt ${damage} damage!
            </p>
        `;

        if (multiplier === 2) {

            battleLog.innerHTML +=
                "<p>It's super effective!</p>";

        }

        else if (multiplier === 0.5) {

            battleLog.innerHTML +=
                "<p>It's not very effective.</p>";

        }

    }

    else {

        battleLog.innerHTML += `
            <p>${playerPokemon.name}'s attack missed!</p>
        `;

    }

    updateHealth();

    if (opponentPokemon.currentHP <= 0) {

        endBattle("win");

        return;

    }

    opponentAttack();

}

function opponentAttack() {

    if (battleOver) {
        return;
    }

    let randomNumber = Math.floor(
        Math.random() * opponentPokemon.moves.length
    );

    let move = opponentPokemon.moves[randomNumber];

    let hitRoll = Math.random() * 100;


    if (hitRoll <= move.accuracy) {

        let multiplier = getMultiplier(
            move.type,
            playerPokemon.type
        );

        let damage = Math.floor(move.power * multiplier);

        playerPokemon.currentHP -= damage;

        if (playerPokemon.currentHP < 0) {
            playerPokemon.currentHP = 0;
        }

        battleLog.innerHTML += `
            <p>
                ${opponentPokemon.name} used ${move.name}!
                It dealt ${damage} damage!
            </p>
        `;


        if (multiplier === 2) {

            battleLog.innerHTML +=
                "<p>It's super effective!</p>";

        }

        else if (multiplier === 0.5) {

            battleLog.innerHTML +=
                "<p>It's not very effective.</p>";

        }

    }

    else {

        battleLog.innerHTML += `
            <p>${opponentPokemon.name}'s attack missed!</p>
        `;

    }

    updateHealth();

    if (playerPokemon.currentHP <= 0) {

        endBattle("loss");

        return;

    }

}

function updateHealth() {

    document.getElementById("playerHP").textContent =
        "HP: " + playerPokemon.currentHP +
        " / " + playerPokemon.hp;

    document.getElementById("opponentHP").textContent =
        "HP: " + opponentPokemon.currentHP +
        " / " + opponentPokemon.hp;


    let playerPercent =
        (playerPokemon.currentHP / playerPokemon.hp) * 100;

    let opponentPercent =
        (opponentPokemon.currentHP / opponentPokemon.hp) * 100;


    document.getElementById("playerHealth").style.width =
        playerPercent + "%";

    document.getElementById("opponentHealth").style.width =
        opponentPercent + "%";

}

function endBattle(result) {

    battleOver = true;

    let buttons = moveButtons.querySelectorAll("button");

    buttons.forEach(button => {

        button.disabled = true;

    });

    let battleResult = document.getElementById("battleResult");


    if (result === "win") {

        battleResult.textContent =
            "You won! " + opponentPokemon.name + " was defeated!";


        // Get the current win count
        let wins = Number(
            localStorage.getItem("pokemonWins")
        );

        wins = wins + 1;

        localStorage.setItem("pokemonWins", wins);

    }

    else {

        battleResult.textContent =
            "You lost! " + playerPokemon.name + " was defeated!";

    }

    playAgainButton.classList.remove("hidden");

}

function playAgain() {

    showSelectScreen();

}

playAgainButton.addEventListener("click", playAgain);