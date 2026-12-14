function check_password() {
    password = document.getElementById("password").value;
    confirmPassword = document.getElementById("confirmPassword").value;
    errorPassword = document.getElementById("errorPassword");
    submitButton = document.getElementById("submitButton");
    passSubmit = document.getElementById("passSubmit");

    if (password != confirmPassword) {
        document.getElementById("passDontMatch").innerHTML = "Passwords do not match";
        document.getElementById("passDontMatch").style.color = "red";
        errorPassword.innerHTML = "";
        submitButton.disabled = true;
        passSubmit.innerHTML = "Provide correct password";
        return;
    }
    else {
        document.getElementById("passDontMatch").innerHTML = "";
    }

    var forbiddenSequences = ["cat", "dog", "gata", "skulos"];

    for (var i = 0; i < forbiddenSequences.length; i++) {
        if (password.includes(forbiddenSequences[i])) {
            errorPassword.innerHTML = "Password contains: " + forbiddenSequences[i];
            errorPassword.style.color = "red";
            submitButton.disabled = true;
            passSubmit.innerHTML = "Provide correct password";

            return;
        }
        else {
            errorPassword.innerHTML = "";
        }
    }

    var numbersCount = 0;

    for (var i = 0; i < password.length; i++) {
        var character = password.charAt(i);
        if (!isNaN(parseInt(character))) {
            numbersCount++;
        }
    }
    var percentageNumbers = (numbersCount / password.length) * 100;

    if (percentageNumbers >= 50) {
        errorPassword.innerHTML = "Weak password: Contains at least 50% numbers.";
        errorPassword.style.color = "red";
        submitButton.disabled = true;
        passSubmit.innerHTML = "Provide correct password";
        return;
    } else {
        errorPassword.innerHTML = "";
    }

    var hasSymbol = /[!@#$%^&*()]/.test(password);
    var hasUppercase = /[A-Z]/.test(password);
    var hasLowercase = /[a-z]/.test(password);
    var hasNumber = /\d/.test(password);

    if (hasSymbol && hasUppercase && hasLowercase && hasNumber) {
        errorPassword.innerHTML = "Strong password: Contains at least one symbol, one uppercase letter, one lowercase letter, and one number.";
        errorPassword.style.color = "green";
        submitButton.disabled = false;
        passSubmit.innerHTML = "";


        return;
    } else {
        errorPassword.innerHTML = "";
    }

    errorPassword.innerHTML = "Medium Password";
    errorPassword.style.color = "orange";
    submitButton.disabled = false;
    passSubmit.innerHTML = "";

    return;
}

function show_password() {
    password = document.getElementById("password");
    confirmPassword = document.getElementById("confirmPassword");
    showPassword = document.getElementById("showPassword");

    if (showPassword.checked) {
        confirmPassword.type = "text";
        password.type = "text"
    }
    else {
        password.type = "password";
        confirmPassword.type = "password";
    }

}

function showPetKeeperFields() {
    userType = document.getElementById("type").value;
    petKeeperFields = document.getElementById("petKeeperFields");
    hostDog = document.getElementById("hostDog");
    hostCat = document.getElementById("hostCat");
    space = document.getElementById("space");


    if (userType == "Pet Keeper") {
        petKeeperFields.style.display = "block";
    } else {
        petKeeperFields.style.display = "none";
        hostCat.checked = false;
        hostCat.disabled = false;
        hostDog.checked = false;
        hostDog.disabled = false;
        outdoorSpace.checked = false;
    }

    if (space.value == "outdoorSpace") {
        hostCat.checked = false;
        hostCat.disabled = true;
        hostDog.checked = true;
        hostDog.disabled = false;
    }
    else {
        hostCat.disabled = false;
        hostDog.disabled = false;
    }

    if (hostDog.checked) {
        document.getElementById("dogPrice").style.display = "block";
    }
    else {
        document.getElementById("dogPrice").style.display = "none";
    }
    if (hostCat.checked) {
        document.getElementById("catPrice").style.display = "block";
    }
    else {
        document.getElementById("catPrice").style.display = "none";
    }


}