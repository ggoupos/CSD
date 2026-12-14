const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirm-password");
const passwordStrengthDiv = document.getElementById("password-strength");
const keeperSection = document.getElementById("keeper-section");
const keeperCheckbox = document.getElementById("type-keeper");
const outdoorPropertyCheckbox = document.getElementById("property-outdoor");
const indoorSpaceCheckbox = document.getElementById("property-indoor");
const dogSpeciesCheckbox = document.getElementById("species-dog");
const dogPriceInput = document.getElementById("price-dog");
const catSpeciesCheckbox = document.getElementById("species-cat");
const catPriceInput = document.getElementById("price-cat");
const submitButton = document.getElementById("submit-button");
const cityInput = document.getElementById("city");
const addressInput = document.getElementById("address");
const countryInput = document.getElementById("country");
const usernameInput = document.getElementById("username");
const emailInput = document.getElementById("email");
const form = document.getElementById("form");

const userType = document.getElementsByName("endpoint");
const welcomeSpecies = document.querySelectorAll('input[data-group="species"]');
const propertyType = document.getElementsByName("property");

const mapModal = new bootstrap.Modal(document.getElementById('map-modal'));

const map = new OpenLayers.Map("map-modal-content");
const osm = new OpenLayers.Layer.OSM();
map.addLayer(osm);

if (isLoggedIn("admin"))
    location.replace("/project/admin.html");

const userEndpoint = getCookie("endpoint");
const loggedIn = isLoggedIn();

async function submitIfValid(form) {
    if (!form.checkValidity()) return false;

    const emailValid = await validateEmail();
    const usernameValid = await validateUsername();
    const location = await validateLocation();
    if (location == null || !emailValid || !usernameValid) return false;

    const disabledInputs = form.querySelectorAll("input:disabled");
    disabledInputs.forEach(i => i.disabled = false);

    const data = { latitude: location.lat, longitude: location.lon };
    const formData = new FormData(form);
    formData.forEach((value, key) => (data[key] = value));

    const xhr = new XMLHttpRequest();
    xhr.open(loggedIn ? 'PUT' : 'POST', data.endpoint);
    xhr.setRequestHeader('content-type','application/json;charset=UTF-8');

    await sendXhr(xhr, data);
    return true;
}

async function handleSubmit(e) {
    const { target } = e;
    target.classList.add('was-validated');

    e.preventDefault();

    submitButton.disabled = true;

    if (!await submitIfValid(target))
        window.scrollTo({ top: 0, behavior: 'smooth' });
    else if (!window.noReload)
        location.reload();

    submitButton.disabled = false;
}

async function validateUsername()  {
    if (loggedIn) return true;

    const taken = await isTaken(usernameInput.value, "");
    setAlert("username", taken ? "The username is taken" : "");
    return !taken;
}

async function validateEmail() {
    if (loggedIn) return true;

    const taken = await isTaken("", emailInput.value);
    setAlert("email", taken ? "The email address is taken" : "");
    return !taken;
}

function isTaken(username, email) {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'availability');
    xhr.setRequestHeader('Content-type','application/json;charset=UTF-8');

    return sendXhr(xhr, { email, username }).then(r => r.isTaken === "1");
}

async function validateLocation() {
    const alertId = "location";
    try {
        const locations = await getAddressInfo();
        if (!Array.isArray(locations) || locations.length === 0)
            setAlert(alertId, "Invalid address");
        else if (!locations[0].display_name.includes("Heraklion")) 
            setAlert(alertId, "This service is currently only available in Heraklion");
        else {
            setAlert(alertId, "");
            return locations[0];
        }
    } catch(err) {
        showAlert(err);
    }

    return null;
}

async function handleValidateLocationClicked(e) {
    e.target.disabled = true;

    const location = await validateLocation();
    if (location != null) {
        for (const layer of map.getLayersByName("markers"))
            map.removeLayer(layer);

        const markers = new OpenLayers.Layer.Markers("markers");
        map.addLayer(markers);

        const coordinates = gpsToMercatorCoordinates(location.lat, location.lon);
        markers.addMarker(new OpenLayers.Marker(coordinates));

        map.setCenter(coordinates, 15);

        mapModal.show();
    }

    e.target.disabled = false;
}

function gpsToMercatorCoordinates(lat, lon){
    return new OpenLayers.LonLat(lon, lat).transform(
        new OpenLayers.Projection("EPSG:4326"), 
        new OpenLayers.Projection("EPSG:900913")
    );
}

function getAddressInfo() {
    const queryParams = new URLSearchParams({
        'accept-language': 'en',
        'polygon_threshold': '0.0',
        'street': addressInput.value,
        'city': cityInput.value,
        'country': countryInput.value
    });

    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'https://forward-reverse-geocoding.p.rapidapi.com/v1/forward?' + queryParams);
    xhr.setRequestHeader('X-RapidAPI-Key', '45d57b58dfmsh3fd62335895e007p1821ffjsn38ce958e742f');
    xhr.setRequestHeader('X-RapidAPI-Host', 'forward-reverse-geocoding.p.rapidapi.com');

    return sendXhr(xhr);
}

function handleShowHidePasswordClicked(e) {
    if (e.target.classList.toggle("fa-eye"))
        passwordInput.type = "password";

    if (e.target.classList.toggle("fa-eye-slash"))
        passwordInput.type = "text";
}

function handlePasswordChanged() {
    const password = passwordInput.value;

    let isWeak = !/^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()-_=+]).{8,15}$/.test(password);
    isWeak ||= /(cat|dog|gata|skulos)/.test(password);
    isWeak ||= password.match(/\d/g)?.length >= (password.length / 2);
    passwordInput.setCustomValidity(isWeak ? "Weak password" : "");

    const isStrong = /^(?=.*[a-z])(?=.*[A-Z]).*$/.test(password);
    passwordStrengthDiv.innerText = isStrong ? "Strong password" : isWeak ? "Weak password" : "Medium password";
    passwordStrengthDiv.className = isWeak ? "invalid-feedback" : "valid-feedback";

    const isMatch = confirmPasswordInput.value === passwordInput.value;
    confirmPasswordInput.setCustomValidity(isMatch ? "" : "The passwords do not match");
}

function handleUserTypeChanged() {
    keeperSection.style.display = keeperCheckbox.checked ? "" : "none";
}

function handlePropertyOrSpeciesChanged() {
    indoorSpaceCheckbox.disabled = !outdoorPropertyCheckbox.checked;
    if (outdoorPropertyCheckbox.disabled = !indoorSpaceCheckbox.checked) {
        dogSpeciesCheckbox.checked = true;
        catSpeciesCheckbox.checked = false;
    }

    catSpeciesCheckbox.disabled = !dogSpeciesCheckbox.checked || !indoorSpaceCheckbox.checked;
    dogSpeciesCheckbox.disabled = !catSpeciesCheckbox.checked;

    dogPriceInput.disabled = !dogSpeciesCheckbox.checked;
    catPriceInput.disabled = !catSpeciesCheckbox.checked;
}

function onAnyChanged(elements, callback) {
    for (const el of elements)
        el.addEventListener('change', callback);
}

onAnyChanged(userType, handleUserTypeChanged);
onAnyChanged(welcomeSpecies, handlePropertyOrSpeciesChanged);
onAnyChanged(propertyType, handlePropertyOrSpeciesChanged);

form.dataset.loggedInAs = userEndpoint;
usernameInput.disabled = loggedIn;
emailInput.disabled = loggedIn;
userType.forEach(el => el.disabled = loggedIn);

function setFormValue(name, value) {
    const inputs = document.getElementsByName(name);
    for (const input of inputs) {
        switch(input.type) {
            case "radio":
            case "checkbox":
                input.checked = input.value === value;
                break;
            default:
                input.value = value;
                break;
        }
    }
}

async function loadUser() {
    if (!loggedIn) return;

    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'users');

    const user = await sendXhr(xhr);
    user.endpoint = userEndpoint;

    for (const name in user) {
        setFormValue(name, user[name]);
    }
}

loadUser().then(() => {
    handlePasswordChanged();
    handleUserTypeChanged();
    handlePropertyOrSpeciesChanged();
});

async function loadKeeperStats(){
    const xhr = new XMLHttpRequest();
    xhr.open('GET', "keepers/stats");

    const stats = await sendXhr(xhr);

    numberOfBookings.innerText = stats.bookingCount;
    numberOfDays.innerText = stats.daysHosting;
    rating.innerText = stats.rating;
}
if (isLoggedIn("keepers"))
    loadKeeperStats();