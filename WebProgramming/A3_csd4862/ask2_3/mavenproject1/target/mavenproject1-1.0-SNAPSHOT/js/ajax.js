
var wrong_username = false;
var wrong_email = false;


function createTableFromJSON(data) {
    var html = "<table><tr><th>Category</th><th>Value</th></tr>";
    for (const x in data) {
        var category = x;
        var value = data[x];
        html += "<tr><td>" + category + "</td><td>" + value + "</td></tr>";
    }
    html += "</table>";
    return html;

}


function getPetKeeperName() {
    var xhr = new XMLHttpRequest();
    xhr.onload = function () {
        if (xhr.readyState === 4 && xhr.status === 200) {
            $("#ajaxContent").html(createTableFromJSON(JSON.parse(xhr.responseText)));
            document.getElementById("wrong_username").innerHTML = "Username already taken!";
            wrong_username = true;
            keeper = true;

        } else if (xhr.status !== 200) {
             document.getElementById("wrong_username").innerHTML = "";
             wrong_username = false;
             keeper = false;
        }
    };
    var data = $('#loginForm').serializeArray();
    var username = "username=" + data[0].value;
    xhr.open('GET', 'GetPetKeeperName?'+username);
    xhr.setRequestHeader('Content-type','application/x-www-form-urlencoded');
    xhr.send();
}

function getPetOwnerName() {
    var xhr = new XMLHttpRequest();
    xhr.onload = function () {
        if (xhr.readyState === 4 && xhr.status === 200) {
            $("#ajaxContent").html(createTableFromJSON(JSON.parse(xhr.responseText)));
            document.getElementById("wrong_username").innerHTML = "Username already taken!";
            wrong_username = true;
            owner = true;

        } else if (xhr.status !== 200) {
             document.getElementById("wrong_username").innerHTML = "";
             wrong_username = false;
             owner = false;
        }
    };
    var data = $('#loginForm').serializeArray();
    var username = "username=" + data[0].value;
    xhr.open('GET', 'GetPetOwnerName?'+username);
    xhr.setRequestHeader('Content-type','application/x-www-form-urlencoded');
    xhr.send();
}

function getPetKeeperEmail() {
    var xhr = new XMLHttpRequest();
    xhr.onload = function () {
        if (xhr.readyState === 4 && xhr.status === 200) {
            $("#ajaxContent").html(createTableFromJSON(JSON.parse(xhr.responseText)));
            document.getElementById("wrong_email").innerHTML = "Email already used!";
            wrong_email = true;
        } else if (xhr.status !== 200) {
             document.getElementById("wrong_email").innerHTML = "";
             wrong_email = false;
        }
    };
    var data = $('#loginForm').serializeArray();
    var email = "email=" + data[1].value;
    console.log(email);
    xhr.open('GET', 'GetPetKeeperEmail?'+email);
    xhr.setRequestHeader('Content-type','application/x-www-form-urlencoded');
    xhr.send();
}

function getPetOwnerEmail() {
    var xhr = new XMLHttpRequest();
    xhr.onload = function () {
        if (xhr.readyState === 4 && xhr.status === 200) {
            $("#ajaxContent").html(createTableFromJSON(JSON.parse(xhr.responseText)));
            document.getElementById("wrong_email").innerHTML = "Email already used!";
            wron_email = true;
        } else if (xhr.status !== 200) {
             document.getElementById("wrong_email").innerHTML = "";
             wrong_email = false;
        }
    };
    var data = $('#loginForm').serializeArray();
    var email = "email=" + data[1].value;
    xhr.open('GET', 'GetPetOwnerEmail?'+email);
    xhr.setRequestHeader('Content-type','application/x-www-form-urlencoded');
    xhr.send();
}



