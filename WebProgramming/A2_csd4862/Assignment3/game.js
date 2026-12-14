function setPositions() {
	var positions = [];
	var snakePositions = [13, 38, 46, 73, 82, 89]
	var snakeNewPositions = [12, 18, 36, 43, 62, 79]

	var ladderPositions = [6, 31, 47, 56, 78]
	var ladderNewPositions = [27, 71, 58, 67, 88]

	var snakes_or_ladders_Positions = [25, 29, 65, 70]
	var snakes_or_ladders_NewPositions = ["4 or 45", "9 or 49", "54 or 84", "40 or 90"]


	for (var i = 1; i <= 90; i++) {
		positions[i] = new Object();
		positions[i].from = i;


		if (snakePositions.indexOf(i) != -1) {
			positions[i].to = snakeNewPositions[snakePositions.indexOf(i)];
			positions[i].type = "Snake";
		}
		else if (ladderPositions.indexOf(i) != -1) {
			positions[i].to = ladderNewPositions[ladderPositions.indexOf(i)];
			positions[i].type = "Ladders";
		}
		else if (snakes_or_ladders_Positions.indexOf(i) != -1) {
			positions[i].to = snakes_or_ladders_NewPositions[snakes_or_ladders_Positions.indexOf(i)];
			positions[i].type = "Snake or Ladders";
		}
		else if (i === 11 || i === 55 || i === 88) {
			positions[i].to = i;
			positions[i].type = "September";
		}
		else if (i === 22 || i === 44 || i === 77) {
			positions[i].to = i;
			positions[i].type = "Swords";
		}
		else {
			positions[i].to = i;
			positions[i].type = "Normal";

		}
	}
	return positions;
}

var cells = setPositions();
for (var i = 1; i <= 90; i++) {
	console.log("Cell: " + i + " type: " + cells[i].type + " From: " + cells[i].from + " To: " + cells[i].to)
}

var currentPlayer;
var otherPlayer;
var diceResult;
var septemberPlayer1;
var septemberPlayer2;

var playerPositions = {
	1: 0,
	2: 0
};

function newGame() {
	currentPlayer = 1;
	otherPlayer = 2;
	diceResult = 0;
	septemberPlayer1 = false;
	septemberPlayer2 = false;
	document.getElementById("player-turn").textContent = "Player 1 will start the Game!";
	document.getElementById("dice-result").textContent = "Dice Result: -";
	document.getElementById("september-effect").textContent = "";
}

function getPlayerPosition(player) {
	return playerPositions[player];
}

function setPlayerPosition(player, position) {
	playerPositions[player] = position;
}

function changePlayerTurn() {
	if (diceResult === 6) return;
	if (currentPlayer === 1) {
		currentPlayer = 2;
	}
	else {
		currentPlayer = 1;
	}
}

function rollDice() {
	diceResult = Math.floor(Math.random() * 6) + 1;
}

function hasPlayerWon(player, prevPos) {
	if (getPlayerPosition(player) === 90) {
		alert("Player " + player + " won!");
		location.reload();
	}
	else if (getPlayerPosition(player) > 90) {
		setPlayerPosition(player, prevPos - diceResult);
	}
}

function updateGUI(previousPos) {

	if (currentPlayer === 1)
		otherPlayer = 2;
	else otherPlayer = 1;

	document.getElementById("player-turn").textContent = "Player " + currentPlayer + " turn has ended. Player " + otherPlayer + " should now roll the dice!";
	document.getElementById("dice-result").textContent = "Dice Result of Previous Round: " + diceResult;

	switch (currentPlayer) {
		case 1:
			if (septemberPlayer1)
				document.getElementById("september-effect").textContent = "September Effect is Activated for Player 1";
			else
				document.getElementById("september-effect").textContent = "September-Effect for Player 1: X";

			break;
		case 2:
			if (septemberPlayer2)
				document.getElementById("september-effect").textContent = "September Effect Activated for Player 2";
			else
				document.getElementById("september-effect").textContent = "September-Effect for Player 2: X";

			break;
	}

	document.getElementById("dice").innerHTML = "<img src='imagesDice/" + diceResult + ".png' height=70 width=80 /> "


	var currentPlayerPosition = getPlayerPosition(currentPlayer);
	var otherPlayerPosition = getPlayerPosition(otherPlayer);
	if (previousPos != 0)
		document.getElementById("position" + previousPos).innerHTML = "<img  src='images/" + previousPos + ".png'  height=70 width=80></div>";

	if (currentPlayerPosition === otherPlayerPosition) {
		document.getElementById("position" + currentPlayerPosition).innerHTML = "<img  src='imagesBoth/" + currentPlayerPosition + ".png'  height=70 width=80></div>";
	}
	else if (currentPlayer === 1) {
		document.getElementById("position" + currentPlayerPosition).innerHTML = "<img  src='imagesWhite/" + currentPlayerPosition + ".png'  height=70 width=80></div>";
		if (previousPos === otherPlayerPosition && previousPos != 0) {
			document.getElementById("position" + previousPos).innerHTML = "<img  src='imagesRed/" + previousPos + ".png'  height=70 width=80></div>";
		}
	}
	else if (currentPlayer === 2) {
		document.getElementById("position" + currentPlayerPosition).innerHTML = "<img  src='imagesRed/" + currentPlayerPosition + ".png'  height=70 width=80></div>";
		if (previousPos === otherPlayerPosition && previousPos != 0) {
			document.getElementById("position" + previousPos).innerHTML = "<img  src='imagesWhite/" + previousPos + ".png'  height=70 width=80></div>";
		}
	}



}

function play() {
	rollDice();
	var playerPosition = getPlayerPosition(currentPlayer);
	var newPosition = playerPosition + diceResult;

	if (newPosition <= 90) {
		if (cells[newPosition].type === "Snake or Ladders") {

			var randomGrade = Math.floor(Math.random() * 11);

			if (randomGrade <= 4) {
				if (septemberPlayer1 && currentPlayer === 1 || septemberPlayer2 && currentPlayer === 2) {
					var randomGrade2 = Math.floor(Math.random() * 11);
					if (randomGrade2 > 5) {
						document.getElementById("passOrNot").textContent = "September Effect saved you! You stay in the same position!";
					}
					else {
						document.getElementById("passOrNot").textContent = "September Effect could not save you!";
						newPosition = parseInt(cells[newPosition].to);
					}
				}
				else {
					newPosition = parseInt(cells[newPosition].to.split(" or ")[0]);
					document.getElementById("passOrNot").textContent = "You are unlucky! You got cut with " + randomGrade + "!";
				}

			} else {
				document.getElementById("passOrNot").textContent = "You are lucky! You passed with " + randomGrade + "!";
				newPosition = parseInt(cells[newPosition].to.split(" or ")[1]);
			}

		} else if (cells[newPosition].type === "Snake") {
			if (septemberPlayer1 && currentPlayer === 1 || septemberPlayer2 && currentPlayer === 2) {
				var randomGrade = Math.floor(Math.random() * 11);
				if (randomGrade > 5) {
					document.getElementById("passOrNot").textContent = "September Effect saved you! You stay in the same position!";
				}
				else {
					document.getElementById("passOrNot").textContent = "September Effect could not save you!";
					newPosition = parseInt(cells[newPosition].to);
				}
			}
			else {
				document.getElementById("passOrNot").textContent = "";
				newPosition = parseInt(cells[newPosition].to);
			}

		} else if (cells[newPosition].type === "Ladders") {
			document.getElementById("passOrNot").textContent = "";
			newPosition = parseInt(cells[newPosition].to);

		} else if (cells[newPosition].type === "September") {
			if (currentPlayer === 1) {
				septemberPlayer1 = true;
			}
			else {
				septemberPlayer2 = true;
			}
			document.getElementById("passOrNot").textContent = "";
			newPosition = parseInt(cells[newPosition].to);
		}
		else {
			document.getElementById("passOrNot").textContent = "";
		}
	}

	setPlayerPosition(currentPlayer, newPosition);

	hasPlayerWon(currentPlayer, playerPosition);

	updateGUI(playerPosition);

	changePlayerTurn();

}