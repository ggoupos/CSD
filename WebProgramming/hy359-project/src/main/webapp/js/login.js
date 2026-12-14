const submitButton = document.getElementById("submit-button");

async function handleSubmit(e) {
    e.preventDefault();

    submitButton.disabled = true;

    try {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', 'login');
        xhr.setRequestHeader('Content-type','application/x-www-form-urlencoded');

        const data = new FormData(e.target);
        const body = new URLSearchParams(data).toString();

        await sendXhr(xhr, body);
        window.location.replace("/project/index.html");
    } catch (err) {
        setAlert("login", err);
    }

    submitButton.disabled = false;
}