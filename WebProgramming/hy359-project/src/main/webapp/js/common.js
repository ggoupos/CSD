function getCookie(name) {
    let cookie = {};
    document.cookie.split(';').forEach(function(el) {
        let split = el.split('=');
        cookie[split[0].trim()] = split.slice(1).join("=");
    });
    return cookie[name] ?? "";
}

function logOut() {
    document.cookie = "endpoint=;expires=Thu, 01 Jan 1970 00:00:00 GMT";
    location.replace("/project/login.html");
}

function isLoggedIn(as = null) {
    const userEndpoint = getCookie("endpoint");
    return as ? userEndpoint === as : !!userEndpoint;
}

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function setAlert(id, message) {
    const alert = document.querySelector(`.alert[data-id="${id}"]`);
    alert.innerText = message;
    alert.style.display = message ? "block" : null;
}

function sendXhr(xhr, body = null) {
    return new Promise((res, rej) => {
        xhr.addEventListener('readystatechange', function () {
            if (this.readyState !== this.DONE) return;

            const contentType = this.getResponseHeader("Content-Type");
            const isJson = contentType && contentType.toLowerCase().startsWith("application/json");
            const responseBody = isJson ? JSON.parse(this.responseText) : this.responseText;

            if (this.status === 200)
                res(responseBody);
            else
                rej(responseBody);
        });

        if (typeof(body) === "object" && body != null)
            body = JSON.stringify(body);

        xhr.send(body);
    });
}