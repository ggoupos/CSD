var lon;
var lat;
var newMap = 0;

function checkLocation(){
    document.getElementById("mapButton").style.display = "none";
    document.getElementById("Map").style.height = "0px";
    document.getElementById("Map").style.width = "0px";

    const data = null;

    const xhr = new XMLHttpRequest();
    xhr.withCredentials = false;

    xhr.addEventListener('readystatechange', function () {
        if (this.readyState === this.DONE) {
            const obj = JSON.parse(xhr.responseText);
            if (obj && obj.length > 0) {
                var text = obj[0].display_name;
                lon = obj[0].lon;
                lat = obj[0].lat;

                document.getElementById("demo").innerHTML = text;
                document.getElementById("existButton").style.backgroundColor = "green";
                document.getElementById("mapButton").style.display = "inline";

            } else {
                document.getElementById("demo").innerHTML = "Cannot find this location";
                document.getElementById("existButton").style.backgroundColor = "red";
                document.getElementById("mapButton").style.display = "none";

            }
        }
    });

    var country = document.getElementById("country").value;
    var city = document.getElementById("city").value;
    if(city != "Heraklion"){
        document.getElementById("demo").innerHTML = "The service is only available in Hraklion";
        document.getElementById("existButton").style.backgroundColor = "red";
        return;
    }
    var address = document.getElementById("address").value;
    var fullAddress = address + " " + city + " " + country;
    console.log(fullAddress);

    xhr.open("GET", "https://forward-reverse-geocoding.p.rapidapi.com/v1/search?q="+fullAddress+"&accept-language=en&polygon_threshold=0.0");
    xhr.setRequestHeader('X-RapidAPI-Key', '2f4d761bb7msh75f470a68d4ea20p1ab733jsnf0546dbd2a9e');
    xhr.setRequestHeader('X-RapidAPI-Host', 'forward-reverse-geocoding.p.rapidapi.com');

    xhr.send(data);
}


function setPosition(lat, lon){
    var fromProjection = new OpenLayers.Projection("EPSG:4326");   // Transform from WGS 1984
    var toProjection   = new OpenLayers.Projection("EPSG:900913"); // to Spherical Mercator Projection
    var position       = new OpenLayers.LonLat(lon, lat).transform( fromProjection, toProjection);
    return position;
}

function handler(position, message){
    var popup = new OpenLayers.Popup.FramedCloud("Popup", 
        position, null,
        message, null,
        true // <-- true if we want a close (X) button, false otherwise
    );
    map.addPopup(popup);

}

function mapFunction(){
    document.getElementById("Map").style.height = "600px";
    document.getElementById("Map").style.width = "700px";

    if(newMap === 0){
        map = new OpenLayers.Map("Map");
        var mapnik         = new OpenLayers.Layer.OSM();
        map.addLayer(mapnik);
        newMap = 1;
}

    //Markers	
    var markers = new OpenLayers.Layer.Markers( "Markers" );
    map.addLayer(markers);

//Protos Marker	
	var position=setPosition(lat,lon);
	var mar=new OpenLayers.Marker(position);
	markers.addMarker(mar);	
	mar.events.register('mousedown', mar, function(evt) { 
		handler(position,'Location');}
	);

    //Orismos zoom	
	const zoom           = 15;
    map.setCenter(position, zoom);
}

function closeMap(map){
    map.remo

}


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